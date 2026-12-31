import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  CheckCircle2,
  ChevronRight,
  Circle,
  Copy,
  Download,
  Film,
  Layers,
  Loader2,
  RefreshCw,
  Rocket,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../i18n';
import {
  CHARACTERS,
  SCHEMES,
  SETS,
  SHOTS,
  TOTAL_DURATION,
  TOTAL_SHOTS,
  compilePrompt,
  formatRange,
  formatTime,
  getScheme,
  getShot,
} from '../data/mock';
import { useAppStore } from '../store';
import type { ShotDef } from '../types';
import { FilmStill } from './FilmStill';
import { Button, Chip, cx, Modal, Portrait } from './ui';

type TaskStatus = 'pending' | 'running' | 'done' | 'failed';

function initialStatuses(showMockResults: boolean): Record<number, TaskStatus> {
  const result: Record<number, TaskStatus> = {};
  SHOTS.forEach((shot, index) => {
    result[shot.id] = showMockResults
      ? index < 4
        ? 'done'
        : shot.id === 5
          ? 'failed'
          : 'pending'
      : 'pending';
  });
  return result;
}

function StatusPill({ status }: { status: TaskStatus }) {
  const { tr } = useI18n();
  if (status === 'done') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-success">
        <CheckCircle2 size={12} />
        {tr('Generated', '已生成')}
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-danger">
        <XCircle size={12} />
        {tr('Failed', '失败')}
      </span>
    );
  }
  if (status === 'running') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-info">
        <Loader2 size={12} className="animate-spin" />
        {tr('Generating', '生成中')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-t3">
      <Circle size={10} />
      {tr('Queued', '待生成')}
    </span>
  );
}

function ShotThumb({ shot, size = 'small' }: { shot: ShotDef; size?: 'small' | 'large' }) {
  const set = SETS[shot.set];
  return (
    <div
      className={cx(
        'relative shrink-0 overflow-hidden rounded-md border border-line',
        size === 'small' ? 'h-9 w-12' : 'h-[96px] w-full',
      )}
      style={{
        background: `radial-gradient(circle at 80% 20%, ${set.color}55, transparent 50%), linear-gradient(135deg, #17222D, #111820)`,
      }}
    >
      <span
        className={cx(
          'absolute font-serif font-bold leading-none opacity-25',
          size === 'small' ? '-bottom-2 right-0.5 text-[30px]' : '-bottom-6 right-3 text-[120px]',
        )}
        style={{ color: set.color }}
      >
        {shot.set}
      </span>
      {size === 'large' ? (
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded bg-black/45 px-1.5 py-0.5 font-mono text-[10px] text-white/85">
            {String(shot.id).padStart(2, '0')}
          </span>
          <span className="text-[10px] text-white/55">{shot.duration}s</span>
        </div>
      ) : null}
    </div>
  );
}

