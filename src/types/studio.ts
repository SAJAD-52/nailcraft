export type LanguageCode = 'en' | 'fr' | 'es' | 'de' | 'it' | 'ar';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'MAD' | 'SAR';

export type NailShape = 'almond' | 'coffin' | 'square' | 'oval' | 'stiletto' | 'squoval';
export type NailLength = 'short' | 'medium' | 'long' | 'xl';
export type FinishType = 'glossy' | 'matte' | 'chrome' | 'glitter';
export type FrenchStyle = 'none' | 'classic' | 'micro' | 'deep_v' | 'double';

export type FingerId = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';
export type ToeId = 'big' | 'second' | 'middle' | 'fourth' | 'pinky';

export interface NailDesign {
  color: string;
  brandLabel?: string;
  finish: FinishType;
  chromeIntensity: number; // 0..100
  glitterDensity: number; // 0..100
  frenchStyle: FrenchStyle;
  frenchColor: string;
  frenchWidth: number; // 10..40
  ombreEnabled: boolean;
  ombreColor: string;
  ombreRatio: number; // 15..85
}

export interface NailAnchor {
  x: number;
  y: number;
  width: number;
  baseHeight: number;
  angle: number;
}

export interface PhotoTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
}

export interface CustomCanvasTemplate {
  photoDataUrl: string;
  photoTransform: PhotoTransform;
  anchors: Record<string, NailAnchor>;
  updatedAt: string;
}

export interface UserCustomCanvases {
  hand?: CustomCanvasTemplate;
  foot?: CustomCanvasTemplate;
}

export interface StudioState {
  brandName: string;
  skinToneId: string;
  shape: NailShape;
  length: NailLength;
  activeCanvas: 'hand' | 'foot' | 'split';
  canvasBackgroundMode?: 'studio' | 'custom_photo';
  selectedFinger: FingerId | 'all';
  selectedToe: ToeId | 'all';
  nails: Record<FingerId, NailDesign>;
  toes: Record<ToeId, NailDesign>;
}

export type ProFeatureKey =
  | 'finish_mixer'
  | 'brand_shades'
  | 'moodboards'
  | 'tech_card'
  | 'mani_pedi'
  | 'press_on_sizer'
  | 'price_estimator'
  | 'wardrobe_countdown';

export type StudioToolId =
  | 'basic_studio'
  | 'care_timer'
  | ProFeatureKey;

export interface BrandShade {
  id: string;
  brand: 'OPI' | 'DND' | 'Gelish' | 'CND';
  code: string;
  name: string;
  hex: string;
  finish: FinishType;
  collection: string;
}

export interface SkinTone {
  id: string;
  base: string;
  shadow: string;
  highlight: string;
  creases: string;
}

export interface MoodboardPreset {
  id: string;
  key: 'wedding' | 'summer' | 'fall' | 'office' | 'holiday';
  shape: NailShape;
  length: NailLength;
  primary: NailDesign;
  accentFinger: FingerId;
  accent: NailDesign;
  toe: NailDesign;
  paletteSwatches: string[];
}

export interface SavedDesign {
  id: string;
  title: string;
  occasion: string;
  createdAt: string;
  state: StudioState;
}

export interface NailEventItem {
  id: string;
  title: string;
  eventDate: string;
  occasion: string;
  refillIntervalDays: number;
}

export interface PressOnProfile {
  pixelsPerMm: number;
  leftMm: Record<FingerId, number>;
  rightMm: Record<FingerId, number>;
}

export interface UserSession {
  id: string;
  email: string;
  displayName: string;
  isPro: boolean;
  isDemo: boolean;
}
