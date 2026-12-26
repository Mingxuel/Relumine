import type {
  Bi,
  CharId,
  CharacterDef,
  ModelDef,
  ObjectDef,
  ObjectId,
  SchemeDef,
  SchemeId,
  SetDef,
  SetId,
  ShotDef,
} from '../types';

export const MODELS: ModelDef[] = [
  {
    id: 'kling-3',
    name: 'Kling 3.0',
    version: '3.0',
    capabilities: [
      { en: 'Reference images', zh: '参考图' },
      { en: 'First / last frame', zh: '首尾帧' },
      { en: 'Camera control', zh: '镜头控制' },
    ],
    maxSeconds: 10,
  },
  {
    id: 'seedance-2-6',
    name: 'Seedance 2.6',
    version: '2.6',
    capabilities: [
      { en: 'Reference images', zh: '参考图' },
      { en: 'First / last frame', zh: '首尾帧' },
      { en: '30 s single take', zh: '30 秒单镜' },
    ],
    maxSeconds: 15,
  },
  {
    id: 'veo-3-1',
    name: 'Veo 3.1',
    version: '3.1',
    capabilities: [
      { en: 'Reference images', zh: '参考图' },
      { en: 'Camera control', zh: '镜头控制' },
    ],
    maxSeconds: 8,
  },
];

export const SETS: Record<SetId, SetDef> = {
  A: {
    id: 'A',
    name: { en: 'Living Room', zh: '客厅' },
    color: '#D9A441',
    description: {
      en: 'The family living room: a round table, a paper window and the old mantel clock.',
      zh: '家里的客厅：圆桌、纸窗，还有一座旧座钟。',
    },
  },
  B: {
    id: 'B',
    name: { en: 'Street', zh: '街道' },
    color: '#4A9C95',
    description: {
      en: 'A narrow lane outside the house, with shop signs and neighbours passing by.',
      zh: '屋外的小巷，挂着招牌，时有邻里经过。',
    },
  },
  C: {
    id: 'C',
    name: { en: 'Newlywed Room', zh: '婚房' },
    color: '#8A76C9',
    description: {
      en: 'The newly decorated room: red quilt, paper window, flower petals on the bed.',
      zh: '新布置的房间：红被、纸窗，床沿落着花瓣。',
    },
  },
  D: {
    id: 'D',
    name: { en: 'Hall', zh: '礼堂' },
    color: '#5E8BCB',
    description: {
      en: 'The modest village hall where the ceremony and the toast take place.',
      zh: '简朴的村里礼堂，仪式与举杯都在这里。',
    },
  },
};

export const SET_ORDER: SetId[] = ['A', 'B', 'C', 'D'];

export const CHARACTERS: Record<CharId, CharacterDef> = {
  mother: {
    id: 'mother',
    name: { en: 'Mother', zh: '母亲' },
    role: { en: 'Lead · the bride', zh: '主角 · 新娘' },
    color: '#D9A441',
    color2: '#8E5D2B',
    heightCm: 168,
    wardrobe: { en: 'Floral blouse', zh: '碎花衬衫' },
    hair: { en: 'Low bun', zh: '盘发' },
    build: { en: 'Slender, upright', zh: '清瘦挺拔' },
    note: {
      en: 'The most frequent character. Identity is kept locked so every shot keeps the same face.',
      zh: '出现最多的角色。身份层默认锁定，保证每个镜头都是同一张脸。',
    },
  },
  father: {
    id: 'father',
    name: { en: 'Father', zh: '父亲' },
    role: { en: 'Supporting · the groom', zh: '配角 · 新郎' },
    color: '#7E95AC',
    color2: '#405267',
    heightCm: 176,
    wardrobe: { en: 'Charcoal jacket', zh: '炭灰外套' },
    hair: { en: 'Short side part', zh: '短发偏分' },
    build: { en: 'Broad shoulders', zh: '肩宽体阔' },
    note: {
      en: 'Appears in most family scenes. Wardrobe changes are tracked per shot.',
      zh: '出现在大多数家庭场景中，服装按镜头分别记录。',
    },
  },
  girl: {
    id: 'girl',
    name: { en: 'Little Girl', zh: '小女孩' },
    role: { en: 'Supporting · the flower girl', zh: '配角 · 花童' },
    color: '#B58C99',
    color2: '#73545E',
    heightCm: 128,
    wardrobe: { en: 'Cotton dress', zh: '棉布裙' },
    hair: { en: 'Two braids', zh: '两条小辫' },
    build: { en: 'Small, lively', zh: '个子小小，活泼' },
    note: {
      en: 'The character analyzer was less certain about her. Review the reference frames and confirm.',
      zh: '角色分析模块对她的把握较低，请核对参考帧后确认。',
    },
  },
};