function ReferenceTiles({ shot, schemeId }: { shot: ShotDef; schemeId: ReturnType<typeof getScheme>['id'] }) {
  const { tr } = useI18n();
  const scheme = getScheme(schemeId);
  const filterMap: Record<string, string> = {
    'amber-archive': 'sepia(0.22) saturate(1.12) contrast(1.02)',
    'ink-silver': 'grayscale(1) contrast(1.16) brightness(1.02)',
    'pastel-88': 'saturate(0.8) brightness(1.14) contrast(0.92)',
    'dusk-16': 'brightness(0.78) contrast(1.14) hue-rotate(-20deg)',
  };
  return (
    <div className="flex items-start gap-1.5">
      {shot.cast.map((id) => (
        <div key={id} className="min-w-0 flex-1">
          <div className="relative aspect-square overflow-hidden rounded-md border border-line bg-bg2">
            <Portrait
              from={CHARACTERS[id].color2}
              to={CHARACTERS[id].color}
              className="absolute inset-0 h-full w-full"
              subtle
            />
          </div>
          <div className="mt-1 truncate text-center text-[8px] text-t3">
            {tr(CHARACTERS[id].name.en, CHARACTERS[id].name.zh)}
          </div>
        </div>
      ))}
      <div className="min-w-0 flex-1">
        <div className="relative aspect-square overflow-hidden rounded-md border border-line bg-bg2">
          <div
            className="absolute inset-0 flex items-center justify-center text-[18px] font-bold"
            style={{ backgroundColor: `${SETS[shot.set].color}24`, color: SETS[shot.set].color }}
          >
            {shot.set}
          </div>
        </div>
        <div className="mt-1 truncate text-center text-[8px] text-t3">
          {tr('Set', '布景')} {shot.set}
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative aspect-square overflow-hidden rounded-md border border-line bg-black">
          <div className="absolute inset-0" style={{ filter: filterMap[scheme.id] }}>
            <FilmStill quality="after" />
          </div>
        </div>
        <div className="mt-1 truncate text-center text-[8px] text-t3">
          {tr('Keyframe', '关键帧')}
        </div>
      </div>
    </div>
  );
}

