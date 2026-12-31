import { create } from 'zustand';
import {
  CHARACTER_ORDER,
  CHARACTERS,
  DEFAULT_SCHEME_ID,
  SHOTS,
  TOTAL_DURATION,
  getShot,
  shotAtTime,
} from './data/mock';
import type {
  CharId,
  ImportedVideo,
  Lang,
  SchemeId,
  Selection,
  ShotDef,
  Step,
  ToastMessage,
} from './types';

const initialLang = (): Lang => {
  if (typeof window === 'undefined') return 'en';
  const query = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
  if (query?.startsWith('zh')) return 'zh';
  if (query?.startsWith('en')) return 'en';
  const saved = window.localStorage.getItem('relumine.lang');
  if (saved === 'zh' || saved === 'en') return saved;
  return window.navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
};

const defaultConfirmed: Record<CharId, boolean> = {
  mother: true,
  father: true,
  girl: false,
};

const defaultGlobalHeights: Record<CharId, number> = {
  mother: CHARACTERS.mother.heightCm,
  father: CHARACTERS.father.heightCm,
  girl: CHARACTERS.girl.heightCm,
};

function selectionForShot(shot: ShotDef, current?: Selection): Selection {
  if (current?.kind === 'character' && shot.cast.includes(current.id)) return current;
  if (shot.cast.length > 0) return { kind: 'character', id: shot.cast[0] };
  return { kind: 'shot' };
}

interface AppState {
  lang: Lang;
  page: 'home' | 'workspace';
  step: Step;
  projectName: string;
  model: string;
  importedVideo: ImportedVideo | null;

  newProjectOpen: boolean;
  taskOpen: boolean;
  gateOpen: boolean;
  exportOpen: boolean;
  toast: ToastMessage | null;

  selectedShotId: number;
  playhead: number;
  playing: boolean;
  stageView: 'overview' | 'stage';
  stageCamera: 'director' | 'camera';
  showOriginal: boolean;
  selection: Selection;

  confirmed: Record<CharId, boolean>;
  globalHeights: Record<CharId, number>;
  localHeights: Partial<Record<CharId, number>>;

  activeSchemeId: SchemeId;
  defaultSchemeId: SchemeId;
  schemeByShot: Partial<Record<number, SchemeId>>;
  promptOverrides: Partial<Record<number, string>>;

  selectedDeliverTaskId: number;

  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  openNewProject: () => void;
  closeNewProject: () => void;
  createProject: (input: { name?: string; model: string; video?: ImportedVideo | null }) => void;
  openSample: () => void;
  goHome: () => void;
  setStep: (step: Step) => void;
  setTaskOpen: (open: boolean) => void;
  setGateOpen: (open: boolean) => void;
  openExport: () => void;
  closeExport: () => void;
  showToast: (text: string) => void;
  clearToast: (id?: number) => void;

  selectShot: (id: number, options?: { openStage?: boolean; keepSelection?: boolean }) => void;
  setStageView: (view: 'overview' | 'stage') => void;
  setStageCamera: (camera: 'director' | 'camera') => void;
  setShowOriginal: (value: boolean) => void;
  select: (selection: Selection) => void;

  confirmCharacter: (id: CharId) => void;
  confirmAllCharacters: () => void;
  setLocalHeight: (id: CharId, height: number) => void;
  setGlobalHeight: (id: CharId, height: number) => void;
  resetLocalHeight: (id: CharId) => void;
  syncToGlobal: (id: CharId) => void;

  selectScheme: (id: SchemeId) => void;
  applySchemeToCurrent: () => void;
  applySchemeToAll: () => void;
  setPromptOverride: (shotId: number, text: string) => void;
  resetPromptOverride: (shotId: number) => void;

  selectDeliverTask: (id: number) => void;

  togglePlay: () => void;
  setPlaying: (playing: boolean) => void;
  setPlayhead: (time: number) => void;
  tickPlayback: (delta: number) => void;
  clearToastState: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  lang: initialLang(),
  page: 'home',
  step: 1,
  projectName: "Zhang's Wedding",
  model: 'Kling 3.0',
  importedVideo: null,