export const CHARACTER_ORDER: CharId[] = ['mother', 'father', 'girl'];

export const OBJECTS: Record<ObjectId, ObjectDef> = {
  clock: {
    id: 'clock',
    name: { en: 'Old mantel clock', zh: '旧座钟' },
    kind: { en: 'Story prop', zh: '情节道具' },
    description: {
      en: 'Recognized as a mantel clock. Confidence is moderate; can be swapped for a placeholder.',
      zh: '识别为座钟，置信度一般，可替换成占位物体。',
    },
    color: '#B6A186',
  },
  teacup: {
    id: 'teacup',
    name: { en: 'Porcelain teacup', zh: '瓷茶杯' },
    kind: { en: 'Object · placeholder', zh: '物体 · 占位' },
    description: {
      en: 'The analyzer is unsure whether it is a cup or a small bowl; confirm or replace it.',
      zh: '分析模块不确定是茶杯还是小碗，可确认或直接替换。',
    },
    color: '#9AAFC4',
  },
  blouse: {
    id: 'blouse',
    name: { en: 'Floral blouse', zh: '碎花衬衫' },
    kind: { en: 'Character accessory', zh: '角色附属' },
    description: {
      en: 'Tied to Mother. Changes here update her wardrobe in this shot.',
      zh: '属于「母亲」的服装，改动会更新她在这个镜头里的服装。',
    },
    color: '#C58CA4',
  },
};

export const OBJECT_ORDER: ObjectId[] = ['clock', 'teacup', 'blouse'];

interface RawShot {
  set: SetId;
  duration: number;
  action: Bi;
  cast: CharId[];
}

const CAMERA_BY_SET: Record<SetId, Bi> = {
  A: { en: 'Medium shot · 35 mm · slow push-in', zh: '中景 · 35mm · 缓慢推近' },
  B: { en: 'Wide tracking shot · 28 mm · handheld', zh: '广角跟拍 · 28mm · 手持' },
  C: { en: 'Close-up · 50 mm · static', zh: '特写 · 50mm · 固定机位' },
  D: { en: 'Wide establishing shot · 24 mm · slow crane', zh: '大全景 · 24mm · 缓慢升降' },
};

const LIGHTING_BY_SET: Record<SetId, Bi> = {
  A: { en: 'Warm tungsten key from upper left, soft fill', zh: '左上方暖钨丝主光，柔和补光' },
  B: { en: 'Overcast daylight, gentle rim from the shop signs', zh: '阴天自然光，招牌方向柔和轮廓光' },
  C: { en: 'Paper window daylight, warm practical lamp', zh: '纸窗日光，暖色台灯作实际光源' },
  D: { en: 'Overhead practicals, amber bounce from the hall', zh: '顶部灯光，礼堂暖色反射光' },
};

const PROMPT_NOTE_BY_SET: Record<SetId, Bi> = {
  A: { en: 'Keep the round table and old clock in frame.', zh: '保留圆桌和旧座钟在画面内。' },
  B: { en: 'Keep the narrow lane and shop signs.', zh: '保留窄巷与招牌。' },
  C: { en: 'Keep the red quilt and paper-window light.', zh: '保留红被与纸窗光线。' },
  D: { en: 'Keep the modest hall and warm overhead light.', zh: '保留简朴礼堂与顶部暖光。' },
};

