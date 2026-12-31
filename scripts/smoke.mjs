/**
 * Minimal browser smoke test for the P0 UI prototype.
 *
 * Prerequisites:
 *   1. pnpm build
 *   2. pnpm preview   (or pnpm dev)
 *   3. EDGE_PATH=/path/to/msedge (optional; auto-detected on Windows/macOS/Linux)
 *
 * Run: node scripts/smoke.mjs
 * The test drives the prototype in Chinese, checks the main flow and saves a few screenshots.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const base = process.env.RELUMINE_URL || 'http://127.0.0.1:4173';
const outDir = process.env.RELUMINE_SHOT_DIR || path.join(os.tmpdir(), 'relumine-smoke');
fs.mkdirSync(outDir, { recursive: true });

function findBrowser() {
  const candidates = [
    process.env.EDGE_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/microsoft-edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('No Chromium-based browser found. Set EDGE_PATH.');
}

const browser = await chromium.launch({
  executablePath: findBrowser(),
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--hide-scrollbars'],
});

const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: 'zh-CN',
  deviceScaleFactor: 1,
});
const page = await context.newPage();
const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

const log = (message) => console.log(`✓ ${message}`);
const screenshot = async (name) => {
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: false });
};

async function openDemo(demo, lang = 'zh') {
  await page.goto(`${base}/?lang=${lang}&demo=${demo}`, { waitUntil: 'networkidle' });
}

// 1. Home
await page.goto(`${base}/?lang=zh`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /打开示例项目/ }).waitFor();
await screenshot('01-home');
log('home loads with the sample project CTA');

// 2. New project flow
await page.getByRole('button', { name: /新建项目/ }).first().click();
await page.getByRole('dialog').waitFor();
await page.getByText('使用示例片段').click();
await page.getByRole('dialog').getByRole('button', { name: /创建项目/ }).click();
await page.getByText('清洗前后对比').waitFor();
await screenshot('02-new-project-ingest');
log('new project dialog selects a model and creates a project into Step 1');

// Step 1 -> Step 2
await page.getByRole('button', { name: /下一步：解析/ }).click();
await page.getByText('角色墙').first().waitFor();
log('Step 1 → Step 2 navigation works');

// 3. Analyze gate: unconfirmed character blocks Next
await page.getByRole('button', { name: /下一步：场景/ }).click();
await page.getByText('进入场景前，请先确认角色卡').waitFor();
log('hard gate blocks Stage while the Little Girl card is unconfirmed');
await page.getByRole('button', { name: '先不了' }).click();

// Select and confirm the pending character
await page
  .locator('button')
  .filter({ hasText: '小女孩' })
  .filter({ hasText: '待确认' })
  .first()
  .click();
await page.getByRole('button', { name: /确认这张角色卡/ }).waitFor();
await screenshot('03-analyze-girl-review');
await page.getByRole('button', { name: /确认这张角色卡/ }).click();
await page.getByRole('button', { name: /角色卡已确认/ }).waitFor();
log('character card can be reviewed and confirmed');
await page.getByRole('button', { name: /下一步：场景/ }).click();
await page.getByText('3D 编辑台').first().waitFor();
await page.waitForTimeout(900);
await screenshot('04-stage-zh');
log('confirmed cast unlocks Stage; WebGL previs is visible');

// 4. Stage: timeline selection, camera toggle, overview
assert.ok((await page.locator('canvas').count()) >= 1, '3D viewport canvas should exist');
await page.locator('button[title^="07 ·"]').click();
await page.getByText('镜头 07').first().waitFor();
log('clicking a timeline shot updates the stage context');
await page.getByRole('button', { name: /机位视角/ }).click();
await page.waitForTimeout(500);
await screenshot('05-stage-camera-view');
await page.getByRole('button', { name: /导演视角/ }).click();
await page.getByRole('button', { name: '总览', exact: true }).click();
await page.getByText('分镜总览').first().waitFor();
await screenshot('06-stage-overview');
log('director/camera toggle and overview view switch work');
await page.getByRole('button', { name: /父亲打开旧座钟/ }).first().click();
await page.getByText('镜头 28').first().waitFor();
log('overview card opens its shot in the 3D stage');

// 5. Prompt scheme
await page.getByTitle('前往第 4 步').click();
await page.getByText('方案组件库').first().waitFor();
await page.locator('button').filter({ hasText: '黑白银盐' }).first().click();
await page.waitForTimeout(200);
const positive = await page.getByLabel('正向提示词').inputValue();
assert.ok(positive.includes('Ink & Silver prompt scheme'), 'scheme selection should recompile the prompt');
await page.getByRole('button', { name: /本片预览/ }).click();
await screenshot('07-prompt-scheme');
await page.getByRole('button', { name: /应用到本镜头/ }).click();
log('scheme selection updates the compiled prompt; simulated look preview works');

// 6. Deliver: export modal, mock API generation
await page.getByTitle('前往第 5 步').click();
await page.getByText('生成任务列表').first().waitFor();
await screenshot('08-deliver');
await page.getByRole('button', { name: /导出方案包/ }).click();
await page.getByRole('dialog').waitFor();
await page.getByRole('button', { name: /下载 plan\.json 预览/ }).waitFor();
await page.getByRole('dialog').getByRole('button', { name: '关闭', exact: true }).click();
await page.getByRole('button', { name: /API 生成/ }).click();
await page.getByRole('dialog').waitFor();
await page.getByRole('button', { name: /确认并生成（模拟）/ }).click();
await page.waitForTimeout(2000);
await screenshot('09-deliver-after-mock-generation');
log('export modal and mock API generation flow work');

// 7. Deep-link overview and English
await openDemo('overview');
await page.getByText('分镜总览').first().waitFor();
await screenshot('10-overview-deeplink');
await openDemo('stage', 'en');
await page.getByText('Asset library').first().waitFor();
await page.waitForTimeout(700);
await screenshot('11-stage-en');
log('deep links and English UI work');

// 8. 1280 × 720 viewport check
await page.setViewportSize({ width: 1280, height: 720 });
await openDemo('stage');
await page.getByText('3D 编辑台').first().waitFor();
await page.waitForTimeout(800);
const metrics = await page.evaluate(() => ({
  viewport: window.innerWidth,
  scrollWidth: document.documentElement.scrollWidth,
  exportBox: (() => {
    const buttons = [...document.querySelectorAll('button')];
    const exportButton = buttons.find((el) => el.textContent?.includes('导出') && el.className.includes('bg-accent'));
    if (!exportButton) return null;
    const r = exportButton.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
  })(),
}));
await screenshot('12-stage-1280x720');
assert.ok(metrics.scrollWidth <= metrics.viewport + 1, `layout should not scroll horizontally at 1280: ${JSON.stringify(metrics)}`);
if (metrics.exportBox) {
  assert.ok(metrics.exportBox.right <= metrics.viewport + 1, `Export button should be inside viewport: ${JSON.stringify(metrics.exportBox)}`);
}
log('1280 × 720 layout has no horizontal overflow');

await page.setViewportSize({ width: 1440, height: 900 });

// 9. Optional real local video import (set RELUMINE_IMPORT_VIDEO to a file path)
const importVideoPath = process.env.RELUMINE_IMPORT_VIDEO;
if (importVideoPath && fs.existsSync(importVideoPath)) {
  const importName = path.basename(importVideoPath);
  await page.goto(`${base}/?lang=zh`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /新建项目/ }).first().click();
  await page.getByRole('dialog').waitFor();
  await page.locator('input[type=file]').setInputFiles(importVideoPath);
  await page.getByRole('dialog').getByText('已就绪').waitFor({ timeout: 60000 });
  await screenshot('13-new-project-real-video');
  await page.getByRole('dialog').getByRole('button', { name: /创建项目/ }).click();
  await page.getByText('原始帧与影调预览').waitFor({ timeout: 15000 });
  const ingestBody = await page.locator('body').innerText();
  assert.ok(ingestBody.includes(importName), 'Step 1 should show the real video file name');
  assert.ok(ingestBody.includes('真实画面 · 清洗未接入'), 'Step 1 should say cleaning is not connected');
  await screenshot('14-ingest-real-video');

  await page.getByRole('button', { name: /下一步：解析/ }).click();
  await page.getByText('角色墙').first().waitFor();
  const analyzeBody = await page.locator('body').innerText();
  assert.ok(
    analyzeBody.includes(`尚未由「${importName}」生成`),
    'Step 2 should clearly mark that the analysis is still sample data',
  );
  await screenshot('15-analyze-real-video-banner');

  await page.getByTitle('前往第 5 步').click();
  await page.getByText('生成任务列表').first().waitFor();
  const deliverBody = await page.locator('body').innerText();
  assert.ok(
    deliverBody.includes('这是真实导入的视频'),
    'Step 5 should explain that real generation is not connected',
  );
  await page.getByRole('button', { name: /API 生成/ }).click();
  await page.waitForTimeout(350);
  const blockedBody = await page.locator('body').innerText();
  assert.ok(
    blockedBody.includes('尚未接入真实视频生成后端'),
    'Generate must report the missing backend for a real imported video',
  );
  assert.ok(
    !blockedBody.includes('模拟生成完成'),
    'A real imported project must never be marked as mock-generated',
  );
  await screenshot('16-deliver-real-video-blocked');
  log('real local video import reads metadata + poster; later steps stay sample and generation is blocked honestly');
}

if (errors.length > 0) {
  console.error('\nBrowser errors detected:');
  for (const error of errors) console.error(` - ${error}`);
  await browser.close();
  process.exit(1);
}

await browser.close();
log(`smoke test passed · screenshots in ${outDir}`);