  newProjectOpen: false,
  taskOpen: false,
  gateOpen: false,
  exportOpen: false,
  toast: null,

  selectedShotId: 3,
  playhead: SHOTS[2].start + 0.5,
  playing: false,
  stageView: 'stage',
  stageCamera: 'director',
  showOriginal: true,
  selection: { kind: 'character', id: 'mother' },

  confirmed: { ...defaultConfirmed },
  globalHeights: { ...defaultGlobalHeights },
  localHeights: {},

  activeSchemeId: DEFAULT_SCHEME_ID,
  defaultSchemeId: DEFAULT_SCHEME_ID,
  schemeByShot: {},
  promptOverrides: {},

  selectedDeliverTaskId: 3,

  setLang: (lang) => {
    if (typeof window !== 'undefined') window.localStorage.setItem('relumine.lang', lang);
    set({ lang });
  },
  toggleLang: () => {
    const next: Lang = get().lang === 'zh' ? 'en' : 'zh';
    if (typeof window !== 'undefined') window.localStorage.setItem('relumine.lang', next);
    set({ lang: next });
  },
  openNewProject: () => set({ newProjectOpen: true }),
  closeNewProject: () => set({ newProjectOpen: false }),
  createProject: ({ name, model, video }) => {
    set({
      page: 'workspace',
      step: 1,
      projectName: name?.trim() || 'Untitled project',
      model,
      importedVideo: video ?? null,
      newProjectOpen: false,
      selectedShotId: 1,
      playhead: 0,
      playing: false,
      stageView: 'stage',
      stageCamera: 'director',
      selection: { kind: 'character', id: 'mother' },
      confirmed: { ...defaultConfirmed },
      localHeights: {},
      globalHeights: { ...defaultGlobalHeights },
      activeSchemeId: DEFAULT_SCHEME_ID,
      defaultSchemeId: DEFAULT_SCHEME_ID,
      schemeByShot: {},
      promptOverrides: {},
      selectedDeliverTaskId: 1,
    });
    const hasRealVideo = Boolean(video);
    get().showToast(
      get().lang === 'zh'
        ? hasRealVideo
          ? '项目已创建：真实视频已载入预览；P0 尚未接入清洗与解析模块。'
          : '项目已创建，开始清洗默认素材'
        : hasRealVideo
          ? 'Project created. Your video is loaded for preview; cleaning and analysis modules are not connected in P0.'
          : 'Project created. Default cleaning started.',
    );
  },
  openSample: () => {
    set({
      page: 'workspace',
      step: 3,
      projectName: "Zhang's Wedding",
      model: 'Kling 3.0',
      importedVideo: null,
      newProjectOpen: false,
      selectedShotId: 3,
      playhead: SHOTS[2].start + 0.5,
      playing: false,
      stageView: 'stage',
      stageCamera: 'director',
      selection: { kind: 'character', id: 'mother' },
      confirmed: { ...defaultConfirmed },
      localHeights: {},
      globalHeights: { ...defaultGlobalHeights },
      activeSchemeId: DEFAULT_SCHEME_ID,
      defaultSchemeId: DEFAULT_SCHEME_ID,
      schemeByShot: {},
      promptOverrides: {},
      selectedDeliverTaskId: 3,
    });
  },
  goHome: () => set({ page: 'home', playing: false, newProjectOpen: false, taskOpen: false }),
  setStep: (step) => set({ step, taskOpen: false }),
  setTaskOpen: (open) => set({ taskOpen: open }),
  setGateOpen: (open) => set({ gateOpen: open }),
  openExport: () => set({ exportOpen: true }),
  closeExport: () => set({ exportOpen: false }),
  showToast: (text) => set({ toast: { id: Date.now(), text } }),
  clearToast: (id) => {
    const toast = get().toast;
    if (toast && (id === undefined || toast.id === id)) set({ toast: null });
  },
  clearToastState: () => set({ toast: null }),