const RAW_SHOTS: RawShot[] = [
  { set: 'A', duration: 7, action: { en: 'Mother sets the table', zh: '母亲摆好餐具' }, cast: ['mother', 'father'] },
  { set: 'B', duration: 5, action: { en: 'The couple walks down the lane', zh: '新人沿着小巷走来' }, cast: ['mother', 'father'] },
  { set: 'A', duration: 6, action: { en: 'Father reads the letter', zh: '父亲展开来信' }, cast: ['mother', 'father', 'girl'] },
  { set: 'C', duration: 4, action: { en: 'Flower petals on the bed', zh: '花瓣落在床沿' }, cast: ['mother', 'girl'] },
  { set: 'B', duration: 5, action: { en: 'Passers-by greet the bride', zh: '路人向新娘道喜' }, cast: ['mother', 'father'] },
  { set: 'A', duration: 4, action: { en: 'The family gathers around the table', zh: '一家人围坐桌边' }, cast: ['mother', 'father', 'girl'] },
  { set: 'D', duration: 8, action: { en: 'Guests gather in the hall', zh: '宾客聚在礼堂' }, cast: ['mother', 'father', 'girl'] },
  { set: 'B', duration: 4, action: { en: 'A bell rings across the street', zh: '街尾传来钟声' }, cast: ['mother', 'father'] },
  { set: 'A', duration: 6, action: { en: 'Mother wipes a teacup', zh: '母亲擦拭茶杯' }, cast: ['mother'] },
  { set: 'C', duration: 5, action: { en: 'Mother arranges the red quilt', zh: '母亲铺好红被' }, cast: ['mother'] },
  { set: 'A', duration: 5, action: { en: 'Father lights the lamp', zh: '父亲点亮台灯' }, cast: ['father'] },
  { set: 'D', duration: 4, action: { en: 'The ceremony begins', zh: '仪式开始' }, cast: ['mother', 'father'] },
  { set: 'B', duration: 6, action: { en: 'Father pauses at the corner', zh: '父亲在巷口驻足' }, cast: ['father'] },
  { set: 'A', duration: 4, action: { en: 'Mother pins a flower to her blouse', zh: '母亲把花别在衣襟上' }, cast: ['mother'] },
  { set: 'C', duration: 3, action: { en: 'Golden light through the paper window', zh: '暖光穿过纸窗' }, cast: ['mother', 'girl'] },
  { set: 'B', duration: 6, action: { en: 'The girl runs ahead', zh: '小女孩跑在前面' }, cast: ['girl'] },
  { set: 'A', duration: 5, action: { en: 'The family waits in silence', zh: '一家人静静等待' }, cast: ['mother', 'father', 'girl'] },
  { set: 'D', duration: 4, action: { en: 'The couple bows to the elders', zh: '新人向长辈行礼' }, cast: ['mother', 'father', 'girl'] },
  { set: 'A', duration: 8, action: { en: 'Father pours tea', zh: '父亲斟茶' }, cast: ['father'] },
  { set: 'C', duration: 4, action: { en: 'The girl tries on the hairpin', zh: '小女孩试戴发簪' }, cast: ['girl'] },
  { set: 'B', duration: 5, action: { en: 'Shop signs sway in the wind', zh: '招牌在风中轻晃' }, cast: ['mother', 'girl'] },
  { set: 'A', duration: 6, action: { en: 'Mother turns toward the window', zh: '母亲转头望向窗' }, cast: ['mother'] },
  { set: 'D', duration: 4, action: { en: 'A toast is raised', zh: '众人举杯' }, cast: ['mother', 'father'] },
  { set: 'C', duration: 3, action: { en: 'A cup of tea cools by the bed', zh: '床边一杯茶渐凉' }, cast: ['mother'] },
  { set: 'A', duration: 6, action: { en: 'The family shares a quiet smile', zh: '一家人相视而笑' }, cast: ['mother', 'father', 'girl'] },
  { set: 'B', duration: 4, action: { en: 'The street quiets down', zh: '街道安静下来' }, cast: ['mother', 'father'] },
  { set: 'D', duration: 5, action: { en: 'Confetti falls in the hall', zh: '彩纸飘落礼堂' }, cast: ['mother', 'father', 'girl'] },
  { set: 'A', duration: 5, action: { en: 'Father opens the old clock', zh: '父亲打开旧座钟' }, cast: ['father'] },
  { set: 'C', duration: 4, action: { en: 'The door opens slowly', zh: '房门缓缓推开' }, cast: ['girl'] },
  { set: 'B', duration: 6, action: { en: 'The couple walks home', zh: '新人携手回家' }, cast: ['mother', 'father'] },
];

