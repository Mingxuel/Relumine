import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Pause, Play, Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import {
  CHARACTERS,
  SETS,
  SHOTS,
  TOTAL_DURATION,
  formatTime,
  getShot,
} from '../data/mock';
import { useAppStore } from '../store';
import { cx, IconButton } from './ui';

const BAR_COUNT = 160;
const WAVEFORM = Array.from({ length: BAR_COUNT }, (_, index) => {
  const energy =
    Math.abs(Math.sin(index * 0.71)) * 0.6 +
    Math.abs(Math.cos(index * 0.23)) * 0.35 +
    Math.sin(index * 0.11) * 0.08;
  return Math.max(3, Math.min(19, 4 + energy * 20));
});

export function Timeline() {
  const { tr } = useI18n();
  const playing = useAppStore((s) => s.playing);
  const togglePlay = useAppStore((s) => s.togglePlay);
  const tickPlayback = useAppStore((s) => s.tickPlayback);
  const playhead = useAppStore((s) => s.playhead);
  const setPlayhead = useAppStore((s) => s.setPlayhead);
  const selectedShotId = useAppStore((s) => s.selectedShotId);
  const selectShot = useAppStore((s) => s.selectShot);
  const showToast = useAppStore((s) => s.showToast);

  const [zoom, setZoom] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pxPerSecond = 8.7 * zoom;
  const contentWidth = Math.max(360, TOTAL_DURATION * pxPerSecond);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      tickPlayback((now - last) / 1000);
      last = now;
    }, 70);
    return () => window.clearInterval(timer);
  }, [playing, tickPlayback]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const state = useAppStore.getState();
      if (event.code === 'Space') {
        event.preventDefault();
        state.togglePlay();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        state.setPlayhead(state.playhead - (event.shiftKey ? 1 : 1 / 24));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        state.setPlayhead(state.playhead + (event.shiftKey ? 1 : 1 / 24));
      } else if (event.key === 'Home') {
        event.preventDefault();
        state.setPlayhead(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        state.setPlayhead(TOTAL_DURATION - 0.01);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const shot = getShot(selectedShotId);
    const target = Math.max(0, shot.start * pxPerSecond - 110);
    el.scrollTo({ left: target, behavior: 'smooth' });
    // Only react to the active shot changing, not to zoom changes while scrubbing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedShotId]);

  return (
    <section
      className="relative flex h-[170px] shrink-0 flex-col border-t border-line bg-[#11171E]"
      aria-label={tr('Shot timeline', '镜头时间线')}
    >
      <div className="flex h-10 shrink-0 items-center gap-2 px-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? tr('Pause', '暂停') : tr('Play', '播放')}
          title={tr('Play / pause (Space)', '播放 / 暂停（Space）')}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-[#1A1307] transition-colors hover:bg-[#F7C373]"
        >
          {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
        </button>
        <span className="w-[114px] font-mono text-[12px] text-t1">
          {formatTime(playhead, true)} <span className="text-t3">/ {formatTime(TOTAL_DURATION)}</span>
        </span>
        <div className="ml-3 flex items-center gap-1.5 text-t3">
          <IconButton
            label={tr('Zoom out', '缩小时间线')}
            className="h-6 w-6"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(1))))}
          >
            <Minus size={13} />
          </IconButton>
          <input
            type="range"
            aria-label={tr('Timeline zoom', '时间线缩放')}
            min={0.7}
            max={2}
            step={0.1}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="h-1 w-[88px] cursor-pointer accent-accent"
          />
          <IconButton
            label={tr('Zoom in', '放大时间线')}
            className="h-6 w-6"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(1))))}
          >
            <Plus size={13} />
          </IconButton>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="ml-1 inline-flex h-6 items-center gap-1 rounded border border-line bg-bg2/60 px-2 text-[10px] text-t2 transition-colors hover:text-t1"
          >
            <Maximize2 size={11} />
            {tr('Fit', '适配')}
          </button>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-[10px] text-t3 xl:inline">
            {tr('Space: play / pause · ← →: step frame', 'Space 播放/暂停 · ← → 逐帧')}
          </span>
          <button
            type="button"
            onClick={() =>
              showToast(
                tr('Pro mode with multi-track editing arrives in P2.', '专业模式多轨编辑将在 P2 加入。'),
              )
            }
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-bg2/60 px-2.5 text-[10.5px] text-t2 transition-colors hover:text-t1"
          >
            {tr('Simple mode', '简单模式')}
            <span className="text-t3">▾</span>
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-2 pb-2">
        <div className="w-[70px] shrink-0 pl-3">
          <div className="flex h-[52px] flex-col justify-center">
            <span className="text-[11px] text-t2">{tr('Shots', '镜头')}</span>
            <span className="mt-0.5 text-[9px] leading-3 text-t3">
              {tr('Same color = set', '同色 = 布景')}
            </span>
          </div>
          <div className="mt-2 flex h-[44px] flex-col justify-center">
            <span className="text-[11px] text-t2">{tr('Audio', '音频')}</span>
            <span className="mt-0.5 text-[9px] leading-3 text-t3">
              {tr('Restored', '修复音轨')}
            </span>
          </div>
        </div>

        <div ref={scrollRef} className="min-w-0 flex-1 overflow-x-auto pb-1 pr-3">
          <div className="relative h-full min-h-[104px]" style={{ width: contentWidth }}>
            {/* shot blocks */}
            <div className="absolute inset-x-0 top-0 h-[52px]">
              {SHOTS.map((shot) => {
                const set = SETS[shot.set];
                const blockWidth = Math.max(14, shot.duration * pxPerSecond - 2);
                const selected = shot.id === selectedShotId;
                const narrow = blockWidth < 44;
                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => selectShot(shot.id)}
                    title={`${String(shot.id).padStart(2, '0')} · ${set.name.en} · ${formatTime(
                      shot.start,
                    )}–${formatTime(shot.end)} · ${shot.action.en}`}
                    className={cx(
                      'group absolute top-0 flex h-[52px] flex-col overflow-hidden rounded-md border text-left transition-[border-color,background-color,box-shadow] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
                      selected ? 'z-10' : 'z-0',
                    )}
                    style={{
                      left: shot.start * pxPerSecond,
                      width: blockWidth,
                      backgroundColor: selected ? '#262A26' : '#1C242C',
                      borderColor: selected ? '#F0B35A' : `${set.color}66`,
                      boxShadow: selected ? '0 0 0 1px rgba(240,179,91,0.25)' : undefined,
                    }}
                  >
                    <span
                      className="absolute inset-y-0 left-0 w-[3px]"
                      style={{ backgroundColor: set.color }}
                    />
                    {narrow ? (
                      <span className="flex h-full items-center justify-center text-[10px] font-semibold text-t1">
                        {shot.id}
                      </span>
                    ) : (
                      <span className="flex h-full flex-col justify-between py-1.5 pl-2.5 pr-1.5">
                        <span className="flex items-center justify-between gap-1">
                          <span
                            className={cx(
                              'font-mono text-[10.5px] font-semibold leading-none',
                              selected ? 'text-t1' : 'text-[#D8DFE9]',
                            )}
                          >
                            {String(shot.id).padStart(2, '0')}
                          </span>
                          {shot.status === 'review' ? (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-warning"
                              title={tr('Needs review', '待复核')}
                            />
                          ) : null}
                        </span>
                        <span className="flex items-end justify-between gap-1">
                          <span
                            className="min-w-0 truncate text-[9px] leading-3"
                            style={{ color: selected ? '#D4C2A1' : '#8B96A6' }}
                          >
                            {blockWidth >= 68
                              ? `${shot.set} · ${set.name[tr('en', 'zh') as 'en' | 'zh']}`
                              : shot.set}
                          </span>
                          {blockWidth >= 58 ? (
                            <span className="flex shrink-0 -space-x-1">
                              {shot.cast.slice(0, 3).map((charId) => (
                                <span
                                  key={charId}
                                  className="h-[7px] w-[7px] rounded-full border border-[#1C242C]"
                                  style={{ backgroundColor: CHARACTERS[charId].color }}
                                />
                              ))}
                            </span>
                          ) : null}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* waveform */}
            <div className="absolute inset-x-0 top-[60px] h-[44px] overflow-hidden rounded-md border border-[#26313D] bg-[#0E141B]">
              <svg
                className="block h-full w-full text-[#5D7188]"
                viewBox="0 0 1000 40"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {WAVEFORM.map((height, index) => {
                  const x = ((index + 0.5) / BAR_COUNT) * 1000;
                  return (
                    <line
                      key={index}
                      x1={x}
                      x2={x}
                      y1={20 - height * 0.86}
                      y2={20 + height * 0.86}
                      stroke="currentColor"
                      strokeWidth={4}
                      strokeLinecap="round"
                      opacity={0.82}
                    />
                  );
                })}
              </svg>
              <span className="pointer-events-none absolute right-2 top-1.5 rounded bg-[#0E141B]/70 px-1.5 py-0.5 text-[9px] text-t3">
                {tr('Original preserved · restored track ready', '原始音轨保留 · 修复音轨就绪')}
              </span>
            </div>

            {/* playhead */}
            <div
              className="pointer-events-none absolute bottom-0 top-[-3px] z-30 w-px bg-accent shadow-[0_0_8px_rgba(240,179,90,0.35)]"
              style={{ left: playhead * pxPerSecond }}
              aria-hidden="true"
            >
              <span className="absolute -left-[5px] -top-[1px] h-0 w-0 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent border-t-accent" />
              <span className="absolute -bottom-[1px] -left-[2px] h-1 w-[5px] rounded-full bg-accent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
