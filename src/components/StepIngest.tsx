import { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Film,
  Loader2,
  Lock,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import { formatTime } from '../data/mock';
import { useI18n } from '../i18n';
import { useAppStore } from '../store';
import { FilmStill } from './FilmStill';
import { Button, Chip, cx } from './ui';

type Preset = 'conservative' | 'balanced' | 'strong';
type CompareMode = 'before' | 'wipe' | 'after';
type CheckId = 'deinterlace' | 'denoise' | 'deflicker' | 'stabilize' | 'scratch';

const CHECKS: Array<{ id: CheckId; en: string; zh: string; hintEn: string; hintZh: string }> = [
  { id: 'deinterlace', en: 'Deinterlace', zh: '去交错', hintEn: 'Remove comb lines', hintZh: '消除梳齿' },
  { id: 'denoise', en: 'Denoise', zh: '去噪', hintEn: 'Keep fine texture', hintZh: '保留纹理' },
  { id: 'deflicker', en: 'Deflicker', zh: '去闪烁', hintEn: 'Steady exposure', hintZh: '稳定曝光' },
  { id: 'stabilize', en: 'Stabilize', zh: '画面稳定', hintEn: 'Gate weave & jitter', hintZh: '去片门晃动' },
  { id: 'scratch', en: 'Scratch & dust', zh: '划痕与尘点', hintEn: 'Conservative inpaint', hintZh: '保守修补' },
];

function aspectRatioLabel(width: number, height: number): string {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height) || 1;
  const ratioW = Math.round(width / divisor);
  const ratioH = Math.round(height / divisor);
  if (ratioW > 32 || ratioH > 32) return `${(width / height).toFixed(2)}:1`;
  return `${ratioW}:${ratioH}`;
}