let elapsed = 0;

export const SHOTS: ShotDef[] = RAW_SHOTS.map((raw, index) => {
  const id = index + 1;
  const start = elapsed;
  elapsed += raw.duration;
  return {
    id,
    set: raw.set,
    start,
    end: elapsed,
    duration: raw.duration,
    action: raw.action,
    cast: raw.cast,
    status: [16, 20, 28, 29].includes(id) ? 'review' : 'ready',
    camera: CAMERA_BY_SET[raw.set],
    lighting: LIGHTING_BY_SET[raw.set],
    promptNote: PROMPT_NOTE_BY_SET[raw.set],
  };
});

export const TOTAL_DURATION = elapsed;
export const TOTAL_SHOTS = SHOTS.length;

export const SET_COUNTS = SET_ORDER.reduce<Record<SetId, number>>(
  (acc, id) => {
    acc[id] = SHOTS.filter((shot) => shot.set === id).length;
    return acc;
  },
  { A: 0, B: 0, C: 0, D: 0 },
);

export function getShot(id: number): ShotDef {
  return SHOTS.find((shot) => shot.id === id) ?? SHOTS[0];
}

export function shotAtTime(time: number): ShotDef {
  const t = Math.max(0, Math.min(time, TOTAL_DURATION - 0.01));
  return SHOTS.find((shot) => t >= shot.start && t < shot.end) ?? SHOTS[SHOTS.length - 1];
}

export function shotsForCharacter(id: CharId): ShotDef[] {
  return SHOTS.filter((shot) => shot.cast.includes(id));
}

export function formatTime(seconds: number, tenths = false): string {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const base = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return tenths ? `${base}.${Math.floor((safe % 1) * 10)}` : base;
}

export function formatRange(shot: ShotDef): string {
  return `${formatTime(shot.start)} – ${formatTime(shot.end)}`;
}

export const DEFAULT_SCHEME_ID: SchemeId = 'amber-archive';

