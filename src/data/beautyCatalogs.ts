import {
  BeautyProfile,
  EyeState,
  HairState,
  JewelryMetal,
  JewelryState,
  LipsState,
  SkinUndertone,
} from '../types/studio';

export const JEWELRY_METALS: Array<{
  id: JewelryMetal;
  primary: string;
  highlight: string;
  shadow: string;
}> = [
  { id: 'gold_18k', primary: '#E4BD6B', highlight: '#FFF0C2', shadow: '#9B7228' },
  { id: 'silver_white_gold', primary: '#DCE1E6', highlight: '#FFFFFF', shadow: '#7D8794' },
  { id: 'rose_gold', primary: '#E0A696', highlight: '#FCE2D9', shadow: '#9E5C4E' },
];

export const HAIR_SHADE_CATALOG = [
  { id: 'ash_blonde', hex: '#CBB99B', level: '9A', defaultShift: -22 },
  { id: 'caramel', hex: '#B57D4A', level: '7G', defaultShift: 18 },
  { id: 'chocolate_brown', hex: '#4A2C21', level: '4N', defaultShift: 4 },
  { id: 'copper', hex: '#A84826', level: '6CR', defaultShift: 28 },
  { id: 'burgundy', hex: '#5D1C2D', level: '4RV', defaultShift: -8 },
  { id: 'blue_black', hex: '#181A24', level: '1B', defaultShift: -30 },
] as const;

export const LIP_SHADE_CATALOG = [
  { id: 'rosewood_nude', hex: '#9E5B61', liner: '#773E44', label: 'Rosewood Velvet' },
  { id: 'paris_crimson', hex: '#A81C32', liner: '#781021', label: 'Rouge Couture' },
  { id: 'berry_wine', hex: '#5E182B', liner: '#3D0B19', label: 'Bordeaux Noir' },
  { id: 'spiced_terracotta', hex: '#B6523E', liner: '#873626', label: 'Spiced Sienna' },
  { id: 'soft_petal', hex: '#D98E96', liner: '#B2646D', label: 'Petal Cashmere' },
  { id: 'cocoa_espresso', hex: '#63372F', liner: '#43211B', label: 'Cocoa Silk' },
] as const;

export const LENS_SHADE_CATALOG = [
  { id: 'honey_hazel', hex: '#9C7138', ring: '#5E421B', label: 'Honey Hazel' },
  { id: 'misty_grey', hex: '#8A98A5', ring: '#4B5864', label: 'Misty Grey' },
  { id: 'olive_green', hex: '#5F7347', ring: '#344225', label: 'Olive Green' },
  { id: 'natural_blue', hex: '#4C78A1', ring: '#264766', label: 'Natural Blue' },
  { id: 'warm_amber', hex: '#B9782F', ring: '#734513', label: 'Warm Amber' },
  { id: 'espresso_depth', hex: '#3E271E', ring: '#1F110B', label: 'Espresso Depth' },
] as const;

export const SUNGLASSES_MATERIAL_STYLES = {
  black: { stroke: '#191717', fill: '#221F1F', temple: '#2B2626', rimWidth: 5 },
  tortoiseshell: { stroke: '#4A2B18', fill: '#7D4825', temple: '#5C341C', rimWidth: 5.5 },
  gold_wire: { stroke: '#C89B42', fill: '#E8C87A', temple: '#B88933', rimWidth: 2.6 },
  silver: { stroke: '#8E97A2', fill: '#DDE2E8', temple: '#7D8692', rimWidth: 2.6 },
} as const;

export const SUNGLASSES_TINT_COLORS = {
  gradient_brown: { top: '#4A2D1A', bottom: '#B88660' },
  smoke_grey: { top: '#1E2228', bottom: '#58606B' },
  rose: { top: '#782F44', bottom: '#D98CA1' },
  emerald: { top: '#1A3B2E', bottom: '#4D7D6A' },
} as const;

export const SKIN_UNDERTONE_TO_TONE_ID: Record<SkinUndertone, string> = {
  cool_fair: 'porcelain',
  neutral_fair: 'ivory',
  warm_light: 'honey',
  warm_medium: 'caramel',
  olive_tan: 'chestnut',
  deep_espresso: 'espresso',
};

