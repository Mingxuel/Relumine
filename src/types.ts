export type Lang = 'en' | 'zh';

export interface Bi {
  en: string;
  zh: string;
}

export type Step = 1 | 2 | 3 | 4 | 5;

export type CharId = 'mother' | 'father' | 'girl';
export type SetId = 'A' | 'B' | 'C' | 'D';
export type ObjectId = 'clock' | 'teacup' | 'blouse';
export type SchemeId = 'amber-archive' | 'ink-silver' | 'pastel-88' | 'dusk-16';

export type Selection =
  | { kind: 'character'; id: CharId }
  | { kind: 'set'; id: SetId }
  | { kind: 'object'; id: ObjectId }
  | { kind: 'shot' };

export interface CharacterDef {
  id: CharId;
  name: Bi;
  role: Bi;
  color: string;
  color2: string;
  heightCm: number;
  wardrobe: Bi;
  hair: Bi;
  build: Bi;
  note: Bi;
}

export interface SetDef {
  id: SetId;
  name: Bi;
  color: string;
  description: Bi;
}

export interface ObjectDef {
  id: ObjectId;
  name: Bi;
  kind: Bi;
  description: Bi;
  color: string;
}

export interface ShotDef {
  id: number;
  set: SetId;
  start: number;
  end: number;
  duration: number;
  action: Bi;
  cast: CharId[];
  status: 'ready' | 'review';
  camera: Bi;
  lighting: Bi;
  promptNote: Bi;
}

export interface SchemeDef {
  id: SchemeId;
  name: Bi;
  author: string;
  rating: number;
  tags: Bi[];
  capability: Bi;
  description: Bi;
  coverFrom: string;
  coverTo: string;
  accent: string;
  stylePrompt: string;
  negativePrompt: string;
  params: Bi[];
}

export interface ModelDef {
  id: string;
  name: string;
  version: string;
  capabilities: Bi[];
  maxSeconds: number;
}

export interface ImportedVideo {
  name: string;
  size: number;
  mime: string;
  duration: number;
  width: number;
  height: number;
  fps?: number;
  posterTime?: number;
  /** JPEG data URL of a sampled frame, kept in memory for the P0 preview. */
  poster: string;
}

export interface ToastMessage {
  id: number;
  text: string;
}