export const SCHEMES: SchemeDef[] = [
  {
    id: 'amber-archive',
    name: { en: 'Amber Archive', zh: '琥珀档案' },
    author: 'Lumen House',
    rating: 4.8,
    tags: [
      { en: 'Warm film', zh: '暖调胶片' },
      { en: 'Family archive', zh: '家庭影像' },
    ],
    capability: { en: 'Reference cards + first frame', zh: '角色卡 + 首帧' },
    description: {
      en: 'Warm tungsten practicals, gentle halation and fine grain — a lived-in 1970s family film look.',
      zh: '暖钨丝灯光、轻柔光晕与细颗粒，像一卷有生活气息的七十年代家庭胶片。',
    },
    coverFrom: '#3A2A1A',
    coverTo: '#D59C53',
    accent: '#F0B35A',
    stylePrompt:
      'Warm 1970s family film aesthetic, soft tungsten practicals, gentle halation, fine grain, natural skin tones, lived-in period detail',
    negativePrompt:
      'modern digital sharpness, plastic skin, HDR, cool blue grade, text, watermark, extra fingers, warped faces',
    params: [
      { en: 'Look', zh: '影调' },
      { en: 'Duration', zh: '时长' },
      { en: 'Aspect 4:3', zh: '画幅 4:3' },
    ],
  },
  {
    id: 'ink-silver',
    name: { en: 'Ink & Silver', zh: '黑白银盐' },
    author: 'Nocturne Lab',
    rating: 4.6,
    tags: [
      { en: 'Black & white', zh: '黑白' },
      { en: 'Classic', zh: '经典' },
    ],
    capability: { en: 'Reference cards + first frame', zh: '角色卡 + 首帧' },
    description: {
      en: 'Silver-halide grain and sculpted chiaroscuro for a classic monochrome restoration.',
      zh: '银盐颗粒与雕塑感明暗，用于经典黑白片质感的重制。',
    },
    coverFrom: '#17202A',
    coverTo: '#8B98A5',
    accent: '#C8D2DD',
    stylePrompt:
      'Classic black-and-white cinema, silver-halide grain, high-contrast chiaroscuro lighting, rich blacks, soft bloom on highlights',
    negativePrompt:
      'color, modern digital clarity, oversaturated, text, watermark, CG plastic surfaces, extra limbs',
    params: [
      { en: 'Contrast', zh: '对比' },
      { en: 'Grain', zh: '颗粒' },
      { en: 'Aspect 4:3', zh: '画幅 4:3' },
    ],
  },
  {
    id: 'pastel-88',
    name: { en: 'Pastel ’88', zh: '粉彩八八' },
    author: 'Sunday Club',
    rating: 4.5,
    tags: [
      { en: 'Pastel', zh: '粉彩' },
      { en: 'Daylight', zh: '日光' },
    ],
    capability: { en: 'Reference cards + first frame', zh: '角色卡 + 首帧' },
    description: {
      en: 'Airy late-1980s film palette, soft contrast and golden-hour daylight.',
      zh: '八十年代末的轻盈胶片色调，低对比与黄金时刻日光。',
    },
    coverFrom: '#4A6070',
    coverTo: '#E7C5AF',
    accent: '#F2C7B5',
    stylePrompt:
      'Airy late-1980s film look, pastel palette, soft low contrast, golden-hour daylight, delicate skin glow, subtle grain',
    negativePrompt:
      'harsh shadows, neon, heavy HDR, plastic skin, text, watermark, distorted faces, extra hands',
    params: [
      { en: 'Softness', zh: '柔度' },
      { en: 'Saturation', zh: '饱和' },
      { en: 'Aspect 4:3', zh: '画幅 4:3' },
    ],
  },
  {
    id: 'dusk-16',
    name: { en: 'Dusk 16', zh: '暮色 16' },
    author: 'Atelier 24',
    rating: 4.7,
    tags: [
      { en: 'Dusk', zh: '暮色' },
      { en: 'Cinematic', zh: '电影感' },
    ],
    capability: { en: 'Reference cards + last frame', zh: '角色卡 + 尾帧' },
    description: {
      en: 'Moody dusk cinematography with teal shadows and a warm rim light. Best for courtyard scenes.',
      zh: '青蓝阴影配暖色轮廓光的暮色电影感，适合院落与街巷。',
    },
    coverFrom: '#132B33',
    coverTo: '#B87340',
    accent: '#E7A15A',
    stylePrompt:
      'Moody dusk cinematography, teal shadows, warm amber rim light, soft anamorphic flare, gentle grain, quiet cinematic atmosphere',
    negativePrompt:
      'flat midday light, neon colors, plastic skin, text, watermark, extra people, distorted anatomy',
    params: [
      { en: 'Tint', zh: '色调' },
      { en: 'Flare', zh: '光晕' },
      { en: 'Aspect 4:3', zh: '画幅 4:3' },
    ],
  },
];

export function getScheme(id: SchemeId): SchemeDef {
  return SCHEMES.find((scheme) => scheme.id === id) ?? SCHEMES[0];
}

export function compilePrompt(shot: ShotDef, schemeId: SchemeId): string {
  const scheme = getScheme(schemeId);
  const set = SETS[shot.set];
  const cast = shot.cast.length
    ? shot.cast.map((id) => CHARACTERS[id].name.en).join(', ')
    : 'background extras';
  return [
    `${scheme.name.en} prompt scheme.`,
    scheme.stylePrompt + '.',
    `${shot.action.en}.`,
    `Location: ${set.name.en}. Cast: ${cast}.`,
    `Camera: ${shot.camera.en}. Lighting: ${shot.lighting.en}.`,
    shot.promptNote.en,
    'Keep the exact character identities, wardrobe and set layout from the attached reference cards. 4:3 archival frame, 24 fps, single continuous shot.',
  ].join(' ');
}
