import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  Box,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Film,
  Layers,
  Lock,
  RefreshCw,
  SunMedium,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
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
  TOTAL_SHOTS,
  formatRange,
  getShot,
  shotsForCharacter,
} from '../data/mock';
import { useAppStore } from '../store';
import type { CharId, SetId } from '../types';
import { FilmStill } from './FilmStill';
import {
  Button,
  Chip,
  cx,
  Modal,
  Portrait,
} from './ui';

type AnalyzeTab = 'characters' | 'shots' | 'sets' | 'objects' | 'lighting' | 'story' | 'audio';
type CharacterFilter = 'all' | 'review' | 'confirmed';

const TABS: Array<{
  id: AnalyzeTab;
  icon: LucideIcon;
  en: string;
  zh: string;
}> = [
  { id: 'characters', icon: Users, en: 'Characters', zh: '角色' },
  { id: 'shots', icon: Film, en: 'Shots', zh: '镜头' },
  { id: 'sets', icon: Layers, en: 'Sets', zh: '布景' },
  { id: 'objects', icon: Box, en: 'Objects', zh: '物品' },
  { id: 'lighting', icon: SunMedium, en: 'Light & color', zh: '光影色彩' },
  { id: 'story', icon: BookOpen, en: 'Story', zh: '故事' },
  { id: 'audio', icon: AudioLines, en: 'Audio', zh: '音频' },
];

const TAB_TITLES: Record<AnalyzeTab, { en: string; zh: string }> = {
  characters: { en: 'Character wall', zh: '角色墙' },
  shots: { en: 'Shots', zh: '镜头' },
  sets: { en: 'Set wall', zh: '布景墙' },
  objects: { en: 'Object cards', zh: '物体卡' },
  lighting: { en: 'Light & color', zh: '光影与色彩' },
  story: { en: 'Story beats', zh: '故事理解' },
  audio: { en: 'Audio analysis', zh: '音频分析' },
};

const TAB_DESCRIPTIONS: Record<AnalyzeTab, { en: string; zh: string }> = {
  characters: {
    en: 'The same person, gathered across shots. Review and confirm before 3D assets are built.',
    zh: '跨镜头归到同一个人的角色卡。确认后才会开始构建 3D 资产。',
  },
  shots: {
    en: 'Every cut in the film, with its camera language and what happens in it.',
    zh: '原片的每一次切镜，以及它的镜头语言和内容。',
  },
  sets: {
    en: 'A reusable space can appear many times. Confirm the grouping so it is built once.',
    zh: '可复用的空间可以多次出现。确认分组后，它只会被构建一次。',
  },
  objects: {
    en: 'Props and set dressing. Low-confidence objects fall back to a replaceable placeholder.',
    zh: '道具与陈设。低置信度的物体先落入可替换的占位库。',
  },
  lighting: {
    en: 'Light direction, quality and palette per shot. These feed materials in Step 3.',
    zh: '每个镜头的光向、光质与色板，会进入第三步的材质与灯光。',
  },
  story: {
    en: 'Who does what, in order. The story bible stays editable.',
    zh: '谁在什么时候做了什么。故事圣经在这里保持可编辑。',
  },
  audio: {
    en: 'Transcript and speaker mapping, while audio restoration runs as a parallel track.',
    zh: '转写与说话人对应。音频修复作为并行支线在后台运行。',
  },
};

const SET_LAYOUT: Record<SetId, { en: string[]; zh: string[] }> = {
  A: {
    en: ['Round wooden table', 'Paper window', 'Old mantel clock'],
    zh: ['木圆桌', '纸窗', '旧座钟'],
  },
  B: {
    en: ['Narrow lane', 'Hanging shop signs', 'Stone threshold'],
    zh: ['窄巷', '悬挂的招牌', '石门槛'],
  },
  C: {
    en: ['Red quilt', 'Paper-window light', 'Bedside teacup'],
    zh: ['红被', '纸窗光', '床边茶杯'],
  },
  D: {
    en: ['Timber hall', 'Overhead practicals', 'Rows of chairs'],
    zh: ['木构礼堂', '顶部灯具', '成排座椅'],
  },
};

function shotLabel(id: number): string {
  return String(id).padStart(2, '0');
}

