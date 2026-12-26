import { useState } from 'react';
import {
  ArrowRight,
  Box,
  Camera,
  Check,
  ChevronRight,
  Eye,
  Film,
  Layers,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useI18n } from '../i18n';
import {
  CHARACTERS,
  CHARACTER_ORDER,
  OBJECTS,
  OBJECT_ORDER,
  SETS,
  SET_ORDER,
  SET_COUNTS,
  SHOTS,
  TOTAL_DURATION,
  TOTAL_SHOTS,
  formatTime,
  formatRange,
  getShot,
  getScheme,
  shotsForCharacter,
} from '../data/mock';
import { useAppStore } from '../store';
import type { CharId, SetId } from '../types';
import { FilmStill } from './FilmStill';
import { Button, Chip, cx, Portrait } from './ui';
import { Viewport3D } from './Viewport3D';

type OverviewFilter = 'all' | 'review' | SetId;
type InspectorTab = 'identity' | 'body' | 'appearance' | 'wardrobe' | 'performance';
type Scope = 'local' | 'global';

const charLabel = (id: number) => String(id).padStart(2, '0');
const previewOn = new Set<number>([3, 7, 18, 25]);

function ShotOverview() {
  const { tr, b } = useI18n();
  const selectedShotId = useAppStore((s) => s.selectedShotId);
  const selectShot = useAppStore((s) => s.selectShot);
  const [filter, setFilter] = useState<OverviewFilter>('all');

  const reviewCount = SHOTS.filter((shot) => shot.status === 'review').length;
  const filteredShots = SHOTS.filter((shot) => {
    if (filter === 'all') return true;
    if (filter === 'review') return shot.status === 'review';
    return shot.set === filter;
  });

  return (
    <div className="h-full overflow-y-auto px-4 pb-5 pt-[52px]">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-semibold text-t1">
              {tr('Storyboard overview', '分镜总览')}
            </h2>
            <span className="rounded-full border border-line bg-bg1 px-2 py-0.5 text-[9px] text-t3">
              {tr('God view', '上帝视角')}
            </span>
          </div>
          <p className="mt-1 text-[10.5px] text-t3">
            {tr(
              `${TOTAL_SHOTS} shots · ${SET_ORDER.length} sets · ${formatTime(TOTAL_DURATION)}`,
              `${TOTAL_SHOTS} 个镜头 · ${SET_ORDER.length} 个布景 · ${formatTime(TOTAL_DURATION)}`,
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-line bg-bg1/75 p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={cx(
              'rounded-md px-2 py-1 text-[10px] transition-colors',
              filter === 'all' ? 'bg-accentDim text-accent' : 'text-t2 hover:text-t1',
            )}
          >
            {tr('All', '全部')}
          </button>
          {SET_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={cx(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] transition-colors',
                filter === id ? 'bg-bg3 text-t1' : 'text-t2 hover:text-t1',
              )}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: SETS[id].color }}
              />
              {id} {tr(SETS[id].name.en, SETS[id].name.zh)}
              <span className="font-mono text-[8.5px] opacity-50">×{SET_COUNTS[id]}</span>
            </button>
          ))}
          {reviewCount > 0 ? (
            <button
              type="button"
              onClick={() => setFilter('review')}
              className={cx(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] transition-colors',
                filter === 'review' ? 'bg-warning/15 text-warning' : 'text-warning/80 hover:text-warning',
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-warning" />
              {tr('Review', '待复核')} {reviewCount}
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-3 min-[1380px]:grid-cols-4">
        {filteredShots.map((shot) => {
          const set = SETS[shot.set];
          const selected = shot.id === selectedShotId;
          return (
            <button
              key={shot.id}
              type="button"
              onClick={() => selectShot(shot.id, { openStage: true })}
              className={cx(
                'group overflow-hidden rounded-lg border bg-bg1 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card',
                selected
                  ? 'border-accent/70 shadow-[0_0_0_1px_rgba(240,179,90,0.18)]'
                  : 'border-line hover:border-[#3A4655]',
              )}
              title={`${b(shot.action)} · ${b(shot.camera)}`}
            >
              <div
                className="relative h-[74px] overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 82% 26%, ${set.color}55, transparent 46%), linear-gradient(135deg, #17222D, #111820)`,
                }}
              >
                <span
                  className="absolute -bottom-7 right-1 font-serif text-[88px] font-bold leading-none opacity-[0.18]"
                  style={{ color: set.color }}
                >
                  {shot.set}
                </span>
                <div className="absolute left-2 top-2 flex items-center gap-1.5">
                  <span className="rounded bg-black/45 px-1.5 py-0.5 font-mono text-[9px] text-white/90">
                    {charLabel(shot.id)}
                  </span>
                  {shot.status === 'review' ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-warning" title={tr('Needs review', '待复核')} />
                  ) : null}
                  {previewOn.has(shot.id) ? (
                    <span className="rounded bg-black/35 px-1 py-0.5 text-[8px] text-white/55">
                      {tr('previs', '预演')}
                    </span>
                  ) : null}
                </div>
                <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[9px] text-white/55">
                  <Film size={10} />
                  {shot.duration}s
                </div>
                <div className="absolute bottom-2 right-2 flex -space-x-1">
                  {shot.cast.map((id) => (
                    <span
                      key={id}
                      className="h-3.5 w-3.5 rounded-full border border-[#111820]"
                      style={{
                        background: `linear-gradient(145deg, ${CHARACTERS[id].color2}, ${CHARACTERS[id].color})`,
                      }}
                      title={CHARACTERS[id].name.en}
                    />
                  ))}
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#121B25] to-transparent" />
              </div>
              <div className="px-2.5 pb-2.5 pt-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: set.color }}
                  />
                  <span className="text-[9.5px] text-t3">
                    {shot.set} · {tr(set.name.en, set.name.zh)}
                  </span>
                  <span className="ml-auto font-mono text-[8.5px] text-t3">
                    {formatTime(shot.start)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 min-h-[30px] text-[10.5px] leading-[15px] text-t1">
                  {b(shot.action)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {filteredShots.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-line text-[11px] text-t3">
          {tr('No shots match this filter.', '没有符合该筛选的镜头。')}
        </div>
      ) : null}

      <p className="mt-4 flex items-center gap-1.5 text-[10px] text-t3">
        <span className="h-1 w-1 rounded-full bg-t3" />
        {tr(
          'Click any card to open it in the 3D stage. Reused sets share one color.',
          '点击任意卡片可在 3D 编辑台打开。同一布景的镜头使用同一种颜色。',
        )}
      </p>
    </div>
  );
}

function CharacterInstanceInspector({ charId }: { charId: CharId }) {
  const { tr, b } = useI18n();
  const def = CHARACTERS[charId];
  const confirmed = useAppStore((s) => s.confirmed[charId]);
  const localHeights = useAppStore((s) => s.localHeights);
  const globalHeights = useAppStore((s) => s.globalHeights);
  const setLocalHeight = useAppStore((s) => s.setLocalHeight);
  const setGlobalHeight = useAppStore((s) => s.setGlobalHeight);
  const resetLocalHeight = useAppStore((s) => s.resetLocalHeight);
  const syncToGlobal = useAppStore((s) => s.syncToGlobal);
  const showToast = useAppStore((s) => s.showToast);

  const [scope, setScope] = useState<Scope>('local');
  const [tab, setTab] = useState<InspectorTab>('identity');

  const count = shotsForCharacter(charId).length;
  const localHeight = localHeights[charId];
  const globalHeight = globalHeights[charId] ?? def.heightCm;
  const effectiveHeight = localHeight ?? globalHeight;
  const hasLocalHeight = localHeight !== undefined;

  const tabs: Array<{ id: InspectorTab; en: string; zh: string }> = [
    { id: 'identity', en: 'Identity', zh: '身份' },
    { id: 'body', en: 'Body', zh: '体态' },
    { id: 'appearance', en: 'Look', zh: '外观' },
    { id: 'wardrobe', en: 'Wardrobe', zh: '服装' },
    { id: 'performance', en: 'Motion', zh: '表演' },
  ];

  const changeHeight = (value: number) => {
    if (scope === 'local') setLocalHeight(charId, value);
    else setGlobalHeight(charId, value);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-semibold text-t1">
            {b(def.name)} <span className="font-normal text-t3">·</span>{' '}
            <span className="font-normal text-t2">{tr('Character instance', '角色实例')}</span>
          </h2>
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-[10px] text-t3">
          {confirmed ? (
            <>
              <Check size={11} className="text-success" />
              {tr('Card confirmed', '角色卡已确认')}
            </>
          ) : (
            <>
              <Lock size={11} className="text-warning" />
              {tr('Card not confirmed yet', '角色卡尚未确认')}
            </>
          )}
          <span>·</span>
          <span>{tr(`appears in ${count} shots`, `出现于 ${count} 个镜头`)}</span>
        </p>
      </div>

      {/* scope */}
      <div className="px-4 pt-3">
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-bg2/45 p-1">
          {(
            [
              { id: 'local', en: 'This shot', zh: '本镜头' },
              { id: 'global', en: 'Global card', zh: '全局角色卡' },
            ] as Array<{ id: Scope; en: string; zh: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScope(item.id)}
              className={cx(
                'rounded-md py-1.5 text-[10.5px] transition-colors',
                scope === item.id
                  ? 'border border-[#6F5525] bg-accentDim font-semibold text-accent'
                  : 'border border-transparent text-t2 hover:text-t1',
              )}
            >
              {tr(item.en, item.zh)}
            </button>
          ))}
        </div>
        {scope === 'global' && (
          <p className="mt-2 rounded-md border border-warning/20 bg-warning/[0.06] px-2 py-1.5 text-[9.5px] leading-4 text-warning/90">
            {tr(
              `Global edits affect ${b(def.name)} in every shot. Per-shot overrides stay safe.`,
              `全局修改会影响 ${b(def.name)} 在所有镜头里的形象，单镜头覆盖会保留。`,
            )}
          </p>
        )}
      </div>

      {/* tabs */}
      <div className="mt-3 flex shrink-0 gap-0.5 overflow-x-auto border-b border-line px-3">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cx(
              'relative shrink-0 px-2.5 pb-2 pt-1 text-[10.5px] transition-colors',
              tab === item.id ? 'text-accent' : 'text-t3 hover:text-t2',
            )}
          >
            {tr(item.en, item.zh)}
            {tab === item.id ? (
              <span className="absolute inset-x-1.5 bottom-0 h-0.5 rounded-full bg-accent" />
            ) : null}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-3.5">
        {tab === 'identity' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-[12.5px] font-semibold text-t1">
                {tr('Identity features', '身份特征')}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg2/70 px-2 py-1 text-[9.5px] text-t2">
                <Lock size={10} />
                {tr('Locked', '已锁定')}
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: tr('Face shape', '脸型'), value: tr('Oval', '鹅蛋脸'), fill: '62%' },
                { label: tr('Feature spacing', '眉眼间距'), value: tr('Original', '原始比例'), fill: '48%' },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-t2">{row.label}</span>
                    <span className="text-[10px] text-t3">{row.value}</span>
                  </div>
                  <div className="relative mt-2 h-1 rounded-full bg-bg3">
                    <div className="h-full rounded-full bg-[#738396]" style={{ width: row.fill }} />
                    <span
                      className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg1 bg-[#A9B6C7]"
                      style={{ left: row.fill }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] text-t2">{tr('Skin tone', '肤色')}</span>
                <div className="flex items-center gap-2">
                  {['#D4A57C', '#B98961', '#8A6245', '#6B4A36'].map((color, index) => (
                    <span
                      key={color}
                      className={cx(
                        'h-4 w-4 rounded-full border-2',
                        index === 0 ? 'border-accent' : 'border-transparent',
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <p className="rounded-lg border border-line bg-bg2/25 p-2.5 text-[10px] leading-4 text-t3">
              {tr(
                'Identity is locked by default so the same face survives every shot. Unlocking is an explicit, warned action in P1.',
                '身份层默认锁定，保证每个镜头都是同一张脸。解锁修改属于显式且会警告的操作，P1 接入。',
              )}
            </p>
            <button
              type="button"
              onClick={() =>
                showToast(
                  tr(
                    'Unlocking identity edits arrives in P1.',
                    '解锁身份修改将在 P1 接入。',
                  ),
                )
              }
              className="self-start text-[10px] text-t2 underline decoration-dotted underline-offset-4 hover:text-t1"
            >
              {tr('Why is this locked?', '为什么锁定？')}
            </button>
          </>
        )}

        {tab === 'body' && (
          <>
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-[12.5px] font-semibold text-t1">
                  {tr('Body build', '体态')}
                </h3>
                {hasLocalHeight && scope === 'local' ? (
                  <button
                    type="button"
                    onClick={() => resetLocalHeight(charId)}
                    className="inline-flex items-center gap-1 text-[9.5px] text-info hover:underline"
                  >
                    <RefreshCw size={10} />
                    {tr('Restore global', '恢复全局')}
                  </button>
                ) : null}
              </div>
              <div className="mt-3 rounded-lg border border-line bg-bg2/35 p-3">
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-t2">{tr('Height', '身高')}</span>
                  <span className="font-mono text-[11px] text-t1">{effectiveHeight} cm</span>
                </div>
                <input
                  type="range"
                  min={120}
                  max={195}
                  step={1}
                  value={effectiveHeight}
                  onChange={(event) => changeHeight(Number(event.target.value))}
                  className="mt-3 h-1 w-full cursor-pointer accent-accent"
                  aria-label={tr('Character height', '角色身高')}
                />
                <div className="mt-1 flex justify-between font-mono text-[8.5px] text-t3">
                  <span>120</span>
                  <span>195</span>
                </div>
              </div>
              <p className="mt-2 text-[10px] leading-4 text-t3">
                {tr(
                  'Changing height rescales the rig while identity stays locked. Body shape sliders and gait habits arrive in P1.',
                  '调整身高会缩放骨架，身份保持锁定。体型滑杆与步态习惯将在 P1 接入。',
                )}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: tr('Build', '体型'), value: b(def.build) },
                { label: tr('Source height', '原始身高'), value: `${def.heightCm} cm` },
              ].map((row) => (
                <div key={row.label} className="rounded-lg border border-line bg-bg2/30 p-2.5">
                  <div className="text-[9px] text-t3">{row.label}</div>
                  <div className="mt-1 text-[10.5px] text-t1">{row.value}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'appearance' && (
          <>
            <h3 className="text-[12.5px] font-semibold text-t1">{tr('Appearance', '外观')}</h3>
            <div className="flex flex-col gap-2">
              {[
                { label: tr('Hair', '发型'), value: b(def.hair) },
                { label: tr('Age feel', '年龄感'), value: tr('Early 20s', '二十出头') },
                { label: tr('Skin & texture', '肤质'), value: tr('Natural, film grain kept', '自然，保留胶片颗粒') },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-lg border border-line bg-bg2/30 px-3 py-2.5"
                >
                  <span className="text-[10.5px] text-t2">{row.label}</span>
                  <span className="text-[10.5px] text-t1">{row.value}</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] leading-4 text-t3">
              {tr(
                'Hair and makeup adjustments are planned for P1. The appearance layer is independent from identity.',
                '发型与妆造调整计划在 P1 接入。外观层与身份层互相独立。',
              )}
            </p>
          </>
        )}

        {tab === 'wardrobe' && (
          <>
            <h3 className="text-[12.5px] font-semibold text-t1">{tr('Wardrobe', '服装')}</h3>
            <div className="flex items-center gap-3 rounded-lg border border-line bg-bg2/35 p-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[12px] font-semibold"
                style={{ backgroundColor: `${def.color}24`, color: def.color }}
              >
                {tr('W', '衣')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] text-t1">{b(def.wardrobe)}</div>
                <div className="mt-0.5 text-[9.5px] text-t3">
                  {tr('Wardrobe variant · this shot', '服装变体 · 本镜头')}
                </div>
              </div>
              <span className="rounded-full border border-line px-2 py-0.5 text-[9px] text-t3">
                {tr('Source', '原片')}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                showToast(
                  tr(
                    'Outfit library & try-on arrive in P1.',
                    '服装库与换装将在 P1 接入。',
                  ),
                )
              }
              className="self-start text-[10px] text-t2 underline decoration-dotted underline-offset-4 hover:text-t1"
            >
              {tr('Try another outfit…', '换一套服装…')}
            </button>
            <p className="text-[10px] leading-4 text-t3">
              {tr(
                'Wardrobe is a layer above the body rig, so one character can wear different outfits in different shots.',
                '服装是身体骨架之上的一层，同一个角色可以在不同镜头换不同的衣服。',
              )}
            </p>
          </>
        )}

        {tab === 'performance' && (
          <>
            <h3 className="text-[12.5px] font-semibold text-t1">{tr('Performance', '表演')}</h3>
            <div className="rounded-lg border border-line bg-bg2/35 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] text-t1">
                  {tr('Motion clip · captured', '动作片段 · 已捕捉')}
                </span>
                <Chip tone="success">{tr('82% confidence', '置信度 82%')}</Chip>
              </div>
              <div className="mt-2 text-[9.5px] leading-4 text-t3">
                {tr(
                  'Body, hands, expression, gaze and lip visemes are retargeted to the rig. Occluded frames are flagged for review.',
                  '身体、手部、表情、视线与口型已重定向到骨架。被遮挡的帧会标出供复核。',
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                showToast(
                  tr('Motion clip editor arrives in P1.', '动作片段编辑器将在 P1 接入。'),
                )
              }
              className="self-start text-[10px] text-t2 underline decoration-dotted underline-offset-4 hover:text-t1"
            >
              {tr('Open motion clip…', '打开动作片段…')}
            </button>
          </>
        )}

        {/* local override summary */}
        <div className="rounded-lg border border-line bg-bg2/30 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-t1">
              {tr('Local overrides', '本镜头覆盖')}
            </span>
            {hasLocalHeight ? (
              <span className="rounded-full border border-[#37516E] bg-[#1A2838] px-2 py-0.5 text-[9.5px] text-[#8FB8EE]">
                {tr('1 change', '1 项已修改')}
              </span>
            ) : (
              <span className="text-[9.5px] text-t3">{tr('None yet', '暂无')}</span>
            )}
          </div>
          {hasLocalHeight ? (
            <div className="mt-2 flex items-center justify-between text-[10.5px]">
              <span className="flex items-center gap-1.5 text-t1">
                <span className="h-1.5 w-1.5 rounded-full bg-info" />
                {tr('Body · height', '体态 · 身高')} {localHeight} cm
              </span>
              <button
                type="button"
                onClick={() => resetLocalHeight(charId)}
                className="text-[9.5px] text-t3 hover:text-t1"
              >
                {tr('Restore', '恢复')}
              </button>
            </div>
          ) : (
            <p className="mt-1.5 text-[10px] leading-4 text-t3">
              {tr(
                'Changes made in “This shot” stay local and never touch the global card.',
                '在「本镜头」里做的修改只留在这一场，不会污染全局角色卡。',
              )}
            </p>
          )}
        </div>

        <div className="rounded-lg border border-line bg-bg2/30 p-3">
          <div className="text-[11px] font-medium text-t1">
            {tr('Sync to global character card', '同步到全局角色卡')}
          </div>
          <p className="mt-1 text-[10px] leading-4 text-t3">
            {tr(
              `This will change ${b(def.name)} in all ${count} shots. Per-shot overrides already saved stay untouched.`,
              `将修改「${b(def.name)}」在全部 ${count} 个镜头里的形象。各镜头已有的单独覆盖会保留。`,
            )}
          </p>
        </div>
      </div>

      <div className="shrink-0 border-t border-line px-4 pb-3 pt-3">
        <Button
          variant="primary"
          size="md"
          className="w-full"
          onClick={() => {
            if (hasLocalHeight) {
              syncToGlobal(charId);
              showToast(
                tr(
                  `Synced to global card · ${count} shots updated.`,
                  `已同步到全局角色卡 · 更新 ${count} 个镜头。`,
                ),
              );
            } else {
              showToast(
                tr(
                  'No local changes to sync yet. Adjust height first, or edit a field.',
                  '目前没有可同步的本镜头改动。可以先调整身高或其它字段。',
                ),
              );
            }
          }}
        >
          {tr('Sync to global card', '同步到全局角色卡')}
          <span className="opacity-70">· {tr(`${count} shots`, `${count} 个镜头`)}</span>
        </Button>
        <p className="mt-2 text-center text-[9.5px] text-t3">
          {tr('Fields are generated from the current module manifest.', '参数由当前模块清单自动生成。')}
        </p>
      </div>
    </div>
  );
}

function SetInstanceInspector({ setId }: { setId: SetId }) {
  const { tr, b } = useI18n();
  const showToast = useAppStore((s) => s.showToast);
  const setDef = SETS[setId];
  const count = SET_COUNTS[setId];
  const shots = SHOTS.filter((shot) => shot.set === setId);
  const selectShot = useAppStore((s) => s.selectShot);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line px-4 pb-3 pt-4">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold"
            style={{ backgroundColor: `${setDef.color}24`, color: setDef.color }}
          >
            {setDef.id}
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-t1">
              {b(setDef.name)} <span className="font-normal text-t3">·</span>{' '}
              <span className="font-normal text-t2">{tr('Set', '布景')}</span>
            </h2>
            <p className="mt-0.5 text-[10px] text-t3">
              {tr(`reused across ${count} shots`, `被 ${count} 个镜头复用`)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[10.5px] leading-5 text-t2">{b(setDef.description)}</p>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        <div>
          <div className="mb-2 text-[10.5px] font-medium text-t2">
            {tr('Shots using this set', '使用这个布景的镜头')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {shots.map((shot) => (
              <button
                key={shot.id}
                type="button"
                onClick={() => selectShot(shot.id, { openStage: true })}
                className="rounded-md border px-2 py-1 font-mono text-[10px] text-t1 transition-colors hover:border-accent/50"
                style={{
                  borderColor: `${setDef.color}44`,
                  backgroundColor: `${setDef.color}12`,
                }}
                title={`${b(shot.action)} · ${formatTime(shot.start)}`}
              >
                {charLabel(shot.id)}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] leading-4 text-t3">
            {tr(
              'One set is reconstructed once from all its appearances. Editing the set layout updates every shot that references it.',
              '同一布景只从所有出场镜头联合重建一次。改布景底子，会更新所有引用它的镜头。',
            )}
          </p>
        </div>
        <div className="rounded-lg border border-line bg-bg2/30 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-t1">
              {tr('State in this shot', '本镜头状态')}
            </span>
            <span className="text-[9.5px] text-t3">{tr('overrides', '覆盖')}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Chip>{tr('Evening', '傍晚')}</Chip>
            <Chip>{tr('Warm tungsten', '暖钨丝光')}</Chip>
            <Chip>{tr('No moved props', '道具未挪动')}</Chip>
          </div>
          <p className="mt-2 text-[10px] leading-4 text-t3">
            {tr(
              'Time of day, lights and moved props are stored as a per-appearance state layer, never as a new set.',
              '时段、灯光与挪动的道具按出场保存为状态层，不会复制成新布景。',
            )}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            showToast(
              tr(
                'Set sync to all shots (prototype): layout edits will update every appearance.',
                '同步到全部镜头（原型）：布景改动会更新每一次出场。',
              ),
            )
          }
        >
          <RefreshCw size={12} />
          {tr('Sync set layout to all shots', '同步布景底子到全部镜头')}
        </Button>
      </div>
    </div>
  );
}

function ObjectInstanceInspector({ objectId }: { objectId: keyof typeof OBJECTS }) {
  const { tr, b } = useI18n();
  const showToast = useAppStore((s) => s.showToast);
  const object = OBJECTS[objectId];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line px-4 pb-4 pt-4">
        <h2 className="text-[15px] font-semibold text-t1">
          {b(object.name)} <span className="font-normal text-t3">·</span>{' '}
          <span className="font-normal text-t2">{tr('Object', '物体')}</span>
        </h2>
        <div className="mt-2">
          <Chip>{b(object.kind)}</Chip>
        </div>
        <p className="mt-3 text-[10.5px] leading-5 text-t2">{b(object.description)}</p>
      </div>
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        <div className="rounded-lg border border-line bg-bg2/30 p-3 text-[10px] leading-4 text-t3">
          {tr(
            'Objects are intentionally shallow. Swap the asset and the motion anchor is retargeted; the story beat stays.',
            '物体卡故意保持轻量。换资产后，运动锚点会跟着重定向，故事情节不受影响。',
          )}
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            showToast(tr('Asset swap arrives in P1.', '替换资产将在 P1 接入。'))
          }
        >
          <RefreshCw size={12} />
          {tr('Swap asset', '替换资产')}
        </Button>
      </div>
    </div>
  );
}

function ShotInstanceInspector() {
  const { tr, b } = useI18n();
  const selectedShotId = useAppStore((s) => s.selectedShotId);
  const setStep = useAppStore((s) => s.setStep);
  const activeSchemeId = useAppStore((s) => s.activeSchemeId);
  const shot = getShot(selectedShotId);
  const setDef = SETS[shot.set];
  const scheme = getScheme(activeSchemeId);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-bg2 px-2 py-1 font-mono text-[11px] text-accent">
            {charLabel(shot.id)}
          </span>
          <h2 className="text-[15px] font-semibold text-t1">
            {tr('Shot', '镜头')} {charLabel(shot.id)}
          </h2>
          <Chip tone={shot.status === 'review' ? 'warning' : 'success'}>
            {shot.status === 'review' ? tr('Needs review', '待复核') : tr('Ready', '已就绪')}
          </Chip>
        </div>
        <p className="mt-2 text-[10.5px] text-t3">{formatRange(shot)} · {shot.duration}s</p>
        <p className="mt-3 text-[12.5px] leading-5 text-t1">{b(shot.action)}</p>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        <div>
          <div className="text-[9.5px] text-t3">{tr('Set', '布景')}</div>
          <div className="mt-1 flex items-center gap-2 text-[11.5px] text-t1">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: setDef.color }}
            />
            {setDef.id} · {b(setDef.name)}
          </div>
        </div>
        <div>
          <div className="text-[9.5px] text-t3">{tr('Cast', '出场角色')}</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {shot.cast.map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg2/40 px-2 py-1 text-[10px] text-t1"
              >
                <span
                  className="h-3.5 w-3.5 rounded-full"
                  style={{
                    background: `linear-gradient(145deg, ${CHARACTERS[id].color2}, ${CHARACTERS[id].color})`,
                  }}
                />
                {b(CHARACTERS[id].name)}
              </span>
            ))}
            {shot.cast.length === 0 ? (
              <span className="text-[10px] text-t3">{tr('Background extras only', '仅群演')}</span>
            ) : null}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2">
          <div className="rounded-lg border border-line bg-bg2/35 p-3">
            <div className="text-[9.5px] text-t3">{tr('Camera', '镜头')}</div>
            <div className="mt-1 text-[11px] leading-5 text-t1">{b(shot.camera)}</div>
          </div>
          <div className="rounded-lg border border-line bg-bg2/35 p-3">
            <div className="text-[9.5px] text-t3">{tr('Lighting', '光影')}</div>
            <div className="mt-1 text-[11px] leading-5 text-t1">{b(shot.lighting)}</div>
          </div>
          <div className="rounded-lg border border-line bg-bg2/35 p-3">
            <div className="text-[9.5px] text-t3">{tr('Prompt scheme', '提示词方案')}</div>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-t1">
              <Sparkles size={12} className="text-accent" />
              {b(scheme.name)}
            </div>
          </div>
        </div>
        <p className="rounded-lg border border-line bg-bg2/25 p-3 text-[10px] leading-4 text-t3">
          {tr(
            'Select a character, set or object in the viewport to edit its card. Click empty floor to return to the shot overview.',
            '在视口中点选角色、布景或物体即可编辑它的卡片。点击空白地面回到镜头概览。',
          )}
        </p>
        <div className="mt-auto">
          <Button variant="primary" size="sm" className="w-full" onClick={() => setStep(4)}>
            {tr('Next: Prompt scheme', '下一步：提示词方案')}
            <ArrowRight size={13} />
          </Button>
        </div>
      </div>
    </div>
  );
}

function StageInspector() {
  const selection = useAppStore((s) => s.selection);
  if (selection.kind === 'character') {
    return <CharacterInstanceInspector key={selection.id} charId={selection.id} />;
  }
  if (selection.kind === 'set') return <SetInstanceInspector setId={selection.id} />;
  if (selection.kind === 'object') return <ObjectInstanceInspector objectId={selection.id} />;
  return <ShotInstanceInspector />;
}

export function StepStage() {
  const { tr, b } = useI18n();
  const [leftTab, setLeftTab] = useState<'assets' | 'shots'>('assets');
  const [search, setSearch] = useState('');

  const stageView = useAppStore((s) => s.stageView);
  const setStageView = useAppStore((s) => s.setStageView);
  const stageCamera = useAppStore((s) => s.stageCamera);
  const setStageCamera = useAppStore((s) => s.setStageCamera);
  const showOriginal = useAppStore((s) => s.showOriginal);
  const setShowOriginal = useAppStore((s) => s.setShowOriginal);
  const selection = useAppStore((s) => s.selection);
  const select = useAppStore((s) => s.select);
  const selectedShotId = useAppStore((s) => s.selectedShotId);
  const selectShot = useAppStore((s) => s.selectShot);
  const playing = useAppStore((s) => s.playing);
  const togglePlay = useAppStore((s) => s.togglePlay);
  const playhead = useAppStore((s) => s.playhead);

  const currentShot = getShot(selectedShotId);
  const currentSet = SETS[currentShot.set];
  const normalizedSearch = search.trim().toLowerCase();

  const matches = (...values: string[]) =>
    !normalizedSearch || values.some((value) => value.toLowerCase().includes(normalizedSearch));

  const matchingCharacters = CHARACTER_ORDER.filter((id) =>
    matches(CHARACTERS[id].name.en, CHARACTERS[id].name.zh, CHARACTERS[id].role.en, CHARACTERS[id].role.zh),
  );
  const matchingSets = SET_ORDER.filter((id) =>
    matches(id, SETS[id].name.en, SETS[id].name.zh),
  );
  const matchingObjects = OBJECT_ORDER.filter((id) =>
    matches(OBJECTS[id].name.en, OBJECTS[id].name.zh, OBJECTS[id].kind.en, OBJECTS[id].kind.zh),
  );

  const pick = (next: Parameters<typeof select>[0]) => {
    select(next);
    if (stageView === 'overview') setStageView('stage');
  };

  return (
    <div className="flex min-h-0 w-full flex-1">
      {/* ---------------- left: asset library / shot list ---------------- */}
      <aside className="flex w-[282px] shrink-0 flex-col border-r border-line bg-bg1">
        <div className="flex h-11 shrink-0 items-end gap-4 border-b border-line px-4">
          {(
            [
              { id: 'assets', en: 'Asset library', zh: '资产库' },
              { id: 'shots', en: 'Shot list', zh: '镜头列表' },
            ] as Array<{ id: 'assets' | 'shots'; en: string; zh: string }>
          ).map((item) => {
            const active = leftTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLeftTab(item.id)}
                className={cx(
                  'relative h-9 text-[12px] transition-colors',
                  active ? 'font-semibold text-accent' : 'text-t2 hover:text-t1',
                )}
              >
                {tr(item.en, item.zh)}
                {active ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent" />
                ) : null}
              </button>
            );
          })}
          <span className="mb-2.5 ml-auto font-mono text-[9px] text-t3">03</span>
        </div>

        {leftTab === 'assets' ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="shrink-0 px-3 pb-2 pt-3">
              <div className="flex h-8 items-center gap-2 rounded-md border border-line bg-bg2/50 px-2.5">
                <Search size={13} className="text-t3" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={tr('Search assets…', '搜索资产…')}
                  className="h-full min-w-0 flex-1 bg-transparent text-[11px] text-t1 placeholder:text-t3 focus:outline-none"
                />
                {search ? (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="text-[10px] text-t3 hover:text-t1"
                    aria-label={tr('Clear search', '清除搜索')}
                  >
                    ×
                  </button>
                ) : null}
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-3">
              {/* characters */}
              <div className="mb-1 flex items-center justify-between px-1.5 pb-1 pt-2">
                <span className="text-[9.5px] font-medium uppercase tracking-[0.13em] text-t3">
                  {tr('Characters', '角色')}
                </span>
                <span className="font-mono text-[9px] text-t3">{CHARACTER_ORDER.length}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                {matchingCharacters.map((id) => {
                  const def = CHARACTERS[id];
                  const active = selection.kind === 'character' && selection.id === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => pick({ kind: 'character', id })}
                      className={cx(
                        'flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors',
                        active ? 'bg-accentDim/75 text-t1' : 'text-t2 hover:bg-bg2 hover:text-t1',
                      )}
                    >
                      <Portrait
                        from={def.color2}
                        to={def.color}
                        className="h-8 w-8 shrink-0 rounded-md"
                        subtle
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-medium">
                          {b(def.name)}
                        </span>
                        <span className="mt-0.5 block truncate text-[9px] text-t3">
                          {shotsForCharacter(id).length} {tr('shots', '个镜头')} · {b(def.wardrobe)}
                        </span>
                      </span>
                      {active ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> : null}
                    </button>
                  );
                })}
              </div>

              {/* sets */}
              <div className="mb-1 mt-3 flex items-center justify-between px-1.5 pb-1 pt-1">
                <span className="text-[9.5px] font-medium uppercase tracking-[0.13em] text-t3">
                  {tr('Sets', '布景')}
                </span>
                <span className="font-mono text-[9px] text-t3">{SET_ORDER.length}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                {matchingSets.map((id) => {
                  const set = SETS[id];
                  const active = selection.kind === 'set' && selection.id === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => pick({ kind: 'set', id })}
                      className={cx(
                        'flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors',
                        active ? 'bg-accentDim/75 text-t1' : 'text-t2 hover:bg-bg2 hover:text-t1',
                      )}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[12px] font-bold"
                        style={{
                          backgroundColor: `${set.color}22`,
                          color: set.color,
                        }}
                      >
                        {set.id}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-medium">
                          {b(set.name)}
                        </span>
                        <span className="mt-0.5 block truncate text-[9px] text-t3">
                          {tr(`appears ${SET_COUNTS[id]} times`, `出现 ${SET_COUNTS[id]} 次`)}
                        </span>
                      </span>
                      {active ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> : null}
                    </button>
                  );
                })}
              </div>

              {/* objects */}
              <div className="mb-1 mt-3 flex items-center justify-between px-1.5 pb-1 pt-1">
                <span className="text-[9.5px] font-medium uppercase tracking-[0.13em] text-t3">
                  {tr('Objects', '物体')}
                </span>
                <span className="font-mono text-[9px] text-t3">{OBJECT_ORDER.length}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                {matchingObjects.map((id) => {
                  const object = OBJECTS[id];
                  const active = selection.kind === 'object' && selection.id === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => pick({ kind: 'object', id })}
                      className={cx(
                        'flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors',
                        active ? 'bg-accentDim/75 text-t1' : 'text-t2 hover:bg-bg2 hover:text-t1',
                      )}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line"
                        style={{ backgroundColor: `${object.color}18`, color: object.color }}
                      >
                        <Box size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-medium">
                          {b(object.name)}
                        </span>
                        <span className="mt-0.5 block truncate text-[9px] text-t3">
                          {b(object.kind)}
                        </span>
                      </span>
                      {active ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> : null}
                    </button>
                  );
                })}
              </div>

              {matchingCharacters.length + matchingSets.length + matchingObjects.length === 0 ? (
                <div className="px-2 py-4 text-[10px] leading-4 text-t3">
                  {tr('No assets match “' + search + '”.', '没有匹配「' + search + '」的资产。')}
                </div>
              ) : null}

              <p className="mt-3 px-1.5 text-[9.5px] leading-4 text-t3">
                {tr(
                  'Click to highlight in the stage. Drag assets into the scene in P1.',
                  '点选后会在场景中高亮。拖入场景添加将在 P1 接入。',
                )}
              </p>
            </div>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-2">
            <div className="flex flex-col gap-0.5">
              {SHOTS.map((shot) => {
                const set = SETS[shot.set];
                const active = shot.id === selectedShotId;
                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => selectShot(shot.id, { openStage: true })}
                    className={cx(
                      'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors',
                      active ? 'bg-accentDim/75' : 'hover:bg-bg2',
                    )}
                  >
                    <span className="w-5 shrink-0 font-mono text-[10px] text-t3">
                      {charLabel(shot.id)}
                    </span>
                    <span
                      className="h-4 w-[3px] shrink-0 rounded-full"
                      style={{ backgroundColor: set.color }}
                    />
                    <span
                      className={cx(
                        'min-w-0 flex-1 truncate text-[10.5px]',
                        active ? 'text-t1' : 'text-t2',
                      )}
                    >
                      {b(shot.action)}
                    </span>
                    <span className="shrink-0 font-mono text-[8.5px] text-t3">
                      {shot.duration}s
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </aside>

      {/* ---------------- center: overview or 3D stage ---------------- */}
      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-bg0">
        {stageView === 'overview' ? (
          <ShotOverview />
        ) : (
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <Viewport3D />
            {showOriginal ? (
              <div className="pointer-events-none absolute bottom-4 left-3 z-20 hidden h-[86px] w-[142px] overflow-hidden rounded-lg border border-[#3A4655] bg-black shadow-card sm:block">
                <FilmStill quality="before" />
                <span className="absolute left-2 top-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[8.5px] text-white/80 backdrop-blur-sm">
                  {tr('Original ref', '原片参照')}
                </span>
              </div>
            ) : null}
            <div className="absolute bottom-4 left-1/2 z-20 flex h-10 -translate-x-1/2 items-center gap-3 rounded-full border border-line bg-[#0E131A]/90 px-4 shadow-card backdrop-blur">
              <button
                type="button"
                aria-label={playing ? tr('Pause', '暂停') : tr('Play', '播放')}
                onClick={togglePlay}
                className="flex h-6 w-6 items-center justify-center rounded-full text-t1 transition-colors hover:bg-bg2"
              >
                {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              </button>
              <span className="font-mono text-[11px] text-t1">
                {formatTime(playhead, true)} <span className="text-t3">/ {formatTime(TOTAL_DURATION)}</span>
              </span>
              <div className="h-1 w-[64px] overflow-hidden rounded-full bg-bg3">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.min(100, (playhead / TOTAL_DURATION) * 100)}%` }}
                />
              </div>
            </div>
            <span className="pointer-events-none absolute bottom-5 right-4 z-20 hidden text-[10px] text-t3 min-[1380px]:inline">
              {tr('Previs preview · not final quality', '预演示意 · 非最终画质')}
            </span>
          </div>
        )}

        {/* stage overlay top controls */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-30 flex items-start justify-between gap-2">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <div className="flex h-8 items-center rounded-lg border border-line bg-bg1/95 p-0.5 shadow-card backdrop-blur-md">
              <button
                type="button"
                onClick={() => setStageView('overview')}
                className={cx(
                  'inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[10.5px] transition-colors',
                  stageView === 'overview' ? 'bg-accent text-[#1A1307] font-semibold' : 'text-t2 hover:text-t1',
                )}
              >
                <Film size={12} />
                {tr('Overview', '总览')}
              </button>
              <button
                type="button"
                onClick={() => setStageView('stage')}
                className={cx(
                  'inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[10.5px] transition-colors',
                  stageView === 'stage' ? 'bg-accent text-[#1A1307] font-semibold' : 'text-t2 hover:text-t1',
                )}
              >
                <Box size={12} />
                {tr('3D stage', '3D 编辑台')}
              </button>
            </div>
            <div className="hidden h-8 items-center gap-1.5 rounded-lg border border-line bg-bg1/95 px-2.5 text-[10px] text-t2 shadow-card backdrop-blur-md min-[1380px]:flex">
              {stageView === 'stage' ? (
                <>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: currentSet.color }}
                  />
                  {tr('Shot', '镜头')} {charLabel(currentShot.id)} · {currentSet.id} · {b(currentSet.name)}
                </>
              ) : (
                <>
                  {TOTAL_SHOTS} {tr('shots', '个镜头')} · {SET_ORDER.length} {tr('sets', '个布景')} ·{' '}
                  {formatTime(TOTAL_DURATION)}
                </>
              )}
            </div>
          </div>

          {stageView === 'stage' ? (
            <div className="pointer-events-auto flex items-center gap-2">
              <div className="flex h-8 items-center rounded-lg border border-line bg-bg1/95 p-0.5 shadow-card backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setStageCamera('director')}
                  className={cx(
                    'inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[10.5px] transition-colors',
                    stageCamera === 'director'
                      ? 'bg-accent text-[#1A1307] font-semibold'
                      : 'text-t2 hover:text-t1',
                  )}
                >
                  <Eye size={12} />
                  {tr('Director', '导演视角')}
                </button>
                <button
                  type="button"
                  onClick={() => setStageCamera('camera')}
                  className={cx(
                    'inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[10.5px] transition-colors',
                    stageCamera === 'camera'
                      ? 'bg-accent text-[#1A1307] font-semibold'
                      : 'text-t2 hover:text-t1',
                  )}
                >
                  <Camera size={12} />
                  {tr('Camera', '机位视角')}
                </button>
              </div>
              <span className="hidden h-8 items-center rounded-lg border border-[#7A5A27] bg-[#3A2D18] px-2.5 text-[10px] text-accent shadow-card min-[1380px]:inline-flex">
                {tr('Previs', '预演示意')}
              </span>
              <button
                type="button"
                onClick={() => setShowOriginal(!showOriginal)}
                className="inline-flex h-8 items-center gap-2 rounded-lg border border-line bg-bg1/95 px-2.5 text-[10px] text-t2 shadow-card backdrop-blur-md transition-colors hover:text-t1"
              >
                {tr('Original ref', '原片对照')}
                <span
                  className={cx(
                    'flex h-3.5 w-6 items-center rounded-full p-0.5 transition-colors',
                    showOriginal ? 'justify-end bg-accent' : 'justify-start bg-bg3',
                  )}
                >
                  <span
                    className={cx(
                      'h-2.5 w-2.5 rounded-full',
                      showOriginal ? 'bg-[#1A1307]' : 'bg-t3',
                    )}
                  />
                </span>
              </button>
            </div>
          ) : null}
        </div>
      </main>

      {/* ---------------- right: context inspector ---------------- */}
      <aside className="flex w-[338px] shrink-0 flex-col border-l border-line bg-bg1">
        <StageInspector />
      </aside>
    </div>
  );
}