export function StepIngest() {
  const { tr } = useI18n();
  const setStep = useAppStore((s) => s.setStep);
  const showToast = useAppStore((s) => s.showToast);
  const importedVideo = useAppStore((s) => s.importedVideo);

  const [preset, setPreset] = useState<Preset>('conservative');
  const [mode, setMode] = useState<CompareMode>(() => (importedVideo ? 'before' : 'wipe'));
  const [wipe, setWipe] = useState(46);
  const [dragging, setDragging] = useState(false);
  const [keepGrain, setKeepGrain] = useState(true);
  const [checks, setChecks] = useState<Record<CheckId, boolean>>({
    deinterlace: true,
    denoise: true,
    deflicker: true,
    stabilize: true,
    scratch: true,
  });
  const viewerRef = useRef<HTMLDivElement>(null);

  const updateWipe = (clientX: number) => {
    const rect = viewerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setWipe(Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100)));
  };

  const presets: Array<{ id: Preset; en: string; zh: string }> = [
    { id: 'conservative', en: 'Conservative', zh: '保守' },
    { id: 'balanced', en: 'Balanced', zh: '均衡' },
    { id: 'strong', en: 'Strong', zh: '强' },
  ];

  const activeCount = Object.values(checks).filter(Boolean).length;
  const displayName = importedVideo?.name ?? 'wedding_1988.mov';
  const displayMeta = importedVideo
    ? `${formatTime(importedVideo.duration)} · ${importedVideo.width}×${importedVideo.height} · ${(
        importedVideo.size /
        (1024 * 1024)
      ).toFixed(1)} MB`
    : tr('4:3 · 02:31 · mono', '4:3 · 02:31 · 单声道');
  const formatLabel = importedVideo
    ? importedVideo.name.split('.').pop()?.toUpperCase() ?? importedVideo.mime
    : 'DV / MOV';
  const ratioLabel = importedVideo
    ? aspectRatioLabel(importedVideo.width, importedVideo.height)
    : '4:3';

  const renderFrame = (quality: 'before' | 'after') => {
    if (importedVideo) {
      return (
        <img
          src={importedVideo.poster}
          alt=""
          draggable={false}
          className={cx(
            'absolute inset-0 block h-full w-full select-none object-contain',
            quality === 'after' && 'contrast-[1.06] saturate-[1.12] brightness-[1.02]',
          )}
        />
      );
    }
    return <FilmStill quality={quality} />;
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1">
        {/* left: source & queue */}
        <aside className="flex w-[278px] shrink-0 flex-col border-r border-line bg-bg1">
          <div className="border-b border-line px-4 pb-4 pt-4">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-t3">
              <span className="rounded bg-bg2 px-1.5 py-0.5 font-mono text-[10px] text-accent">01</span>
              {tr('Ingest & clean', '导入与清洗')}
            </div>
            <h2 className="mt-2 text-[16px] font-semibold text-t1">
              {tr('Source', '源视频')}
            </h2>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto p-4">
            <div className="rounded-xl border border-line bg-bg2/55 p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#5A4627] bg-[#2D2519] text-accent">
                  <Film size={19} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold text-t1">
                    {displayName}
                  </div>
                  <div className="mt-1 text-[10px] text-t3">
                    {displayMeta}
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line/70 pt-3">
                {(importedVideo
                  ? [
                      {
                        label: tr('Resolution', '分辨率'),
                        value: `${importedVideo.width} × ${importedVideo.height}`,
                      },
                      {
                        label: tr('Frame rate', '帧率'),
                        value: importedVideo.fps ? `${importedVideo.fps} fps` : '—',
                      },
                      { label: tr('Format', '格式'), value: formatLabel },
                    ]
                  : [
                      { label: tr('Resolution', '分辨率'), value: '720 × 480' },
                      { label: tr('Frame rate', '帧率'), value: '25 fps' },
                      { label: tr('Format', '格式'), value: 'DV / MOV' },
                    ]
                ).map((row) => (
                  <div key={row.label}>
                    <div className="text-[9px] text-t3">{row.label}</div>
                    <div className="mt-1 font-mono text-[10px] text-t2">{row.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-medium text-t2">
                  {tr('Detected issues', '发现的问题')}
                </span>
                <span className="font-mono text-[9.5px] text-t3">
                  {importedVideo ? '—' : '4'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {importedVideo ? (
                  <Chip>{tr('Not analyzed yet · P0', '尚未分析 · P0')}</Chip>
                ) : (
                  <>
                    <Chip tone="warning">{tr('Flicker', '闪烁')}</Chip>
                    <Chip tone="warning">{tr('Scratches', '划痕')}</Chip>
                    <Chip>{tr('Film grain', '颗粒')}</Chip>
                    <Chip>{tr('Dust', '尘点')}</Chip>
                  </>
                )}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-medium text-t2">
                {tr('Processing queue', '处理队列')}
              </div>
              <div className="flex flex-col gap-2">
                {importedVideo ? (
                  <>
                    <div className="rounded-lg border border-line bg-bg2/40 p-3">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-t3" />
                        <span className="text-[11.5px] text-t1">
                          {tr('Visual cleaning', '画面清洗')}
                        </span>
                        <span className="ml-auto font-mono text-[9.5px] text-t3">
                          {tr('not connected', '未接入')}
                        </span>
                      </div>
                      <p className="mt-2 text-[9.5px] leading-4 text-t3">
                        {tr(
                          'Shows the real imported poster frame; no denoise or upscale module has run.',
                          '当前展示真实导入的首帧；去噪与超分模块尚未运行。',
                        )}
                      </p>
                    </div>

                    <div className="rounded-lg border border-line bg-bg2/40 p-3">
                      <div className="flex items-center gap-2">
                        <Volume2 size={14} className="text-t3" />
                        <span className="text-[11.5px] text-t1">
                          {tr('Audio restoration', '音频修复')}
                        </span>
                        <span className="ml-auto font-mono text-[9.5px] text-t3">
                          {tr('not connected', '未接入')}
                        </span>
                      </div>
                      <p className="mt-2 text-[9.5px] leading-4 text-t3">
                        {tr(
                          'The audio track stays in your file. Restoration arrives with the pipeline.',
                          '音轨仍留在你的文件中；修复将随管线一起接入。',
                        )}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-lg border border-line bg-bg2/40 p-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-success" />
                        <span className="text-[11.5px] text-t1">{tr('Visual cleaning', '画面清洗')}</span>
                        <span className="ml-auto font-mono text-[9.5px] text-success">
                          {tr('done', '已完成')}
                        </span>
                      </div>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-bg3">
                        <div className="h-full w-full rounded-full bg-success/80" />
                      </div>
                      <div className="mt-1.5 text-[9.5px] text-t3">
                        {tr('Conservative preset · 00:31', '保守预设 · 00:31')}
                      </div>
                    </div>

                    <div className="rounded-lg border border-line bg-bg2/40 p-3">
                      <div className="flex items-center gap-2">
                        <Loader2 size={14} className="animate-spin text-accent" />
                        <span className="text-[11.5px] text-t1">{tr('Audio restoration', '音频修复')}</span>
                        <span className="ml-auto font-mono text-[9.5px] text-accent">38%</span>
                      </div>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-bg3">
                        <div className="h-full w-[38%] rounded-full bg-accent" />
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 text-[9.5px] text-t3">
                        <Volume2 size={10} />
                        {tr('De-hiss · separation queued', '去嘶声 · 分离排队中')}
                      </div>
                    </div>
                  </>
                )}

                <div className="flex items-center gap-2 rounded-lg border border-transparent px-1 py-1 text-[10px] text-t3">
                  <Lock size={11} />
                  {tr('Original audio track is preserved untouched', '原始音轨只读保留，不做改动')}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                showToast(tr('Repair log opens in P1.', '修复记录将在 P1 接入。'))
              }
              className="mt-auto inline-flex items-center gap-1.5 rounded-md px-1 py-1.5 text-[10.5px] text-t2 transition-colors hover:text-t1"
            >
              <FileText size={12} />
              {tr('View repair log', '查看修复记录')}
              <ChevronRight size={12} className="ml-auto text-t3" />
            </button>
          </div>
        </aside>

        {/* center: compare viewer */}
        <main className="flex min-w-0 flex-1 flex-col bg-bg0 px-5 py-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[14px] font-semibold text-t1">
                {importedVideo
                  ? tr('Original frame & look preview', '原始帧与影调预览')
                  : tr('Before / after', '清洗前后对比')}
              </h2>
              <p className="mt-0.5 text-[10.5px] text-t3">
                {importedVideo
                  ? tr(
                      'Real cleaning is not connected in P0 — this is the actual imported frame.',
                      'P0 尚未接入真实清洗——这里展示的是导入视频的真实画面。',
                    )
                  : tr(
                      'Cleaning only removes artifacts — it never invents detail.',
                      '清洗只去掉伪影，绝不凭空生成细节。',
                    )}
              </p>
            </div>
            <div className="hidden items-center gap-1.5 text-[10px] text-t3 sm:flex">
              <span
                className={cx(
                  'h-1.5 w-1.5 rounded-full',
                  importedVideo ? 'bg-t3' : 'bg-success',
                )}
              />
              {importedVideo
                ? tr('Settings preview only · not applied', '仅设置预览 · 尚未应用')
                : tr('Conservative preset applied', '已应用保守预设')}
            </div>
          </div>

          <div
            ref={viewerRef}
            className={cx(
              'relative min-h-0 flex-1 select-none overflow-hidden rounded-2xl border border-line bg-black shadow-card',
              mode === 'wipe' && (dragging ? 'cursor-ew-resize' : 'cursor-col-resize'),
            )}
            onPointerDown={(event) => {
              if (mode !== 'wipe') return;
              event.currentTarget.setPointerCapture(event.pointerId);
              setDragging(true);
              updateWipe(event.clientX);
            }}
            onPointerMove={(event) => {
              if (!dragging || mode !== 'wipe') return;
              updateWipe(event.clientX);
            }}
            onPointerUp={(event) => {
              setDragging(false);
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
            }}
            onPointerCancel={() => setDragging(false)}
          >
            {mode === 'after' ? renderFrame('after') : null}
            {mode === 'before' ? renderFrame('before') : null}
            {mode === 'wipe' ? (
              <>
                {renderFrame('after')}
                <div
                  className="absolute inset-0"
                  style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }}
                >
                  {renderFrame('before')}
                </div>
              </>
            ) : null}

            <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
              <span className="rounded-full border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] text-white/85 backdrop-blur-sm">
                {importedVideo
                  ? mode === 'after'
                    ? tr('P0 look preview', 'P0 影调预览')
                    : tr('Original · imported video', '原片 · 已导入视频')
                  : mode === 'after'
                    ? tr('Cleaned · 1988', '清洗后 · 1988')
                    : tr('Original · 1988', '原片 · 1988')}
              </span>
              {mode === 'wipe' ? (
                <span className="rounded-full border border-white/10 bg-black/40 px-2 py-1 text-[9px] text-white/55 backdrop-blur-sm">
                  {tr('drag to compare', '拖动对比')}
                </span>
              ) : null}
            </div>
            <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10px] text-white/75 backdrop-blur-sm">
              {importedVideo
                ? tr('Real frame · cleaning not connected', '真实画面 · 清洗未接入')
                : tr('Sample frame · P0 mock', '示例帧 · P0 模拟')}
            </div>

            {mode === 'wipe' ? (
              <div
                className="pointer-events-none absolute inset-y-0 z-10 w-px bg-accent shadow-[0_0_12px_rgba(240,179,90,0.7)]"
                style={{ left: `${wipe}%` }}
              >
                <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent bg-bg0/90 text-[12px] text-accent shadow-card">
                  ↔
                </span>
                <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-2 py-0.5 text-[9px] font-semibold text-[#1A1307]">
                  {importedVideo ? tr('P0 look', 'P0 影调') : tr('Cleaned', '清洗后')}
                </span>
                <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-black/55 px-2 py-0.5 text-[9px] text-white/70 backdrop-blur-sm">
                  {tr('Original', '原片')}
                </span>
              </div>
            ) : null}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 to-transparent" />
            <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] text-white/65">
              <span>
                {importedVideo
                  ? tr(
                      'Imported frame · real cleaning module not connected yet',
                      '已导入原帧 · 真实清洗模块尚未接入',
                    )
                  : tr(
                      'Scratches repaired · Flicker reduced · Grain kept',
                      '划痕已修补 · 闪烁已减轻 · 颗粒保留',
                    )}
              </span>
              <span className="font-mono">
                {importedVideo ? formatTime(importedVideo.posterTime ?? 0, true) : '00:12.5'}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-line bg-bg1 p-1">
              {(
                [
                  { id: 'before', en: 'Original', zh: '原片' },
                  { id: 'wipe', en: 'Wipe', zh: '滑动对比' },
                  {
                    id: 'after',
                    en: importedVideo ? 'P0 look' : 'Cleaned',
                    zh: importedVideo ? 'P0 影调' : '清洗后',
                  },
                ] as Array<{ id: CompareMode; en: string; zh: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={cx(
                    'rounded-md px-3 py-1.5 text-[10.5px] transition-colors',
                    mode === item.id
                      ? 'bg-accent text-[#1A1307] font-semibold'
                      : 'text-t2 hover:bg-bg2 hover:text-t1',
                  )}
                >
                  {tr(item.en, item.zh)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-t3">
              <span className="rounded border border-line bg-bg1 px-1.5 py-0.5 font-mono text-[9px]">
                {ratioLabel}
              </span>
              <span>{tr('Frame-accurate · original timecode', '帧精确 · 保留原始时间码')}</span>
            </div>
          </div>
        </main>

        {/* right: cleaning settings */}
        <aside className="flex w-[338px] shrink-0 flex-col border-l border-line bg-bg1">
          <div className="border-b border-line px-4 pb-3 pt-4">
            <h2 className="text-[14px] font-semibold text-t1">
              {tr('Cleaning settings', '修复设置')}
            </h2>
            <p className="mt-1 text-[10.5px] leading-4 text-t3">
              {tr('Choose how cautious the cleaning pass should be.', '选择清洗的保守程度。')}
            </p>
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
            <div>
              <div className="mb-2 text-[10.5px] text-t2">{tr('Preset', '预设')}</div>
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-bg2/50 p-1">
                {presets.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPreset(item.id)}
                    className={cx(
                      'rounded-md py-1.5 text-[10.5px] transition-colors',
                      preset === item.id
                        ? 'bg-accentDim text-accent font-semibold'
                        : 'text-t2 hover:text-t1',
                    )}
                  >
                    {tr(item.en, item.zh)}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[9.5px] leading-4 text-t3">
                {preset === 'conservative'
                  ? tr(
                      'Gentle by default. Keeps grain and avoids invented detail.',
                      '默认更轻，保留颗粒，不凭空补细节。',
                    )
                  : preset === 'balanced'
                    ? tr('A little stronger on flicker and scratches.', '对闪烁与划痕处理更强一些。')
                    : tr('Best for badly damaged scans. Check the result frame by frame.', '适合损伤严重的扫描件，请逐帧检查结果。')}
              </p>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[10.5px] text-t2">{tr('Checks', '检查项')}</span>
                <span className="font-mono text-[9.5px] text-t3">
                  {activeCount}/{CHECKS.length}
                </span>
              </div>
              <div className="flex flex-col">
                {CHECKS.map((item) => {
                  const on = checks[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() => setChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                      className="flex items-center gap-3 rounded-lg px-1 py-2 text-left transition-colors hover:bg-bg2/45"
                    >
                      <span
                        className={cx(
                          'flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors',
                          on ? 'justify-end bg-accent' : 'justify-start bg-bg3',
                        )}
                      >
                        <span
                          className={cx(
                            'h-3 w-3 rounded-full transition-colors',
                            on ? 'bg-[#1A1307]' : 'bg-t3',
                          )}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cx('block text-[11.5px]', on ? 'text-t1' : 'text-t3')}>
                          {tr(item.en, item.zh)}
                        </span>
                        <span className="mt-0.5 block text-[9.5px] text-t3">
                          {tr(item.hintEn, item.hintZh)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-bg2/40 px-3 py-2.5">
              <div>
                <div className="text-[11px] text-t1">{tr('Keep film grain', '保留胶片颗粒')}</div>
                <div className="mt-0.5 text-[9.5px] text-t3">
                  {tr('Record the grain for the final look', '记录颗粒特征，留给最终合成')}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={keepGrain}
                onClick={() => setKeepGrain((value) => !value)}
                className={cx(
                  'flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors',
                  keepGrain ? 'justify-end bg-accent' : 'justify-start bg-bg3',
                )}
              >
                <span
                  className={cx(
                    'h-3 w-3 rounded-full',
                    keepGrain ? 'bg-[#1A1307]' : 'bg-t3',
                  )}
                />
              </button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() =>
                showToast(
                  importedVideo
                    ? tr(
                        'Cleaning modules are not connected in P0. Your preset choices are recorded for the next iteration.',
                        'P0 尚未接入清洗模块；当前预设选择会保留，供下一轮接入使用。',
                      )
                    : preset === 'conservative'
                      ? tr('Cleaning re-run (mock) with the conservative preset.', '已按保守预设重跑清洗（模拟）。')
                      : preset === 'balanced'
                        ? tr('Cleaning re-run (mock) with the balanced preset.', '已按均衡预设重跑清洗（模拟）。')
                        : tr('Cleaning re-run (mock) with the strong preset.', '已按强预设重跑清洗（模拟）。'),
                )
              }
            >
              <RefreshCw size={12} />
              {tr('Run cleaning again', '重新运行清洗')}
            </Button>

            <div className="mt-auto rounded-lg border border-line bg-bg2/30 px-3 py-2.5 text-[10px] leading-4 text-t3">
              <div className="flex items-center gap-1.5 font-medium text-t2">
                <Lock size={11} className="text-t3" />
                {tr('What this step will never do', '这一步永远不会做的事')}
              </div>
              <p className="mt-1.5">
                {tr(
                  'Upscale, recolour, or invent detail. Those belong to modules in later steps.',
                  '超分、上色、脑补细节——那些属于后面步骤的模块。',
                )}
              </p>
            </div>
          </div>
        </aside>
      </div>

      <footer className="flex h-[56px] shrink-0 items-center justify-between gap-4 border-t border-line bg-bg1 px-4">
        <div className="flex min-w-0 items-center gap-2 text-[10.5px] text-t3">
          <Lock size={11} />
          <span className="truncate">
            {tr(
              'Original footage stays untouched. Cleaning only subtracts artifacts.',
              '原始素材只读保留。清洗只做减法。',
            )}
          </span>
        </div>
        <Button variant="primary" size="sm" onClick={() => setStep(2)}>
          {tr('Next: Analyze', '下一步：解析')}
          <ArrowRight size={13} />
        </Button>
      </footer>
    </div>
  );
}