function CharacterInspector({
  charId,
  onReviewAnother,
}: {
  charId: CharId;
  onReviewAnother: () => void;
}) {
  const { tr, b } = useI18n();
  const confirmed = useAppStore((s) => s.confirmed);
  const confirmCharacter = useAppStore((s) => s.confirmCharacter);
  const showToast = useAppStore((s) => s.showToast);
  const def = CHARACTERS[charId];
  const isConfirmed = confirmed[charId];
  const count = shotsForCharacter(charId).length;
  const confidence = charId === 'girl' ? 61 : charId === 'mother' ? 98 : 94;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line px-4 pb-3 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Portrait
              from={def.color2}
              to={def.color}
              className="h-9 w-9 shrink-0 rounded-full"
              subtle
            />
            <div className="min-w-0">
              <h2 className="truncate text-[15px] font-semibold text-t1">{b(def.name)}</h2>
              <p className="mt-0.5 text-[10px] text-t3">{b(def.role)}</p>
            </div>
          </div>
          {isConfirmed ? (
            <Chip tone="success">
              <Check size={10} />
              {tr('Confirmed', '已确认')}
            </Chip>
          ) : (
            <Chip tone="warning">
              <AlertTriangle size={10} />
              {tr('Needs review', '待确认')}
            </Chip>
          )}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-bg3">
            <div
              className={cx(
                'h-full rounded-full',
                confidence > 85 ? 'bg-success' : 'bg-warning',
              )}
              style={{ width: `${confidence}%` }}
            />
          </div>
          <span
            className={cx(
              'font-mono text-[9.5px]',
              confidence > 85 ? 'text-success' : 'text-warning',
            )}
          >
            {confidence}% {tr('match', '匹配')}
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10.5px] font-medium text-t2">
              {tr('Reference frames', '参考帧')}
            </span>
            <span className="text-[9.5px] text-t3">
              {tr('best views chosen automatically', '自动挑选的最佳视角')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { en: 'Front', zh: '正面', rotate: 'rotate-0', x: '50%' },
              { en: 'Three-quarter', zh: '侧前方', rotate: 'rotate-2', x: '42%' },
              { en: 'Profile', zh: '侧面', rotate: '-rotate-1', x: '58%' },
            ].map((view, index) => (
              <div
                key={view.en}
                className="relative aspect-[4/5] overflow-hidden rounded-lg border border-line bg-bg2"
              >
                <div
                  className={cx('absolute inset-0', view.rotate)}
                  style={{ transformOrigin: `${view.x} 40%` }}
                >
                  <Portrait
                    from={def.color2}
                    to={def.color}
                    className="absolute inset-0 h-full w-full"
                  />
                </div>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 pb-1.5 pt-6 text-[9px] text-white/80">
                  {tr(view.en, view.zh)}
                </span>
                {index === 0 && !isConfirmed ? (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-warning" />
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 text-[10.5px] font-medium text-t2">
            {tr('Read from the footage', '从画面读到的信息')}
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-lg border border-line bg-bg2/40 p-3">
            {[
              { label: tr('Wardrobe', '服装'), value: b(def.wardrobe) },
              { label: tr('Hair', '发型'), value: b(def.hair) },
              { label: tr('Build', '体态'), value: b(def.build) },
              { label: tr('Height', '身高'), value: `${def.heightCm} cm` },
              { label: tr('Appears in', '出现镜头'), value: `${count} / ${TOTAL_SHOTS}` },
              { label: tr('Voice', '声音'), value: tr('Speaker 1 linked', '已关联说话人 1') },
            ].map((row) => (
              <div key={row.label} className="min-w-0">
                <div className="text-[9.5px] text-t3">{row.label}</div>
                <div className="mt-0.5 truncate text-[11px] text-t1">{row.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-bg2/30 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Box size={13} className="text-t2" />
              <span className="text-[11px] text-t1">{tr('3D asset', '3D 资产')}</span>
            </div>
            {isConfirmed ? (
              <Chip tone="success">{tr('Ready for previs', '可进入预演')}</Chip>
            ) : (
              <Chip tone="warning">{tr('Waiting for confirm', '等待确认')}</Chip>
            )}
          </div>
          <p className="mt-2 text-[10px] leading-4 text-t3">
            {isConfirmed
              ? tr(
                  'Rigged proxy, textures and wardrobe variants are ready for the 3D stage.',
                  '带骨架的代理模型、贴图与服装变体已为 3D 场景做好准备。',
                )
              : tr(
                  'Asset building starts the moment this character card is confirmed.',
                  '确认这张角色卡后，会自动开始构建 3D 资产。',
                )}
          </p>
        </div>

        <p className="text-[10px] leading-4 text-t3">{b(def.note)}</p>

        <div className="mt-auto flex flex-col gap-2">
          {isConfirmed ? (
            <Button variant="secondary" size="md" disabled>
              <Check size={14} className="text-success" />
              {tr('Character card confirmed', '角色卡已确认')}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                confirmCharacter(charId);
                showToast(
                  tr(
                    'Character card confirmed. Building 3D asset…',
                    '角色卡已确认，开始构建 3D 资产…',
                  ),
                );
              }}
            >
              <Check size={14} />
              {tr('Confirm character card', '确认这张角色卡')}
            </Button>
          )}
          <div className="flex items-center justify-between gap-2 text-[10px] text-t3">
            <button
              type="button"
              onClick={() =>
                showToast(
                  tr(
                    'Manual merge / split arrives in P1.',
                    '手动合并 / 拆分将在 P1 接入。',
                  ),
                )
              }
              className="hover:text-t1"
            >
              {tr('Merge / split…', '合并 / 拆分…')}
            </button>
            {!isConfirmed ? (
              <button type="button" onClick={onReviewAnother} className="hover:text-t1">
                {tr('Review another', '看下一个待确认')}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function SetInspector({
  setId,
  confirmed,
  onConfirm,
}: {
  setId: SetId;
  confirmed: boolean;
  onConfirm: () => void;
}) {
  const { tr, b } = useI18n();
  const set = SETS[setId];
  const include = SHOTS.filter((shot) => shot.set === setId);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line px-4 pb-4 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[15px] font-bold"
              style={{ backgroundColor: `${set.color}24`, color: set.color }}
            >
              {set.id}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-[15px] font-semibold text-t1">{b(set.name)}</h2>
              <p className="mt-0.5 text-[10px] text-t3">
                {tr('Reusable set card', '可复用的布景卡')}
              </p>
            </div>
          </div>
          {confirmed ? (
            <Chip tone="success">
              <Check size={10} />
              {tr('Confirmed', '已确认')}
            </Chip>
          ) : (
            <Chip tone="warning">{tr('Needs review', '待确认')}</Chip>
          )}
        </div>
        <p className="mt-3 text-[11px] leading-5 text-t2">{b(set.description)}</p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10.5px] font-medium text-t2">
              {tr('Appears in', '出现于')}
            </span>
            <span className="font-mono text-[9.5px] text-t3">
              {include.length} {tr('shots', '个镜头')}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {include.map((shot) => (
              <span
                key={shot.id}
                className="rounded-md border px-2 py-1 font-mono text-[10px]"
                style={{
                  borderColor: `${set.color}44`,
                  backgroundColor: `${set.color}12`,
                  color: '#D8DFE9',
                }}
              >
                {shotLabel(shot.id)}
              </span>
            ))}
          </div>
          <p className="mt-2 text-[10px] leading-4 text-t3">
            {tr(
              'One set, built once. State changes per appearance live as overrides.',
              '同一个布景只构建一次。每次出场的差异以覆盖层保存。',
            )}
          </p>
        </div>

        <div>
          <div className="mb-2 text-[10.5px] font-medium text-t2">
            {tr('Layout clues', '布局线索')}
          </div>
          <div className="flex flex-col gap-1.5 rounded-lg border border-line bg-bg2/40 p-3">
            {SET_LAYOUT[setId][tr('en', 'zh') as 'en' | 'zh'].map((item) => (
              <div key={item} className="flex items-center gap-2 text-[10.5px] text-t1">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: set.color }}
                />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-bg2/30 p-3 text-[10px] leading-4 text-t3">
          <div className="flex items-center gap-1.5 text-[10.5px] text-t2">
            <Layers size={12} />
            {tr('State changes are separate', '状态变化单独保存')}
          </div>
          <p className="mt-1.5">
            {tr(
              'Lights, weather and moved props change per appearance — they never duplicate the set.',
              '灯光、天气、挪动的道具按出场记录，不会复制整个布景。',
            )}
          </p>
        </div>

        <div className="mt-auto">
          {confirmed ? (
            <Button variant="secondary" size="md" disabled className="w-full">
              <Check size={14} className="text-success" />
              {tr('Set grouping confirmed', '布景分组已确认')}
            </Button>
          ) : (
            <Button variant="primary" size="md" className="w-full" onClick={onConfirm}>
              <Check size={14} />
              {tr('Confirm set grouping', '确认布景分组')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function ShotInspector({ shotId }: { shotId: number }) {
  const { tr, b } = useI18n();
  const setStep = useAppStore((s) => s.setStep);
  const setStageView = useAppStore((s) => s.setStageView);
  const showToast = useAppStore((s) => s.showToast);
  const shot = getShot(shotId);
  const set = SETS[shot.set];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line px-4 pb-4 pt-4">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-bg2 px-2 py-1 font-mono text-[11px] text-accent">
            {shotLabel(shot.id)}
          </span>
          <h2 className="text-[15px] font-semibold text-t1">
            {tr('Shot', '镜头')} {shotLabel(shot.id)}
          </h2>
          {shot.status === 'review' ? (
            <Chip tone="warning">{tr('Needs review', '待复核')}</Chip>
          ) : (
            <Chip tone="success">{tr('Parsed', '已解析')}</Chip>
          )}
        </div>
        <p className="mt-2 text-[10.5px] text-t3">
          {formatRange(shot)} · {shot.duration}s
        </p>
        <p className="mt-3 text-[12.5px] leading-5 text-t1">{b(shot.action)}</p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        <div>
          <div className="text-[9.5px] text-t3">{tr('Set', '布景')}</div>
          <div className="mt-1 flex items-center gap-2 text-[12px] text-t1">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: set.color }}
            />
            {set.id} · {b(set.name)}
          </div>
        </div>

        <div>
          <div className="text-[9.5px] text-t3">{tr('Cast', '出场角色')}</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {shot.cast.map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg2/50 px-2 py-1 text-[10.5px] text-t1"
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
              <span className="text-[10.5px] text-t3">{tr('Background extras only', '仅群演')}</span>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <div className="rounded-lg border border-line bg-bg2/40 p-3">
            <div className="text-[9.5px] text-t3">{tr('Camera language', '镜头语言')}</div>
            <div className="mt-1 text-[11.5px] leading-5 text-t1">{b(shot.camera)}</div>
          </div>
          <div className="rounded-lg border border-line bg-bg2/40 p-3">
            <div className="text-[9.5px] text-t3">{tr('Lighting', '光影')}</div>
            <div className="mt-1 text-[11.5px] leading-5 text-t1">{b(shot.lighting)}</div>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-bg2/30 p-3 text-[10px] leading-4 text-t3">
          <div className="flex items-center gap-1.5 text-[10.5px] text-t2">
            <Lock size={11} />
            {tr('Kept for the prompt compiler', '留给提示词编译')}
          </div>
          <p className="mt-1.5">{b(shot.promptNote)}</p>
        </div>

        <div className="mt-auto flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => {
              setStep(3);
              setStageView('stage');
              showToast(tr('Opened in the 3D stage (prototype).', '已在 3D 编辑台打开（原型）。'));
            }}
          >
            {tr('Open in Stage', '在场景中打开')}
            <ArrowRight size={12} />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function StepAnalyze() {
  const { tr, b, lang } = useI18n();
  const [activeTab, setActiveTab] = useState<AnalyzeTab>('characters');
  const [charId, setCharId] = useState<CharId>('mother');
  const [characterFilter, setCharacterFilter] = useState<CharacterFilter>('all');
  const [setId, setSetId] = useState<SetId>('A');
  const [confirmedSets, setConfirmedSets] = useState<Record<SetId, boolean>>({
    A: true,
    B: true,
    C: true,
    D: false,
  });

  const confirmed = useAppStore((s) => s.confirmed);
  const selectedShotId = useAppStore((s) => s.selectedShotId);
  const selectShot = useAppStore((s) => s.selectShot);
  const gateOpen = useAppStore((s) => s.gateOpen);
  const setGateOpen = useAppStore((s) => s.setGateOpen);
  const setStep = useAppStore((s) => s.setStep);
  const confirmCharacter = useAppStore((s) => s.confirmCharacter);
  const showToast = useAppStore((s) => s.showToast);

  const pendingChars = CHARACTER_ORDER.filter((id) => !confirmed[id]);
  const visibleChars = useMemo(
    () =>
      CHARACTER_ORDER.filter((id) =>
        characterFilter === 'all'
          ? true
          : characterFilter === 'review'
            ? !confirmed[id]
            : confirmed[id],
      ),
    [characterFilter, confirmed],
  );

  const selectedShot = getShot(selectedShotId);
  const pendingCount = pendingChars.length;
  const totalDuration = SHOTS.reduce((sum, shot) => sum + shot.duration, 0);

  const changeTab = (tab: AnalyzeTab) => {
    setActiveTab(tab);
    if (tab === 'characters') {
      // Keep the current character when it is visible under the active filter.
      const list = CHARACTER_ORDER.filter((id) =>
        characterFilter === 'all'
          ? true
          : characterFilter === 'review'
            ? !confirmed[id]
            : confirmed[id],
      );
      if (list.length > 0 && !list.includes(charId)) setCharId(list[0]);
    }
  };

  const changeCharacterFilter = (filter: CharacterFilter) => {
    setCharacterFilter(filter);
    if (filter === 'review') {
      const first = CHARACTER_ORDER.find((id) => !confirmed[id]);
      if (first) setCharId(first);
    } else if (filter === 'confirmed') {
      const first = CHARACTER_ORDER.find((id) => confirmed[id]);
      if (first) setCharId(first);
    }
  };

  const goNext = () => {
    if (pendingCount > 0) {
      setGateOpen(true);
    } else {
      setStep(3);
    }
  };

  const reviewPending = () => {
    setActiveTab('characters');
    setCharacterFilter('all');
    if (pendingChars[0]) setCharId(pendingChars[0]);
    setGateOpen(false);
  };

  const renderTabContent = () => {
    if (activeTab === 'characters') {
      return (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-wrap items-end justify-between gap-3 px-5 pb-4 pt-4">
            <div>
              <h2 className="text-[15px] font-semibold text-t1">{tr('Character wall', '角色墙')}</h2>
              <p className="mt-1 max-w-[540px] text-[10.5px] leading-4 text-t3">
                {tr(
                  'The same person, gathered across shots. Confirm the cast before 3D assets are built.',
                  '跨镜头归到同一个人的角色卡。确认之后，才开始构建 3D 资产。',
                )}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-line bg-bg1 p-1">
              {(
                [
                  { id: 'all', label: tr('All', '全部'), count: CHARACTER_ORDER.length },
                  { id: 'review', label: tr('Needs review', '待确认'), count: pendingCount },
                  {
                    id: 'confirmed',
                    label: tr('Confirmed', '已确认'),
                    count: CHARACTER_ORDER.length - pendingCount,
                  },
                ] as Array<{ id: CharacterFilter; label: string; count: number }>
              ).map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => changeCharacterFilter(filter.id)}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[10.5px] transition-colors',
                    characterFilter === filter.id
                      ? 'bg-accentDim text-accent'
                      : 'text-t2 hover:text-t1',
                  )}
                >
                  {filter.label}
                  <span className="font-mono text-[9px] opacity-70">{filter.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
            {visibleChars.length === 0 ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-line bg-bg1/40 text-center">
                <CheckCircle2 size={26} className="text-success/80" />
                <p className="mt-3 text-[12px] text-t1">
                  {characterFilter === 'review'
                    ? tr('Nothing left to review. The cast is ready.', '没有待确认的角色了，可以继续。')
                    : tr('No character cards match this filter.', '没有符合筛选条件的角色卡。')}
                </p>
                <button
                  type="button"
                  onClick={() => changeCharacterFilter('all')}
                  className="mt-2 text-[10.5px] text-accent hover:underline"
                >
                  {tr('Show all characters', '显示全部角色')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                {visibleChars.map((id) => {
                  const def = CHARACTERS[id];
                  const isConfirmed = confirmed[id];
                  const selected = charId === id;
                  const appearances = shotsForCharacter(id).length;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCharId(id)}
                      className={cx(
                        'group overflow-hidden rounded-xl border bg-bg1 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card',
                        selected
                          ? 'border-accent/70 shadow-[0_0_0_1px_rgba(240,179,90,0.18)]'
                          : 'border-line hover:border-[#3A4655]',
                      )}
                      aria-pressed={selected}
                    >
                      <div className="relative h-[176px] overflow-hidden bg-bg2">
                        <Portrait
                          from={def.color2}
                          to={def.color}
                          className="absolute inset-0 h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#121820] via-transparent to-black/10" />
                        <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/45 px-2 py-1 text-[9.5px] text-white/80 backdrop-blur-sm">
                          {appearances} {tr('shots', '个镜头')}
                        </span>
                        <span className="absolute right-3 top-3">
                          {isConfirmed ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-black/45 px-2 py-1 text-[9.5px] text-success backdrop-blur-sm">
                              <Check size={10} />
                              {tr('Confirmed', '已确认')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-black/45 px-2 py-1 text-[9.5px] text-warning backdrop-blur-sm">
                              <AlertTriangle size={10} />
                              {tr('Needs review', '待确认')}
                            </span>
                          )}
                        </span>
                        <div className="absolute inset-x-0 bottom-0 p-3">
                          <div className="text-[16px] font-semibold text-white">
                            {b(def.name)}
                          </div>
                          <div className="mt-0.5 text-[10px] text-white/60">{b(def.role)}</div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2.5 px-3 pb-3 pt-3">
                        <div className="flex items-center gap-2 text-[10px] text-t2">
                          <span className="truncate">
                            {tr('Wardrobe', '服装')} · {b(def.wardrobe)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[9.5px] text-t3">
                            <Box size={11} />
                            {isConfirmed
                              ? tr('3D asset ready', '3D 资产已就绪')
                              : tr('3D asset waits for confirm', '确认后构建 3D 资产')}
                          </span>
                          <span
                            className={cx(
                              'h-1.5 w-1.5 rounded-full',
                              isConfirmed ? 'bg-success' : 'bg-warning',
                            )}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-line bg-bg2/25 px-3 py-2.5 text-[10px] leading-4 text-t3">
              <AlertTriangle size={12} className="mt-0.5 shrink-0 text-t3" />
              <span>
                {tr(
                  'These are module suggestions, not facts. Merge duplicate cards or split a wrong grouping before confirming.',
                  '这些是模块给出的建议，不是事实。确认前可以合并重复卡片，或拆分错误的分组。',
                )}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'shots') {
      return (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
            <div>
              <h2 className="text-[15px] font-semibold text-t1">{tr('Shot review', '镜头审阅')}</h2>
              <p className="mt-1 text-[10.5px] text-t3">
                {tr('Camera language parsed for every cut.', '每一次切镜的镜头语言解析结果。')}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-t3">
                {shotLabel(selectedShot.id)} / {TOTAL_SHOTS}
              </span>
              <button
                type="button"
                aria-label={tr('Previous shot', '上一个镜头')}
                disabled={selectedShot.id <= 1}
                onClick={() => selectShot(selectedShot.id - 1, { keepSelection: true })}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-bg1 text-t2 transition-colors hover:text-t1 disabled:opacity-30"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                aria-label={tr('Next shot', '下一个镜头')}
                disabled={selectedShot.id >= TOTAL_SHOTS}
                onClick={() => selectShot(selectedShot.id + 1, { keepSelection: true })}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-bg1 text-t2 transition-colors hover:text-t1 disabled:opacity-30"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-black">
              <FilmStill quality="after" />
              <div className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] text-white/80 backdrop-blur-sm">
                {tr('Shot', '镜头')} {shotLabel(selectedShot.id)} · {formatRange(selectedShot)}
              </div>
              <div className="absolute right-3 top-3">
                {selectedShot.status === 'review' ? (
                  <Chip tone="warning">{tr('Needs review', '待复核')}</Chip>
                ) : (
                  <Chip tone="success">{tr('Parsed', '已解析')}</Chip>
                )}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                {
                  label: tr('Story beat', '故事内容'),
                  value: b(selectedShot.action),
                },
                { label: tr('Camera', '镜头'), value: b(selectedShot.camera) },
                { label: tr('Lighting', '光影'), value: b(selectedShot.lighting) },
              ].map((field) => (
                <div key={field.label} className="rounded-lg border border-line bg-bg1 p-3">
                  <div className="text-[9.5px] text-t3">{field.label}</div>
                  <div className="mt-1.5 text-[11px] leading-5 text-t1">{field.value}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {SHOTS.map((shot) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => selectShot(shot.id, { keepSelection: true })}
                  className={cx(
                    'flex h-7 min-w-7 items-center justify-center rounded-md border px-1.5 font-mono text-[9.5px] transition-colors',
                    shot.id === selectedShot.id
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-line bg-bg1 text-t3 hover:border-[#3A4655] hover:text-t2',
                  )}
                  title={b(shot.action)}
                >
                  {shotLabel(shot.id)}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'sets') {
      return (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-end justify-between gap-3 px-5 pb-4 pt-4">
            <div>
              <h2 className="text-[15px] font-semibold text-t1">{tr('Set wall', '布景墙')}</h2>
              <p className="mt-1 max-w-[520px] text-[10.5px] leading-4 text-t3">
                {tr(
                  'One physical space is built once, then reused with per-shot states.',
                  '同一个物理空间只构建一次，之后按出场状态复用。',
                )}
              </p>
            </div>
            <span className="font-mono text-[10px] text-t3">
              {SET_ORDER.length} {tr('sets', '个布景')}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
            <div className="grid grid-cols-2 gap-4">
              {SET_ORDER.map((id) => {
                const set = SETS[id];
                const selected = setId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSetId(id)}
                    className={cx(
                      'group overflow-hidden rounded-xl border bg-bg1 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card',
                      selected
                        ? 'border-accent/70 shadow-[0_0_0_1px_rgba(240,179,90,0.18)]'
                        : 'border-line hover:border-[#3A4655]',
                    )}
                  >
                    <div
                      className="relative h-[126px] overflow-hidden"
                      style={{
                        background: `radial-gradient(circle at 84% 24%, ${set.color}88, transparent 46%), linear-gradient(135deg, #141E28, ${set.color}44)`,
                      }}
                    >
                      <span
                        className="absolute -bottom-8 right-2 font-serif text-[142px] font-bold leading-none opacity-20"
                        style={{ color: set.color }}
                      >
                        {id}
                      </span>
                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: set.color }}
                        />
                        <span className="text-[10px] font-medium tracking-wide text-white/80">
                          SET {id}
                        </span>
                      </div>
                      <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/35 px-2 py-1 text-[9.5px] text-white/75 backdrop-blur-sm">
                        ×{SET_COUNTS[id]} {tr('appearances', '次出场')}
                      </span>
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#121820] to-transparent px-3 pb-2 pt-8">
                        <div className="text-[15px] font-semibold text-white">{b(set.name)}</div>
                      </div>
                    </div>
                    <div className="px-3 pb-3 pt-3">
                      <p className="line-clamp-2 text-[10.5px] leading-4 text-t2">
                        {b(set.description)}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="text-[9.5px] text-t3">
                          {tr('Referenced by', '被引用')} {SET_COUNTS[id]} {tr('shots', '个镜头')}
                        </span>
                        {confirmedSets[id] ? (
                          <span className="inline-flex items-center gap-1 text-[9.5px] text-success">
                            <Check size={10} />
                            {tr('Confirmed', '已确认')}
                          </span>
                        ) : (
                          <span className="text-[9.5px] text-warning">{tr('Needs review', '待确认')}</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-line bg-bg2/25 px-3 py-2.5 text-[10px] leading-4 text-t3">
              <Layers size={12} className="mt-0.5 shrink-0" />
              <span>
                {tr(
                  'The analyzer groups shots by space, not by time. A room seen again later is still the same set card.',
                  '分析器按空间而不是时间归类镜头。后面再次出现的房间，仍然引用同一张布景卡。',
                )}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'objects') {
      return (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="px-5 pb-4 pt-4">
            <h2 className="text-[15px] font-semibold text-t1">{tr('Object cards', '物体卡')}</h2>
            <p className="mt-1 text-[10.5px] text-t3">
              {tr(
                'Shallow and replaceable. When unsure, the card becomes a generic placeholder.',
                '轻量、可替换。拿不准时，卡片会退化为通用占位物体。',
              )}
            </p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
            <div className="grid grid-cols-1 gap-3 2xl:grid-cols-2">
              {OBJECT_ORDER.map((id) => {
                const object = OBJECTS[id];
                return (
                  <div
                    key={id}
                    className="rounded-xl border border-line bg-bg1 p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${object.color}24`, color: object.color }}
                      >
                        <Box size={17} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-[12.5px] font-semibold text-t1">
                            {b(object.name)}
                          </h3>
                          <Chip>{b(object.kind)}</Chip>
                        </div>
                        <p className="mt-1.5 text-[10.5px] leading-4 text-t3">
                          {b(object.description)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          showToast(
                            tr(
                              'Object replacement arrives in P1. The slot and anchors are ready.',
                              '替换物体将在 P1 接入，槽位与交互锚点已经预留。',
                            ),
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-line bg-bg2/60 px-2.5 py-1.5 text-[10px] text-t2 transition-colors hover:text-t1"
                      >
                        <RefreshCw size={11} />
                        {tr('Swap asset', '替换资产')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 rounded-lg border border-line bg-bg2/25 px-3 py-2.5 text-[10px] leading-4 text-t3">
              {tr(
                'Story props carry a “story weight” tag; glasses, bags and clothes are treated as character attachments instead.',
                '情节道具带「情节权重」标签；眼镜、包和衣服属于角色附属，而不是普通物体卡。',
              )}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'lighting') {
      const set = SETS[selectedShot.set];
      const palette = ['#F0B35A', '#C98272', '#6F8698', '#2B3744', '#E8D6B6'];
      return (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="px-5 pb-4 pt-4">
            <h2 className="text-[15px] font-semibold text-t1">{tr('Light & color', '光影与色彩')}</h2>
            <p className="mt-1 text-[10.5px] text-t3">
              {tr(
                'Evidence for light direction, quality and palette. Displayed for the selected shot.',
                '光向、光质与色彩的证据，按当前选中的镜头展示。',
              )}
            </p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <div className="rounded-xl border border-line bg-bg1 p-4">
                <div className="flex items-center gap-2">
                  <SunMedium size={15} className="text-accent" />
                  <h3 className="text-[12px] font-semibold text-t1">
                    {tr('Lighting read', '光影读取')}
                  </h3>
                </div>
                <p className="mt-3 text-[12px] leading-5 text-t1">{b(selectedShot.lighting)}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-[10px]">
                  {[
                    { label: tr('Key direction', '主光方向'), value: tr('upper left', '左上方') },
                    { label: tr('Quality', '光质'), value: tr('soft tungsten', '柔和钨丝光') },
                    { label: tr('Fill', '补光'), value: tr('ambient bounce', '环境漫反射') },
                    { label: tr('Time of day', '时段'), value: tr('evening', '傍晚') },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg border border-line/70 bg-bg2/35 p-2.5">
                      <div className="text-[9px] text-t3">{item.label}</div>
                      <div className="mt-1 text-[10.5px] text-t1">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-line bg-bg1 p-4">
                <div className="flex items-center gap-2">
                  <Film size={15} className="text-accent" />
                  <h3 className="text-[12px] font-semibold text-t1">
                    {tr('Color script', '色彩脚本')}
                  </h3>
                </div>
                <div className="mt-3 rounded-lg border border-line/70 bg-bg2/35 p-3">
                  <div className="flex items-center gap-2 text-[10.5px] text-t2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: set.color }}
                    />
                    {set.id} · {b(set.name)}
                  </div>
                  <div className="mt-3 flex h-12 overflow-hidden rounded-md">
                    {palette.map((color) => (
                      <div key={color} className="flex-1" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-[10px] leading-4 text-t3">
                  {tr(
                    'Initial colors are set here. Step 4’s look templates change the tonal direction, not these base colors.',
                    '物体的初始颜色在第二步确定。第四步的风格模板改变的是影调方向，而不是这些基础颜色。',
                  )}
                </p>
                <div className="mt-4 rounded-lg border border-line/70 bg-bg2/35 p-3 text-[10px] leading-4 text-t3">
                  {tr(
                    'Black-and-white films: the color palette is an inferred, editable palette — never a recovered fact.',
                    '黑白片：色板是推断出来、可编辑的，并不是被找回的事实。',
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'story') {
      return (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="px-5 pb-3 pt-4">
            <h2 className="text-[15px] font-semibold text-t1">{tr('Story beats', '故事理解')}</h2>
            <p className="mt-1 text-[10.5px] text-t3">
              {tr(
                'Who does what, in order. Click a beat to inspect the shot.',
                '谁在什么时候做了什么。点击任意一条可查看对应镜头。',
              )}
            </p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
            <div className="overflow-hidden rounded-xl border border-line bg-bg1">
              {SHOTS.map((shot) => {
                const set = SETS[shot.set];
                const selected = shot.id === selectedShotId;
                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => selectShot(shot.id, { keepSelection: true })}
                    className={cx(
                      'flex w-full items-center gap-3 border-b border-line/70 px-3 py-2.5 text-left transition-colors last:border-b-0',
                      selected ? 'bg-accent/[0.07]' : 'hover:bg-bg2/45',
                    )}
                  >
                    <span className="w-7 shrink-0 font-mono text-[10px] text-t3">
                      {shotLabel(shot.id)}
                    </span>
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: set.color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[11.5px] text-t1">
                      {b(shot.action)}
                    </span>
                    <span className="shrink-0 text-[9.5px] text-t3">{b(set.name)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // audio analysis tab
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="px-5 pb-4 pt-4">
          <h2 className="text-[15px] font-semibold text-t1">{tr('Audio analysis', '音频分析')}</h2>
          <p className="mt-1 text-[10.5px] text-t3">
            {tr(
              'Transcript and speaker mapping. Restoration itself runs in the parallel audio track.',
              '转写与说话人对应。修复本身在并行的音频支线里完成。',
            )}
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
          <div className="rounded-xl border border-line bg-bg1 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AudioLines size={15} className="text-accent" />
                <span className="text-[12px] font-semibold text-t1">
                  {tr('Transcript · sample window', '转写 · 示例片段')}
                </span>
              </div>
              <Chip tone="success">{tr('3 speakers mapped', '3 位说话人已对应')}</Chip>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {[
                {
                  time: '00:02',
                  speaker: tr('Mother', '母亲'),
                  line: tr('Light the lamp, it is getting dark.', '把灯点上吧，天快黑了。'),
                  color: CHARACTERS.mother.color,
                },
                {
                  time: '00:06',
                  speaker: tr('Father', '父亲'),
                  line: tr('Wait — one more letter first.', '等一下——先把这封信看完。'),
                  color: CHARACTERS.father.color,
                },
                {
                  time: '00:11',
                  speaker: tr('Little Girl', '小女孩'),
                  line: tr('Is that the clock ticking?', '是座钟在响吗？'),
                  color: CHARACTERS.girl.color,
                },
              ].map((row) => (
                <div key={row.time} className="flex items-start gap-3">
                  <span className="w-10 shrink-0 pt-0.5 font-mono text-[10px] text-t3">
                    {row.time}
                  </span>
                  <span
                    className="mt-1 h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: row.color }}
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] text-t2">{row.speaker}</div>
                    <div className="mt-1 text-[12px] text-t1">{row.line}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex h-16 items-center gap-0.5 overflow-hidden rounded-lg border border-line bg-[#0E141B] px-3">
              {Array.from({ length: 72 }, (_, index) => (
                <span
                  key={index}
                  className="min-w-[2px] flex-1 rounded-full bg-accent/35"
                  style={{
                    height: `${18 + Math.abs(Math.sin(index * 0.62) * Math.cos(index * 0.19)) * 70}%`,
                  }}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] text-t3">
              <span>{tr('Original mono track · 25 fps timeline', '原始单声道音轨 · 25 fps 时间线')}</span>
              <span className="inline-flex items-center gap-1 text-accent">
                <RefreshCw size={10} className="animate-spin" />
                {tr('Restoration 38% · running in background', '修复中 38% · 后台运行')}
              </span>
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-line bg-bg2/25 px-3 py-2.5 text-[10px] leading-4 text-t3">
            {tr(
              'Audio is restored, never regenerated. The repaired track becomes the master clock for assembly.',
              '音频只修复、不重新生成。修复后的音轨会成为最终成片的主时钟。',
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1">
        {/* left: analyzer tabs */}
        <aside className="flex w-[228px] shrink-0 flex-col border-r border-line bg-bg1">
          <div className="border-b border-line px-4 pb-4 pt-4">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-t3">
              <span className="rounded bg-bg2 px-1.5 py-0.5 font-mono text-[10px] text-accent">02</span>
              {tr('Analyze', '解析')}
            </div>
            <h2 className="mt-2 text-[16px] font-semibold text-t1">
              {tr('Review the parse', '审阅解析结果')}
            </h2>
            <p className="mt-1 text-[10px] leading-4 text-t3">
              {tr(
                'Every result is a suggestion with confidence. You decide what is true.',
                '每一项都是带置信度的建议，由你来确认是否为真。',
              )}
            </p>
          </div>
          <nav className="flex flex-col gap-1 p-2.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              const count =
                tab.id === 'characters'
                  ? CHARACTER_ORDER.length
                  : tab.id === 'shots' || tab.id === 'lighting' || tab.id === 'story'
                    ? TOTAL_SHOTS
                    : tab.id === 'sets'
                      ? SET_ORDER.length
                      : tab.id === 'objects'
                        ? OBJECT_ORDER.length
                        : null;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => changeTab(tab.id)}
                  className={cx(
                    'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11.5px] transition-colors',
                    active
                      ? 'bg-accentDim text-accent font-semibold'
                      : 'text-t2 hover:bg-bg2 hover:text-t1',
                  )}
                >
                  <Icon size={14} />
                  <span className="flex-1">{tr(tab.en, tab.zh)}</span>
                  {tab.id === 'characters' && pendingCount > 0 ? (
                    <span className="rounded-full bg-warning/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-warning">
                      {pendingCount}
                    </span>
                  ) : count !== null ? (
                    <span className="font-mono text-[9px] text-t3">{count}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto p-4">
            <div className="rounded-lg border border-line bg-bg2/30 p-3 text-[10px] leading-4 text-t3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-t2">
                <AlertTriangle size={11} className="text-warning" />
                {tr('Hard gate', '硬关卡')}
              </div>
              <p className="mt-1.5">
                {tr(
                  'Confirm character cards to unlock the Stage. Everything else can stay low-confidence.',
                  '确认角色卡后才可进入场景；其他低置信度项不强制拦截。',
                )}
              </p>
              <button
                type="button"
                onClick={() => changeTab('characters')}
                className="mt-2 inline-flex items-center gap-1 text-[10px] text-accent hover:underline"
              >
                {tr('Go to character wall', '前往角色墙')}
                <ArrowRight size={11} />
              </button>
            </div>
          </div>
        </aside>

        {/* center */}
        <section className="flex min-w-0 flex-1 flex-col bg-bg0">
          <div className="flex items-center gap-2 px-5 pt-3 text-[10px] text-t3">
            <span>{tr('Step 2', '第二步')}</span>
            <span className="text-t3/50">/</span>
            <span className="text-t2">{tr(TAB_TITLES[activeTab].en, TAB_TITLES[activeTab].zh)}</span>
            <span className="ml-2 hidden text-t3/80 2xl:inline">
              {tr(TAB_DESCRIPTIONS[activeTab].en, TAB_DESCRIPTIONS[activeTab].zh)}
            </span>
          </div>
          {renderTabContent()}
        </section>

        {/* right: inspector */}
        <aside className="flex w-[338px] shrink-0 flex-col border-l border-line bg-bg1">
          {activeTab === 'characters' && visibleChars.length > 0 ? (
            <CharacterInspector
              charId={visibleChars.includes(charId) ? charId : visibleChars[0]}
              onReviewAnother={() => {
                const next = visibleChars.find((id) => id !== charId && !confirmed[id]);
                if (next) setCharId(next);
              }}
            />
          ) : activeTab === 'sets' ? (
            <SetInspector
              setId={setId}
              confirmed={confirmedSets[setId]}
              onConfirm={() => {
                setConfirmedSets((prev) => ({ ...prev, [setId]: true }));
                showToast(tr('Set grouping confirmed.', '布景分组已确认。'));
              }}
            />
          ) : (
            <ShotInspector shotId={selectedShotId} />
          )}
        </aside>
      </div>

      <footer className="flex h-[56px] shrink-0 items-center justify-between gap-4 border-t border-line bg-bg1 px-4">
        <div className="flex min-w-0 items-center gap-2 text-[10.5px]">
          {pendingCount > 0 ? (
            <>
              <AlertTriangle size={12} className="shrink-0 text-warning" />
              <span className="truncate text-warning">
                {tr(
                  `${pendingCount} character card still needs confirmation before the Stage.`,
                  `还有 ${pendingCount} 张角色卡待确认，确认后才能进入场景。`,
                )}
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 size={12} className="shrink-0 text-success" />
              <span className="truncate text-t3">
                {tr(
                  'Character cards confirmed. 3D assets can now be used in the Stage.',
                  '角色卡已确认，3D 资产可以在场景中使用。',
                )}
              </span>
            </>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
            <ArrowLeft size={13} />
            {tr('Back', '上一步')}
          </Button>
          <Button variant="primary" size="sm" onClick={goNext}>
            {tr('Next: Stage', '下一步：场景')}
            <ArrowRight size={13} />
          </Button>
        </div>
      </footer>

      {gateOpen ? (
        <Modal
          title={tr('Confirm the cast before the Stage', '进入场景前，请先确认角色卡')}
          subtitle={tr(
            'The character card is the foundation of the whole film. Confirm who is who first.',
            '角色卡是全片的地基。请先确认谁是谁，再进入 3D 场景。',
          )}
          onClose={() => setGateOpen(false)}
          width="max-w-[500px]"
          footer={
            <div className="flex items-center justify-between gap-3">
              <Button variant="ghost" size="sm" onClick={() => setGateOpen(false)}>
                {tr('Not now', '先不了')}
              </Button>
              <Button variant="primary" size="sm" onClick={reviewPending}>
                {tr('Review pending cards', '去确认待确认角色')}
                <ArrowRight size={13} />
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-2">
            {pendingChars.map((id) => {
              const def = CHARACTERS[id];
              return (
                <div
                  key={id}
                  className="flex items-center gap-3 rounded-lg border border-line bg-bg2/45 px-3 py-2.5"
                >
                  <Portrait
                    from={def.color2}
                    to={def.color}
                    className="h-9 w-9 shrink-0 rounded-full"
                    subtle
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-medium text-t1">{b(def.name)}</div>
                    <div className="mt-0.5 text-[10px] text-t3">
                      {tr(
                        'Low-confidence match · reference frames need a human check',
                        '匹配置信度偏低 · 参考帧需要人工核对',
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      confirmCharacter(id);
                      showToast(
                        tr(
                          `Character card confirmed: ${def.name.en}.`,
                          `已确认角色卡：${def.name.zh}。`,
                        ),
                      );
                    }}
                    className="shrink-0 rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1.5 text-[10px] font-medium text-accent hover:bg-accent/20"
                  >
                    {tr('Confirm', '确认')}
                  </button>
                </div>
              );
            })}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