export function StepDeliver() {
  const { tr, b } = useI18n();
  const selectedShotId = useAppStore((s) => s.selectedShotId);
  const selectShot = useAppStore((s) => s.selectShot);
  const setStep = useAppStore((s) => s.setStep);
  const projectName = useAppStore((s) => s.projectName);
  const model = useAppStore((s) => s.model);
  const defaultSchemeId = useAppStore((s) => s.defaultSchemeId);
  const schemeByShot = useAppStore((s) => s.schemeByShot);
  const promptOverrides = useAppStore((s) => s.promptOverrides);
  const exportOpen = useAppStore((s) => s.exportOpen);
  const openExport = useAppStore((s) => s.openExport);
  const closeExport = useAppStore((s) => s.closeExport);
  const showToast = useAppStore((s) => s.showToast);
  const importedVideo = useAppStore((s) => s.importedVideo);

  const [statuses, setStatuses] = useState<Record<number, TaskStatus>>(() =>
    initialStatuses(!importedVideo),
  );
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const selectedShot = getShot(selectedShotId);
  const selectedScheme = getScheme(schemeByShot[selectedShot.id] ?? defaultSchemeId);
  const selectedPrompt =
    promptOverrides[selectedShot.id] ?? compilePrompt(selectedShot, selectedScheme.id);

  const defaultScheme = getScheme(defaultSchemeId);
  const doneCount = Object.values(statuses).filter((status) => status === 'done').length;
  const failedCount = Object.values(statuses).filter((status) => status === 'failed').length;
  const pendingCount = Object.values(statuses).filter((status) => status === 'pending').length;
  const runningCount = Object.values(statuses).filter((status) => status === 'running').length;

  const plan = useMemo(
    () => ({
      project: projectName,
      targetModel: model,
      totalShots: TOTAL_SHOTS,
      totalDurationSeconds: TOTAL_DURATION,
      defaultScheme: defaultScheme.name.en,
      exportedAt: new Date().toISOString(),
      prototype: 'P0 — mock data only, no media files included',
      shots: SHOTS.map((shot) => {
        const scheme = getScheme(schemeByShot[shot.id] ?? defaultSchemeId);
        return {
          index: shot.id,
          start: shot.start,
          end: shot.end,
          duration: shot.duration,
          set: `${shot.set} · ${SETS[shot.set].name.en}`,
          action: shot.action.en,
          scheme: scheme.name.en,
          prompt: promptOverrides[shot.id] ?? compilePrompt(shot, scheme.id),
          negativePrompt: scheme.negativePrompt,
          referenceCards: [
            ...shot.cast.map((id) => `character:${id}`),
            `set:${shot.set}`,
            'keyframe:01',
          ],
        };
      }),
    }),
    [projectName, model, defaultSchemeId, schemeByShot, promptOverrides, defaultScheme.name.en],
  );

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(tr('Prompt copied to clipboard.', '提示词已复制到剪贴板。'));
    } catch {
      showToast(tr('Copy not available in this browser.', '当前浏览器不支持剪贴板复制。'));
    }
  };

  const downloadPlan = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'relumine-plan-preview.json';
    anchor.click();
    URL.revokeObjectURL(url);
    showToast(tr('plan.json preview downloaded.', '已下载 plan.json 预览。'));
  };

  const startMockGeneration = () => {
    if (importedVideo) {
      setApiModalOpen(false);
      showToast(
        tr(
          'No real video-generation backend is connected yet. This imported project cannot generate a final video in P0.',
          '尚未接入真实视频生成后端——当前导入的真实项目在 P0 无法生成最终视频。',
        ),
      );
      return;
    }
    setApiModalOpen(false);
    setStatuses((prev) => {
      const next = { ...prev };
      for (const shot of SHOTS) {
        if (next[shot.id] === 'pending' || next[shot.id] === 'failed') next[shot.id] = 'running';
      }
      return next;
    });
    showToast(
      tr(
        'Mock API generation started. This prototype does not call an external model.',
        '模拟 API 生成已开始。本原型不会调用任何外部模型。',
      ),
    );
    timeoutRef.current = window.setTimeout(() => {
      setStatuses((prev) => {
        const next = { ...prev };
        for (const shot of SHOTS) next[shot.id] = 'done';
        return next;
      });
      showToast(
        tr(
          'Mock generation complete. All 30 shots are marked generated.',
          '模拟生成完成，30 个镜头已全部标记为已生成。',
        ),
      );
    }, 1400);
  };

  return (
    <div className="flex min-h-0 w-full flex-1">
      {/* left summary */}
      <aside className="flex w-[262px] shrink-0 flex-col border-r border-line bg-bg1">
        <div className="border-b border-line px-4 pb-4 pt-4">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-t3">
            <span className="rounded bg-bg2 px-1.5 py-0.5 font-mono text-[10px] text-accent">05</span>
            {tr('Deliver', '输出')}
          </div>
          <h2 className="mt-2 text-[16px] font-semibold text-t1">
            {tr('Final plan', '成片方案')}
          </h2>
          <p className="mt-1 text-[10px] leading-4 text-t3">
            {tr(
              'Everything the model needs, split into tasks along the original timeline.',
              '按原时间线切成任务，把模型需要的一切整理成最终方案。',
            )}
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          <div className="rounded-xl border border-line bg-bg2/35 p-3">
            <div className="text-[9.5px] uppercase tracking-[0.12em] text-t3">
              {tr('Plan summary', '方案摘要')}
            </div>
            <div className="mt-2.5 flex flex-col gap-2">
              {[
                { label: tr('Target model', '目标模型'), value: model },
                { label: tr('Generation tasks', '生成任务'), value: `${TOTAL_SHOTS}` },
                { label: tr('Total duration', '总时长'), value: formatTime(TOTAL_DURATION) },
                { label: tr('Default scheme', '默认方案'), value: b(defaultScheme.name) },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="text-t3">{row.label}</span>
                  <span className="truncate font-medium text-t1">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 border-t border-line/70 pt-2.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-t3">{tr('Generated', '已生成')}</span>
                <span className="font-mono text-t2">
                  {doneCount}/{TOTAL_SHOTS}
                </span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-bg3">
                <div
                  className="h-full rounded-full bg-success/80"
                  style={{ width: `${(doneCount / TOTAL_SHOTS) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div>
            <div className="mb-2 text-[10px] font-medium text-t2">
              {tr('Delivery checklist', '交付检查')}
            </div>
            <div className="flex flex-col gap-2">
              {[
                {
                  label: tr('Prompt + cards compiled', '提示词 + 卡片已编译'),
                  detail: tr('30 / 30 shots', '30 / 30 个镜头'),
                  done: true,
                },
                {
                  label: tr('Target model selected', '目标模型已选定'),
                  detail: model,
                  done: true,
                },
                {
                  label: tr('Audio restoration', '音频修复'),
                  detail: tr('running in background · 38%', '后台运行中 · 38%'),
                  done: false,
                },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-2 text-[10px]">
                  {item.done ? (
                    <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-success" />
                  ) : (
                    <Loader2 size={12} className="mt-0.5 shrink-0 animate-spin text-accent" />
                  )}
                  <div className="min-w-0">
                    <div className="text-t1">{item.label}</div>
                    <div className="mt-0.5 text-[9px] text-t3">{item.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto rounded-lg border border-line bg-bg2/25 p-3 text-[10px] leading-4 text-t3">
            <div className="flex items-center gap-1.5 font-medium text-t2">
              <AlertTriangle size={11} className="text-warning" />
              {tr('P0 prototype', 'P0 原型')}
            </div>
            <p className="mt-1.5">
              {importedVideo
                ? tr(
                    'This is a real imported video. Real analysis and generation are not connected yet: the Generate button only reports that blocker and never marks tasks complete. The task list above is still the demo sample.',
                    '这是真实导入的视频。真实解析与生成尚未接入：生成按钮只会提示阻塞点，不会把任务标记为完成。上方任务列表仍是演示样例。',
                  )
                : tr(
                    'No external API is called and no file is uploaded. Generation and render buttons are mock flows to validate the interface.',
                    '不会调用外部 API，也不会上传文件。生成与渲染按钮是用于验证界面的模拟流程。',
                  )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setStep(4)}
            className="inline-flex items-center gap-1.5 self-start text-[10.5px] text-t2 transition-colors hover:text-t1"
          >
            <ArrowLeft size={12} />
            {tr('Back to prompt scheme', '返回提示词方案')}
          </button>
        </div>
      </aside>

      {/* center: task list */}
      <main className="flex min-w-0 flex-1 flex-col bg-bg0">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 pb-3 pt-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold text-t1">
                {tr('Generation task list', '生成任务列表')}
              </h2>
              <span className="rounded-full border border-line bg-bg1 px-2 py-0.5 font-mono text-[9px] text-t3">
                {TOTAL_SHOTS} {tr('tasks', '个任务')}
              </span>
            </div>
            <p className="mt-1 text-[10px] text-t3">
              {tr(
                'Ordered on the original timeline · click a task to inspect its prompt and cards.',
                '按原时间线排序 · 点击任务查看提示词与卡片。',
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={openExport}>
              <Download size={12} />
              {tr('Export plan package', '导出方案包')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                showToast(
                  tr(
                    '3D rendering is an optional output path. Renderer modules arrive in P1.',
                    '3D 渲染是可选的输出路径，渲染器模块将在 P1 接入。',
                  ),
                )
              }
            >
              <Box size={12} />
              {tr('Render with 3D', '3D 渲染')}
            </Button>
            <Button
              variant={importedVideo ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => {
                if (importedVideo) {
                  showToast(
                    tr(
                      'No real video-generation backend is connected yet. This imported project cannot generate a final video in P0.',
                      '尚未接入真实视频生成后端——当前导入的真实项目在 P0 无法生成最终视频。',
                    ),
                  );
                  return;
                }
                setApiModalOpen(true);
              }}
            >
              <Rocket size={12} />
              {tr('Generate with API', 'API 生成')}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 border-b border-line bg-bg1/50 px-5 py-2 text-[9.5px] text-t3">
          <Film size={11} />
          <span>
            {tr(
              `Status: ${doneCount} generated · ${runningCount} generating · ${failedCount} failed · ${pendingCount} queued (mock)`,
              `状态：${doneCount} 已生成 · ${runningCount} 生成中 · ${failedCount} 失败 · ${pendingCount} 待生成（模拟）`,
            )}
          </span>
          <span className="ml-auto font-mono">
            {doneCount} / {TOTAL_SHOTS}
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
          <div className="flex flex-col gap-1">
            {SHOTS.map((shot) => {
              const status = statuses[shot.id] ?? 'pending';
              const scheme = getScheme(schemeByShot[shot.id] ?? defaultSchemeId);
              const active = shot.id === selectedShotId;
              const isManual = promptOverrides[shot.id] !== undefined;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => selectShot(shot.id, { keepSelection: true })}
                  className={cx(
                    'flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors',
                    active
                      ? 'border-accent/60 bg-accent/[0.07]'
                      : 'border-transparent hover:border-line hover:bg-bg1/70',
                  )}
                >
                  <span className="w-6 shrink-0 font-mono text-[10px] text-t3">
                    {String(shot.id).padStart(2, '0')}
                  </span>
                  <ShotThumb shot={shot} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-medium text-t1">
                      {b(shot.action)}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 truncate text-[9px] text-t3">
                      <span>{formatRange(shot)}</span>
                      <span className="text-t3/50">·</span>
                      <span>{shot.duration}s</span>
                      <span className="text-t3/50">·</span>
                      <span className="truncate">{b(scheme.name)}</span>
                      {isManual ? (
                        <span className="text-info">· {tr('edited', '已手改')}</span>
                      ) : null}
                    </span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1 md:flex">
                    {shot.cast.slice(0, 3).map((id) => (
                      <span
                        key={id}
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: CHARACTERS[id].color }}
                      />
                    ))}
                  </span>
                  <span className="w-[68px] shrink-0">
                    <StatusPill status={status} />
                  </span>
                  <span className="shrink-0 text-t3">
                    <ChevronRight size={13} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* right: selected task */}
      <aside className="flex w-[360px] shrink-0 flex-col border-l border-line bg-bg1">
        <div className="shrink-0 border-b border-line px-4 pb-3 pt-4">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-bg2 px-2 py-1 font-mono text-[11px] text-accent">
              {String(selectedShot.id).padStart(2, '0')}
            </span>
            <h2 className="text-[15px] font-semibold text-t1">
              {tr('Task', '任务')} {String(selectedShot.id).padStart(2, '0')}
            </h2>
            <span className="ml-auto">
              <StatusPill status={statuses[selectedShot.id] ?? 'pending'} />
            </span>
          </div>
          <p className="mt-2 text-[10.5px] text-t3">
            {formatRange(selectedShot)} · {selectedShot.duration}s · {b(selectedScheme.name)}
          </p>
          <p className="mt-2 text-[12px] leading-5 text-t1">{b(selectedShot.action)}</p>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 py-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-medium text-t2">
                {tr('Final prompt', '最终提示词')}
              </span>
              <button
                type="button"
                onClick={() => copy(selectedPrompt)}
                className="inline-flex items-center gap-1 text-[9.5px] text-t2 transition-colors hover:text-accent"
              >
                <Copy size={10} />
                {tr('Copy', '复制')}
              </button>
            </div>
            <div className="max-h-[164px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-line bg-bg2/40 p-2.5 font-mono text-[9.5px] leading-[17px] text-t2">
              {selectedPrompt}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-medium text-t2">
                {tr('Cards attached', '附带卡片')}
              </span>
              <span className="text-[9px] text-t3">
                {selectedShot.cast.length + 2} {tr('items', '项')}
              </span>
            </div>
            <ReferenceTiles shot={selectedShot} schemeId={selectedScheme.id} />
          </div>

          <div>
            <div className="mb-1.5 text-[10px] font-medium text-t2">
              {tr('Output parameters', '输出参数')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedScheme.params.map((param) => (
                <span
                  key={param.en}
                  className="rounded-md border border-line bg-bg2/45 px-2 py-1 text-[9.5px] text-t2"
                >
                  {b(param)}
                </span>
              ))}
              <Chip tone="success">{selectedShot.duration}s</Chip>
            </div>
          </div>

          {(statuses[selectedShot.id] ?? 'pending') === 'failed' ? (
            <div className="rounded-lg border border-danger/25 bg-danger/[0.06] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-danger">
                <XCircle size={13} />
                {tr('Generation failed (mock)', '生成失败（模拟）')}
              </div>
              <p className="mt-1.5 text-[10px] leading-4 text-t3">
                {tr(
                  'The mock provider returned an incomplete clip. Retry just this task — the other shots are untouched.',
                  '模拟服务返回了不完整的片段。只重试这个任务，其他镜头不受影响。',
                )}
              </p>
              <Button
                variant="secondary"
                size="xs"
                className="mt-2"
                onClick={() => {
                  setStatuses((prev) => ({ ...prev, [selectedShot.id]: 'running' }));
                  showToast(
                    tr('Retrying this task (mock)…', '正在重试此任务（模拟）…'),
                  );
                  window.setTimeout(() => {
                    setStatuses((prev) => ({ ...prev, [selectedShot.id]: 'done' }));
                  }, 900);
                }}
              >
                <RefreshCw size={11} />
                {tr('Retry this task', '重试此任务')}
              </Button>
            </div>
          ) : statuses[selectedShot.id] === 'done' ? (
            <div className="rounded-lg border border-line bg-bg2/30 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] text-t2">{tr('Returned clip (mock)', '返回片段（模拟）')}</span>
                <Chip tone="success">{tr('Selected', '已选择')}</Chip>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="relative h-[58px] w-[92px] shrink-0 overflow-hidden rounded-md border border-line bg-black">
                  <div
                    className="absolute inset-0"
                    style={{
                      filter:
                        selectedScheme.id === 'ink-silver'
                          ? 'grayscale(1) contrast(1.15)'
                          : 'sepia(0.15) saturate(1.08)',
                    }}
                  >
                    <FilmStill quality="after" />
                  </div>
                </div>
                <p className="text-[10px] leading-4 text-t3">
                  {tr(
                    'Clip fits the timeline slot. Assemble when every task is done.',
                    '片段时长匹配时间线槽位。全部任务完成后即可合成。',
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-line bg-bg2/25 p-3 text-[10px] leading-4 text-t3">
              {tr(
                'Copy the prompt or export the package to send it to your model. The API button only runs a mock flow in P0.',
                '可以复制提示词或导出方案包，交给你的模型生成。P0 里的 API 按钮只执行模拟流程。',
              )}
            </div>
          )}

          <div className="mt-auto rounded-lg border border-line bg-bg2/25 p-2.5 text-[9.5px] leading-4 text-t3">
            <div className="flex items-center gap-1.5 font-medium text-t2">
              <Layers size={11} />
              {tr('Consistency rule', '一致性规则')}
            </div>
            <p className="mt-1">
              {tr(
                'All tasks share the same model and the same character cards. A task retry never changes the rest.',
                '所有任务共享同一个模型与同一套角色卡；单独重试某段不会影响其他段。',
              )}
            </p>
          </div>
        </div>
      </aside>

      {exportOpen ? (
        <Modal
          title={tr('Export plan package', '导出方案包')}
          subtitle={tr(
            'A complete package you can hand to the AI video model, task by task.',
            '一整份可以逐段交给 AI 视频模型的方案包。',
          )}
          onClose={closeExport}
          width="max-w-[620px]"
          footer={
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] text-t3">
                {tr('P0 exports a JSON preview only.', 'P0 只导出 JSON 预览文件。')}
              </span>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={closeExport}>
                  {tr('Close', '关闭')}
                </Button>
                <Button variant="primary" size="sm" onClick={downloadPlan}>
                  <Download size={13} />
                  {tr('Download plan.json preview', '下载 plan.json 预览')}
                </Button>
              </div>
            </div>
          }
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: tr('Prompt files', '提示词文件'), value: `${TOTAL_SHOTS} · .txt` },
                { label: tr('Card bundles', '卡片包'), value: `${TOTAL_SHOTS} · cards/` },
                { label: tr('Model', '目标模型'), value: model },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-line bg-bg2/35 p-3">
                  <div className="text-[9px] text-t3">{item.label}</div>
                  <div className="mt-1 truncate text-[11px] font-medium text-t1">{item.value}</div>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-line bg-[#0E141B] p-4 font-mono text-[10.5px] leading-6 text-t2">
              <div className="text-accent">relumine-plan/</div>
              <div>├─ plan.json</div>
              <div>├─ README.md</div>
              <div>├─ prompts/</div>
              <div className="pl-4">├─ 01_shot-01_kling-3.0.txt</div>
              <div className="pl-4">├─ 02_shot-02_kling-3.0.txt</div>
              <div className="pl-4 text-t3">└─ … up to shot 30</div>
              <div>└─ cards/</div>
              <div className="pl-4">├─ shot-01/character_mother.png</div>
              <div className="pl-4">├─ shot-01/set-A.png</div>
              <div className="pl-4">└─ shot-01/keyframe.png</div>
            </div>
            <p className="text-[10px] leading-4 text-t3">
              {tr(
                'The final package will contain full-resolution cards, per-shot prompt files, a model-specific usage note and plan.json. The P0 button downloads a JSON preview built from mock data so you can inspect the format.',
                '最终方案包会包含全分辨率卡片、逐段提示词文件、对应模型的使用说明和 plan.json。P0 按钮下载的是用模拟数据生成的 JSON 预览，方便查看格式。',
              )}
            </p>
          </div>
        </Modal>
      ) : null}

      {apiModalOpen ? (
        <Modal
          title={tr('Generate with API (mock)', 'API 生成（模拟）')}
          subtitle={tr(
            'Confirm the estimate before submitting generation tasks for the whole film.',
            '确认估算后，再按顺序提交全片的生成任务。',
          )}
          onClose={() => setApiModalOpen(false)}
          width="max-w-[540px]"
          footer={
            <div className="flex items-center justify-between gap-3">
              <Button variant="ghost" size="sm" onClick={() => setApiModalOpen(false)}>
                {tr('Cancel', '取消')}
              </Button>
              <Button variant="primary" size="sm" onClick={startMockGeneration}>
                <Sparkles size={13} />
                {tr('Confirm & generate (mock)', '确认并生成（模拟）')}
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: tr('Target model', '目标模型'), value: model },
                { label: tr('Tasks', '任务数'), value: `${TOTAL_SHOTS}` },
                { label: tr('Estimated cost', '预计费用'), value: '$3.10' },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-line bg-bg2/35 p-3">
                  <div className="text-[9px] text-t3">{item.label}</div>
                  <div className="mt-1 text-[11.5px] font-medium text-t1">{item.value}</div>
                </div>
              ))}
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-line bg-bg2/30 px-3 py-2.5 text-[10px] leading-4 text-t3">
              <AlertTriangle size={12} className="mt-0.5 shrink-0 text-warning" />
              <span>
                {tr(
                  'This is a simulated flow for the P0 prototype: nothing is uploaded, no external API is called, and no real cost is incurred. In P1 this dialog connects to the model adapter.',
                  '这是 P0 原型的模拟流程：不会上传任何文件，不调用外部 API，不会产生真实费用。P1 中这里会接入模型适配器。',
                )}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10.5px] text-t2">
              <Rocket size={13} className="text-accent" />
              {tr(
                'After generation you will be able to inspect each returned clip and retry single tasks.',
                '生成完成后可以逐个检查返回片段，并单独重试某个任务。',
              )}
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