  selectShot: (id, options) => {
    const shot = getShot(id);
    const current = get();
    set({
      selectedShotId: shot.id,
      playhead: shot.start + 0.15,
      stageView: options?.openStage ? 'stage' : current.stageView,
      selection: options?.keepSelection
        ? current.selection
        : selectionForShot(shot, current.selection),
    });
  },
  setStageView: (view) => set({ stageView: view }),
  setStageCamera: (camera) => set({ stageCamera: camera }),
  setShowOriginal: (value) => set({ showOriginal: value }),
  select: (selection) => set({ selection }),

  confirmCharacter: (id) => {
    set((state) => ({
      confirmed: { ...state.confirmed, [id]: true },
    }));
  },
  confirmAllCharacters: () => {
    const confirmed = CHARACTER_ORDER.reduce<Record<CharId, boolean>>(
      (acc, id) => {
        acc[id] = true;
        return acc;
      },
      { mother: true, father: true, girl: true },
    );
    set({ confirmed });
  },
  setLocalHeight: (id, height) => {
    const state = get();
    const next = { ...state.localHeights };
    if (height === state.globalHeights[id]) {
      delete next[id];
    } else {
      next[id] = height;
    }
    set({ localHeights: next });
  },
  setGlobalHeight: (id, height) => {
    const state = get();
    const nextLocal = { ...state.localHeights };
    delete nextLocal[id];
    set({
      globalHeights: { ...state.globalHeights, [id]: height },
      localHeights: nextLocal,
    });
  },
  resetLocalHeight: (id) => {
    const next = { ...get().localHeights };
    delete next[id];
    set({ localHeights: next });
  },
  syncToGlobal: (id) => {
    const state = get();
    const height = state.localHeights[id] ?? state.globalHeights[id];
    const nextLocal = { ...state.localHeights };
    delete nextLocal[id];
    set({
      globalHeights: { ...state.globalHeights, [id]: height },
      localHeights: nextLocal,
    });
  },

  selectScheme: (id) => set({ activeSchemeId: id }),
  applySchemeToCurrent: () => {
    const state = get();
    const promptOverrides = { ...state.promptOverrides };
    delete promptOverrides[state.selectedShotId];
    set({
      schemeByShot: { ...state.schemeByShot, [state.selectedShotId]: state.activeSchemeId },
      promptOverrides,
    });
  },
  applySchemeToAll: () => {
    const state = get();
    set({
      defaultSchemeId: state.activeSchemeId,
      schemeByShot: {},
      promptOverrides: {},
    });
  },
  setPromptOverride: (shotId, text) => {
    set((state) => ({
      promptOverrides: { ...state.promptOverrides, [shotId]: text },
    }));
  },
  resetPromptOverride: (shotId) => {
    const next = { ...get().promptOverrides };
    delete next[shotId];
    set({ promptOverrides: next });
  },
  selectDeliverTask: (id) => set({ selectedDeliverTaskId: id }),

  togglePlay: () => set((state) => ({ playing: !state.playing })),
  setPlaying: (playing) => set({ playing }),
  setPlayhead: (time) => {
    const state = get();
    const clamped = Math.max(0, Math.min(TOTAL_DURATION - 0.01, time));
    const shot = shotAtTime(clamped);
    set({
      playhead: clamped,
      selectedShotId: shot.id,
      selection:
        state.selection.kind === 'character' && shot.cast.includes(state.selection.id)
          ? state.selection
          : selectionForShot(shot, state.selection),
    });
  },
  tickPlayback: (delta) => {
    const state = get();
    if (!state.playing) return;
    const playhead = state.playhead + delta;
    const time = playhead >= TOTAL_DURATION ? 0 : playhead;
    const shot = shotAtTime(time);
    const selection =
      state.selection.kind === 'character' && shot.cast.includes(state.selection.id)
        ? state.selection
        : selectionForShot(shot, state.selection);
    set({
      playhead: time,
      selectedShotId: shot.id,
      selection,
    });
  },
}));
