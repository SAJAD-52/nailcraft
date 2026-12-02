export type LanguageCode = 'en' | 'fr' | 'es' | 'de' | 'it' | 'ar';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'MAD' | 'SAR';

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
  subscriptionStatus?: string;
  trialEnd?: string | null;
  trialUsed?: boolean;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
  isDemo: boolean;
}

// -----------------------------------------------------------------------------
// Beauty Harmony & Routine Planner (5-Studio Unified Architecture)
// -----------------------------------------------------------------------------

export type BeautyTryOnDomainId = 'nails' | 'jewelry' | 'hair' | 'lips' | 'eyes';
export type StudioDomainId = BeautyTryOnDomainId | 'perfume' | 'books';

export type JewelryMetal = 'gold_18k' | 'silver_white_gold' | 'rose_gold';
export type JewelryZone = 'hand_wrist' | 'neck' | 'ear';
export type NecklaceLength = 'choker_35' | 'princess_45' | 'matinee_55';
export type RingStyle = 'solitaire' | 'pave_band' | 'signet' | 'pearl_bypass' | 'double_stack';
export type BraceletStyle = 'tennis' | 'oval_bangle' | 'pearl_chain' | 'minimal_cuff';
export type NecklacePendant = 'solitaire_drop' | 'medallion' | 'baroque_pearl' | 'bar_pendant';
export type EarringStyle = 'huggie_hoop' | 'diamond_stud' | 'sculpted_drop' | 'pearl_crawler';

export interface JewelryOverlayTransform {
  offsetX: number; // -80..80
  offsetY: number; // -80..80
  scale: number; // 0.6..1.5
  rotation: number; // -35..35
}

export interface JewelryState {
  zone: JewelryZone;
  metal: JewelryMetal;
  ringFinger: 'index' | 'middle' | 'ring' | 'pinky';
  ringStyle: RingStyle;
  showBracelet: boolean;
  braceletStyle: BraceletStyle;
  necklaceLength: NecklaceLength;
  necklaceLayering: boolean;
  necklacePendant: NecklacePendant;
  earPrimary: EarringStyle;
  earSecondPiercing: boolean;
  earHelixCuff: boolean;
  ringSizeEu: string;
  wristCm: number;
  transform: JewelryOverlayTransform;
}

export type HairColorMode = 'full' | 'balayage' | 'highlights_ombre' | 'root_touchup';
export type HairTexture = 'straight' | 'wavy' | 'curly' | 'coily';

export interface HairState {
  texture: HairTexture;
  mode: HairColorMode;
  shadeId: string;
  shadeHex: string;
  shadeName: string;
  warmCoolShift: number; // -50 (Cool/Ash) .. +50 (Warm/Golden)
  shineIntensity: number; // 0..100
  splitCompare: number; // 0..100 (% Before/After split slider)
  naturalBaseHex: string;
}

export type LipFinish = 'matte' | 'satin' | 'gloss' | 'liner_combo';
export type LipTemplateShape = 'classic' | 'full' | 'cupids_bow';

export interface LipsState {
  shadeId: string;
  shadeName: string;
  shadeHex: string;
  finish: LipFinish;
  linerHex: string;
  linerDepth: number; // 0..100
  lipShape: LipTemplateShape;
  matchedWithNails: boolean;
}

export type EyeStudioTab = 'lenses' | 'sunglasses';
export type SunglassesShape = 'cat_eye' | 'oversized' | 'aviator' | 'rectangular' | 'round' | 'wayfarer';
export type SunglassesMaterial = 'black' | 'tortoiseshell' | 'gold_wire' | 'silver';
export type SunglassesLensTint = 'gradient_brown' | 'smoke_grey' | 'rose' | 'emerald';

export interface EyeState {
  activeTab: EyeStudioTab;
  naturalIrisHex: string;
  lensShadeId: string;
  lensShadeName: string;
  lensHex: string;
  lensOpacity: number; // 20..95
  sunglassesShape: SunglassesShape;
  sunglassesMaterial: SunglassesMaterial;
  sunglassesTint: SunglassesLensTint;
  sunglassesTintOpacity: number; // 35..95
  sunglassesTransform: JewelryOverlayTransform;
}

export type CroppedZoneKey = 'neck' | 'ear' | 'hair' | 'lips' | 'eyes';

export type CroppedPhotoMap = Partial<Record<CroppedZoneKey, string>>;

export type SkinUndertone =
  | 'cool_fair'
  | 'neutral_fair'
  | 'warm_light'
  | 'warm_medium'
  | 'olive_tan'
  | 'deep_espresso';

export interface BeautyProfile {
  skinUndertone: SkinUndertone;
  preferredMetal: JewelryMetal;
  naturalEyeColor: string;
  hairTone: string;
  hairTexture: HairTexture;
  ringSizeEu: string;
  wristCm: number;
  croppedPhotos: CroppedPhotoMap;
  updatedAt?: string;
}

export type LookOccasion = 'Daily' | 'Work' | 'Wedding' | 'Evening';
export type LookScopeType = 'complete' | StudioDomainId;

export interface LookbookItem {
  id: string;
  title: string;
  occasion: LookOccasion;
  lookType: LookScopeType;
  nailsPayload?: StudioState;
  jewelryPayload?: JewelryState;
  hairPayload?: HairState;
  lipsPayload?: LipsState;
  eyesPayload?: EyeState;
  notes?: string;
  createdAt: string;
}

export type SessionCategory = 'nails' | 'makeup' | 'hair' | 'skincare';
export type SessionRecurrence = 'once' | 'biweekly' | 'monthly';

export interface BeautySessionItem {
  id: string;
  title: string;
  category: SessionCategory;
  sessionDatetime: string; // ISO string
  recurrence: SessionRecurrence;
  linkedLookId?: string | null;
  salonName?: string;
  notes?: string;
  reminder24hEnabled: boolean;
  createdAt: string;
}