export const INITIAL_JEWELRY_STATE: JewelryState = {
  zone: 'hand_wrist',
  metal: 'gold_18k',
  ringFinger: 'ring',
  ringStyle: 'solitaire',
  showBracelet: true,
  braceletStyle: 'tennis',
  necklaceLength: 'princess_45',
  necklaceLayering: true,
  necklacePendant: 'solitaire_drop',
  earPrimary: 'huggie_hoop',
  earSecondPiercing: true,
  earHelixCuff: true,
  ringSizeEu: '52',
  wristCm: 15.5,
  transform: { offsetX: 0, offsetY: 0, scale: 1, rotation: 0 },
};

export const INITIAL_HAIR_STATE: HairState = {
  texture: 'wavy',
  mode: 'balayage',
  shadeId: 'caramel',
  shadeHex: '#B57D4A',
  shadeName: 'Caramel',
  warmCoolShift: 12,
  shineIntensity: 72,
  splitCompare: 100,
  naturalBaseHex: '#2F1F18',
};

export const INITIAL_LIPS_STATE: LipsState = {
  shadeId: 'rosewood_nude',
  shadeName: 'Rosewood Velvet',
  shadeHex: '#9E5B61',
  finish: 'satin',
  linerHex: '#773E44',
  linerDepth: 65,
  lipShape: 'classic',
  matchedWithNails: false,
};

export const INITIAL_EYE_STATE: EyeState = {
  activeTab: 'lenses',
  naturalIrisHex: '#432B21',
  lensShadeId: 'honey_hazel',
  lensShadeName: 'Honey Hazel',
  lensHex: '#9C7138',
  lensOpacity: 72,
  sunglassesShape: 'cat_eye',
  sunglassesMaterial: 'tortoiseshell',
  sunglassesTint: 'gradient_brown',
  sunglassesTintOpacity: 74,
  sunglassesTransform: { offsetX: 0, offsetY: 0, scale: 1, rotation: 0 },
};

export const DEFAULT_BEAUTY_PROFILE: BeautyProfile = {
  skinUndertone: 'warm_medium',
  preferredMetal: 'gold_18k',
  naturalEyeColor: 'Dark Brown',
  hairTone: 'Chestnut',
  hairTexture: 'wavy',
  ringSizeEu: '52',
  wristCm: 15.5,
  croppedPhotos: {},
};

/** Harmonizes a nail hex into a flattering coordinated lip hex (or rich tonal match) */
export function deriveMatchingLipShade(nailHex: string): { shadeHex: string; linerHex: string } {
  const clean = nailHex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { shadeHex: '#9E5B61', linerHex: '#773E44' };
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  // If nail shade is very pale/white or very cool blue/black, warm into wearable luxury rosewood/berry
  let lr = r;
  let lg = g;
  let lb = b;
  if (luminance > 0.78) {
    // Pale milky nail -> warm soft rosewood lip
    lr = Math.round(r * 0.68 + 165 * 0.32);
    lg = Math.round(g * 0.52 + 88 * 0.48);
    lb = Math.round(b * 0.52 + 94 * 0.48);
  } else if (b > r + 25 && luminance < 0.4) {
    // Cool navy/blue nail -> balanced plum-berry lip
    lr = Math.round(r * 0.5 + 115 * 0.5);
    lg = Math.round(g * 0.6 + 38 * 0.4);
    lb = Math.round(b * 0.6 + 58 * 0.4);
  }

  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  const shadeHex = `#${toHex(lr)}${toHex(lg)}${toHex(lb)}`.toUpperCase();
  const linerHex = `#${toHex(Math.round(lr * 0.72))}${toHex(Math.round(lg * 0.72))}${toHex(Math.round(lb * 0.72))}`.toUpperCase();
  return { shadeHex, linerHex };
}

/** Shifts a hair hex warmer (+) or cooler (-) based on -50..+50 slider */
export function applyWarmCoolHairShift(hex: string, shift: number): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  let r = parseInt(clean.slice(0, 2), 16);
  let g = parseInt(clean.slice(2, 4), 16);
  let b = parseInt(clean.slice(4, 6), 16);

  if (shift > 0) {
    const t = shift / 100;
    r = Math.round(r + (255 - r) * t * 0.25);
    g = Math.round(g + (190 - g) * t * 0.14);
    b = Math.round(b * (1 - t * 0.28));
  } else if (shift < 0) {
    const t = Math.abs(shift) / 100;
    r = Math.round(r * (1 - t * 0.18));
    g = Math.round(g + (165 - g) * t * 0.08);
    b = Math.round(b + (225 - b) * t * 0.22);
  }
  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}
