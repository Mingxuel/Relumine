import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Film,
  Play,
  RefreshCw,
  Sparkles,
  Star,
} from 'lucide-react';
import { useI18n } from '../i18n';
import {
  CHARACTERS,
  SCHEMES,
  SETS,
  SHOTS,
  TOTAL_SHOTS,
  compilePrompt,
  formatRange,
  formatTime,
  getScheme,
  getShot,
} from '../data/mock';
import { useAppStore } from '../store';
import type { SchemeDef, SchemeId } from '../types';
import { FilmStill } from './FilmStill';
import { Button, Chip, cx, Portrait } from './ui';

const SCHEME_FILTERS: Record<SchemeId, string> = {
  'amber-archive': 'sepia(0.22) saturate(1.12) contrast(1.02)',
  'ink-silver': 'grayscale(1) contrast(1.16) brightness(1.02)',
  'pastel-88': 'saturate(0.8) brightness(1.14) contrast(0.92)',
  'dusk-16': 'brightness(0.78) contrast(1.14) saturate(1.06) hue-rotate(-20deg) sepia(0.12)',
};

function SchemeCover({
  scheme,
  className,
  showPlay = false,
}: {
  scheme: SchemeDef;
  className?: string;
  showPlay?: boolean;
}) {
  const { tr } = useI18n();
  return (
    <div className={cx('relative overflow-hidden bg-black', className)}>
      <div className="absolute inset-0" style={{ filter: SCHEME_FILTERS[scheme.id] }}>
        <FilmStill quality="after" />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(140deg, ${scheme.coverFrom}55 0%, transparent 45%, ${scheme.coverTo}44 100%), linear-gradient(180deg, transparent 42%, rgba(10, 13, 18, 0.88) 100%)`,
        }}
      />
      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 px-2 py-0.5 text-[8.5px] text-white/75 backdrop-blur-sm">
        <Sparkles size={9} style={{ color: scheme.accent }} />
        {tr('Sample', '示例')}
      </span>
      {showPlay ? (
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur">
          <Play size={17} fill="currentColor" className="ml-0.5" />
        </span>
      ) : null}
    </div>
  );
}

function ShotRefTile({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 flex-1">
      <div className="relative aspect-square overflow-hidden rounded-md border border-line bg-bg2">
        {children}
      </div>
      <div className="mt-1 truncate text-center text-[8.5px] text-t3">{label}</div>
    </div>
  );
}

export function StepPrompt() {
  const { tr, b } = useI18n();
  const [previewTab, setPreviewTab] = useState<'example' | 'film'>('example');
  const [samplePlaying, setSamplePlaying] = useState(false);

  const activeSchemeId = useAppStore((s) => s.activeSchemeId);
  const defaultSchemeId = useAppStore((s) => s.defaultSchemeId);
  const schemeByShot = useAppStore((s) => s.schemeByShot);
  const promptOverrides = useAppStore((s) => s.promptOverrides);
  const selectedShotId = useAppStore((s) => s.selectedShotId);
  const selectScheme = useAppStore((s) => s.selectScheme);
  const applySchemeToCurrent = useAppStore((s) => s.applySchemeToCurrent);
  const applySchemeToAll = useAppStore((s) => s.applySchemeToAll);
  const setPromptOverride = useAppStore((s) => s.setPromptOverride);
  const resetPromptOverride = useAppStore((s) => s.resetPromptOverride);
  const setStep = useAppStore((s) => s.setStep);
  const model = useAppStore((s) => s.model);
  const showToast = useAppStore((s) => s.showToast);

  const activeScheme = getScheme(activeSchemeId);
  const defaultScheme = getScheme(defaultSchemeId);
  const shot = getShot(selectedShotId);
  const setDef = SETS[shot.set];
  const shotSchemeId = schemeByShot[shot.id] ?? defaultSchemeId;
  const shotScheme = getScheme(shotSchemeId);
  const manualPrompt = promptOverrides[shot.id];
  const compiled = manualPrompt ?? compilePrompt(shot, activeSchemeId);

  const usageByScheme = useMemo(() => {
    const usage: Record<SchemeId, number> = {
      'amber-archive': 0,
      'ink-silver': 0,
      'pastel-88': 0,
      'dusk-16': 0,
    };
    for (const item of SHOTS) {
      usage[schemeByShot[item.id] ?? defaultSchemeId] += 1;
    }
    return usage;
  }, [schemeByShot, defaultSchemeId]);

  const customCount = Object.keys(schemeByShot).length;
  const defaultCount = TOTAL_SHOTS - customCount;

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <div className="flex min-h-0 flex-1">
        {/* scheme library */}
        <aside className="flex w-[310px] shrink-0 flex-col border-r border-line bg-bg1">
          <div className="border-b border-line px-4 pb-3 pt-4">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-t3">
              <span className="rounded bg-bg2 px-1.5 py-0.5 font-mono text-[10px] text-accent">04</span>
              {tr('Prompt scheme', '提示词方案')}
            </div>
            <div className="mt-2 flex items-end justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-t1">
                {tr('Scheme library', '方案组件库')}
              </h2>
              <span className="rounded-full border border-line bg-bg2/60 px-2 py-0.5 font-mono text-[9px] text-t2">
                {model}
              </span>
            </div>
            <p className="mt-1.5 text-[10px] leading-4 text-t3">
              {tr(
                'Each component is a prompt recipe + look for this model, from a different team.',
                '每个组件都是面向这个模型的一套提示词写法与影调，来自不同团队。',
              )}
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-line bg-bg2/40 px-2.5 py-2 text-[9.5px] text-t3">
              <Sparkles size={11} className="shrink-0 text-accent" />
              <span className="truncate">
                {tr('Default', '全片默认')} · {b(defaultScheme.name)}
              </span>
              <span className="ml-auto shrink-0 font-mono text-[9px] text-t3">
                {defaultCount}+{customCount}
              </span>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
            <div className="flex flex-col gap-2.5">
              {SCHEMES.map((scheme) => {
                const active = scheme.id === activeSchemeId;
                return (
                  <button
                    key={scheme.id}
                    type="button"
                    onClick={() => {
                      selectScheme(scheme.id);
                      setSamplePlaying(false);
                    }}
                    className={cx(
                      'group overflow-hidden rounded-xl border bg-bg1 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card',
                      active
                        ? 'border-accent/70 shadow-[0_0_0_1px_rgba(240,179,90,0.18)]'
                        : 'border-line hover:border-[#3A4655]',
                    )}
                    aria-pressed={active}
                  >
                    <div className="relative h-[82px] overflow-hidden">
                      <SchemeCover scheme={scheme} className="absolute inset-0 h-full w-full" />
                      {active ? (
                        <span className="absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[#1A1307]">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      ) : null}
                      <span className="absolute bottom-2 right-2.5 font-mono text-[9px] text-white/60">
                        {usageByScheme[scheme.id]} {tr('shots', '个镜头')}
                      </span>
                    </div>
                    <div className="px-3 pb-3 pt-2.5">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[12px] font-semibold text-t1">
                          {b(scheme.name)}
                        </span>
                        <span className="ml-auto inline-flex shrink-0 items-center gap-0.5 font-mono text-[9.5px] text-t2">
                          <Star size={10} className="fill-accent text-accent" />
                          {scheme.rating.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[9.5px] text-t3">
                        <span className="truncate">{scheme.author}</span>
                        <span className="text-t3/40">·</span>
                        <span className="truncate">{b(scheme.capability)}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {scheme.tags.map((tag) => (
                          <span
                            key={tag.en}
                            className="rounded border border-line bg-bg2/50 px-1.5 py-0.5 text-[8.5px] leading-3 text-t2"
                          >
                            {b(tag)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="px-1 pb-1 pt-3 text-[9.5px] leading-4 text-t3">
              {tr(
                'P0 prototype: 4 sample schemes. Real components arrive with the module runtime in P1.',
                'P0 原型：4 个示例方案。真实组件将在 P1 随模块运行时接入。',
              )}
            </p>
          </div>
        </aside>

        {/* preview */}
        <main className="flex min-w-0 flex-1 flex-col bg-bg0 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-line bg-bg1 p-1">
              <button
                type="button"
                onClick={() => setPreviewTab('example')}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[10.5px] transition-colors',
                  previewTab === 'example'
                    ? 'bg-accent text-[#1A1307] font-semibold'
                    : 'text-t2 hover:text-t1',
                )}
              >
                <Film size={12} />
                {tr('Scheme example', '方案示例')}
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('film')}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[10.5px] transition-colors',
                  previewTab === 'film'
                    ? 'bg-accent text-[#1A1307] font-semibold'
                    : 'text-t2 hover:text-t1',
                )}
              >
                <Sparkles size={12} />
                {tr('Preview for this film', '本片预览')}
              </button>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-t3">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: activeScheme.accent }}
              />
              {b(activeScheme.name)}
              <span className="rounded border border-line bg-bg1 px-1.5 py-0.5 text-[9px]">
                {activeScheme.id === shotSchemeId ? tr('applied', '已应用') : tr('not applied to this shot', '未应用到本镜头')}
              </span>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col items-center justify-center py-3">
            <div className="relative aspect-[4/3] w-full max-w-[540px] overflow-hidden rounded-2xl border border-line bg-black shadow-card">
              {previewTab === 'example' ? (
                <>
                  <SchemeCover scheme={activeScheme} className="absolute inset-0 h-full w-full" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                        {tr('Sample output', '示例成片')}
                      </div>
                      <div className="mt-1 text-[16px] font-semibold text-white">
                        {b(activeScheme.name)}
                      </div>
                      <div className="mt-1 text-[10px] text-white/55">
                        {activeScheme.author} · {b(activeScheme.capability)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSamplePlaying((value) => !value);
                        showToast(
                          tr(
                            'P0 uses an illustrated sample. Real example videos arrive with installed scheme components.',
                            'P0 用插画示例代替视频。真实示例视频会随已安装的方案组件一起到来。',
                          ),
                        );
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3.5 text-[10.5px] text-white backdrop-blur-md transition-colors hover:bg-black/65"
                    >
                      {samplePlaying ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="flex gap-0.5">
                            <span className="h-3 w-0.5 bg-white" />
                            <span className="h-3 w-0.5 bg-white" />
                          </span>
                          {tr('Pause sample', '暂停示例')}
                        </span>
                      ) : (
                        <>
                          <Play size={12} fill="currentColor" />
                          {tr('Play sample', '播放示例')}
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div
                    className="absolute inset-0"
                    style={{ filter: SCHEME_FILTERS[activeScheme.id] }}
                  >
                    <FilmStill quality="after" />
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 to-transparent" />
                  <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10px] text-white/85 backdrop-blur-sm">
                    {tr('Shot', '镜头')} {String(shot.id).padStart(2, '0')} · {tr('simulated look preview', '模拟影调预览')}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="text-[10px] text-white/50">{b(shot.action)}</div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-white/80">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: activeScheme.accent }}
                      />
                      {b(activeScheme.name)}
                      <span className="text-white/40">·</span>
                      {tr('initial colors stay from Step 2', '基础颜色来自第二步')}
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="mt-3 flex w-full max-w-[540px] items-start justify-between gap-4">
              <p className="max-w-[420px] text-[10px] leading-4 text-t3">
                {previewTab === 'example'
                  ? b(activeScheme.description)
                  : tr(
                      'This is a low-cost look simulation for the selected shot — the real image comes from the model after Step 5. Click a shot on the timeline to change it.',
                      '这是当前镜头的低成本影调模拟——真正画面将在第五步由模型生成。可在时间线上点击其它镜头切换预览。',
                    )}
              </p>
              <span className="shrink-0 font-mono text-[9.5px] text-t3">
                {formatTime(shot.start)} – {formatTime(shot.end)}
              </span>
            </div>
          </div>
        </main>

        {/* compiled prompt */}
        <aside className="flex w-[372px] shrink-0 flex-col border-l border-line bg-bg1">
          <div className="shrink-0 border-b border-line px-4 pb-3 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-t1">
                {tr('Compiled input', '编译结果')}
              </h2>
              {manualPrompt !== undefined ? (
                <Chip tone="info">{tr('Edited manually', '手动修改')}</Chip>
              ) : (
                <Chip tone="success">{tr('Compiled', '已编译')}</Chip>
              )}
            </div>
            <div className="mt-2 flex items-center gap-2 text-[10px] text-t3">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: setDef.color }}
              />
              {tr('Shot', '镜头')} {String(shot.id).padStart(2, '0')} · {formatRange(shot)} ·{' '}
              {b(setDef.name)}
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-t2">
              <Sparkles size={12} className="text-accent" />
              {tr('Previewing with', '当前预览方案')} ·{' '}
              <span className="font-medium text-t1">{b(activeScheme.name)}</span>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-medium text-t2">
                  {tr('Positive prompt', '正向提示词')}
                </span>
                <span className="text-[9px] text-t3">
                  {tr('sent in English', '以英文发送')}
                </span>
              </div>
              <textarea
                value={compiled}
                onChange={(event) => setPromptOverride(shot.id, event.target.value)}
                spellCheck={false}
                className="h-[176px] w-full resize-none rounded-lg border border-line bg-bg2/45 p-2.5 font-mono text-[10px] leading-[17px] text-t1 focus:border-accent/55 focus:outline-none focus:ring-2 focus:ring-accent/10"
                aria-label={tr('Positive prompt', '正向提示词')}
              />
              {manualPrompt !== undefined ? (
                <button
                  type="button"
                  onClick={() => {
                    resetPromptOverride(shot.id);
                    showToast(tr('Restored the compiled prompt.', '已恢复自动编译的提示词。'));
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 self-start text-[9.5px] text-info hover:underline"
                >
                  <RefreshCw size={10} />
                  {tr('Reset to compiled prompt', '重置为编译结果')}
                </button>
              ) : null}
            </div>

            <div>
              <div className="mb-1.5 text-[10px] font-medium text-t2">
                {tr('Negative prompt', '负面提示词')}
              </div>
              <div className="rounded-lg border border-line bg-bg2/30 p-2.5 font-mono text-[9.5px] leading-[16px] text-t2">
                {activeScheme.negativePrompt}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-medium text-t2">
                  {tr('Reference cards', '参考卡片')}
                </span>
                <span className="text-[9px] text-t3">
                  {shot.cast.length + 2} {tr('items', '项')}
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                {shot.cast.map((id) => (
                  <ShotRefTile key={id} label={b(CHARACTERS[id].name)}>
                    <Portrait
                      from={CHARACTERS[id].color2}
                      to={CHARACTERS[id].color}
                      className="absolute inset-0 h-full w-full"
                      subtle
                    />
                  </ShotRefTile>
                ))}
                <ShotRefTile label={`Set ${shot.set}`}>
                  <div
                    className="absolute inset-0 flex items-center justify-center text-[16px] font-bold"
                    style={{ backgroundColor: `${setDef.color}24`, color: setDef.color }}
                  >
                    {shot.set}
                  </div>
                </ShotRefTile>
                <ShotRefTile label={tr('Keyframe', '关键帧')}>
                  <div className="absolute inset-0" style={{ filter: SCHEME_FILTERS[activeScheme.id] }}>
                    <FilmStill quality="after" />
                  </div>
                </ShotRefTile>
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[10px] font-medium text-t2">
                {tr('Recommended parameters', '推荐参数')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeScheme.params.map((param) => (
                  <span
                    key={param.en}
                    className="rounded-md border border-line bg-bg2/45 px-2 py-1 text-[9.5px] text-t2"
                  >
                    {b(param)}
                  </span>
                ))}
                {shot.duration <= 10 ? (
                  <Chip tone="success">
                    <Check size={10} />
                    {tr('Fits one call', '单次可生成')}
                  </Chip>
                ) : (
                  <Chip tone="warning">{tr('Needs split', '需要切段')}</Chip>
                )}
              </div>
            </div>

            <p className="text-[9.5px] leading-4 text-t3">
              {tr(
                'This panel always shows exactly what will be sent in Step 5: prompt text, cards, parameters.',
                '这里始终展示第五步真正会发出去的内容：提示词全文、卡片清单与参数。',
              )}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 border-t border-line px-4 py-3">
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={() => {
                  applySchemeToCurrent();
                  showToast(
                    tr(
                      `Applied “${activeScheme.name.en}” to shot ${String(shot.id).padStart(2, '0')}.`,
                      `已将「${activeScheme.name.zh}」应用到镜头 ${String(shot.id).padStart(2, '0')}。`,
                    ),
                  );
                }}
              >
                {tr('Apply to this shot', '应用到本镜头')}
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="flex-1"
                onClick={() => {
                  applySchemeToAll();
                  showToast(
                    tr(
                      `“${activeScheme.name.en}” is now the default for all ${TOTAL_SHOTS} shots.`,
                      `「${activeScheme.name.zh}」已设为全部 ${TOTAL_SHOTS} 个镜头的默认方案。`,
                    ),
                  );
                }}
              >
                {tr('Apply to all', '应用到全片')}
              </Button>
            </div>
            <div className="flex items-center justify-between gap-2 text-[9px] text-t3">
              <span>
                {tr('Current shot uses', '当前镜头使用')} ·{' '}
                <span className="text-t2">{b(shotScheme.name)}</span>
              </span>
              <span>
                {tr('Model', '模型')} · {model}
              </span>
            </div>
          </div>
        </aside>
      </div>

      <footer className="flex h-[54px] shrink-0 items-center justify-between gap-4 border-t border-line bg-bg1 px-4">
        <div className="flex min-w-0 items-center gap-2 text-[10.5px] text-t3">
          <Sparkles size={12} className="shrink-0 text-accent" />
          <span className="truncate">
            {tr(
              `Default: ${defaultScheme.name.en} · ${defaultCount} shots on default, ${customCount} custom overrides`,
              `全片默认：${defaultScheme.name.zh} · ${defaultCount} 个镜头使用默认，${customCount} 个自定义`,
            )}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setStep(3)}>
            {tr('Back: Stage', '返回场景')}
          </Button>
          <Button variant="primary" size="sm" onClick={() => setStep(5)}>
            {tr('Generate final plan', '生成最终方案')}
            <ArrowRight size={13} />
          </Button>
        </div>
      </footer>
    </div>
  );
}
