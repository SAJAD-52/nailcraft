import { BrandShade, MoodboardPreset, NailDesign, SkinTone } from '../types/studio';

export const SKIN_TONES: SkinTone[] = [
  { id: 'porcelain', base: '#F7DFD2', shadow: '#E3BFA9', highlight: '#FFF1EA', creases: '#D5AE97' },
  { id: 'ivory', base: '#EFC9B2', shadow: '#D4A487', highlight: '#FBE3D3', creases: '#C49073' },
  { id: 'honey', base: '#D8A27C', shadow: '#BA7E58', highlight: '#E8BC9B', creases: '#A46A46' },
  { id: 'caramel', base: '#B57B52', shadow: '#945B35', highlight: '#C8926B', creases: '#7E4A28' },
  { id: 'chestnut', base: '#855236', shadow: '#663B23', highlight: '#9B684B', creases: '#532D19' },
  { id: 'espresso', base: '#583322', shadow: '#3D2114', highlight: '#6E4532', creases: '#2E170D' },
];

export const BASIC_COLORS: { name: string; hex: string }[] = [
  { name: 'Milky Sheer', hex: '#F5ECE8' },
  { name: 'Ballerina Blush', hex: '#F1D4DA' },
  { name: 'Rosewood', hex: '#B96B78' },
  { name: 'Classic Rouge', hex: '#A91D33' },
  { name: 'Bordeaux', hex: '#5D1A2B' },
  { name: 'Champagne Nude', hex: '#DEC4B2' },
  { name: 'Toasted Almond', hex: '#B88D73' },
  { name: 'Espresso Bean', hex: '#4B322C' },
  { name: 'Soft Lavender', hex: '#D8CCE3' },
  { name: 'Sage Mist', hex: '#B6C4B6' },
  { name: 'Sky Pearl', hex: '#C7DCE8' },
  { name: 'Buttercream', hex: '#F3E5BF' },
  { name: 'Peach Sorbet', hex: '#F2B8A2' },
  { name: 'Terracotta Silk', hex: '#C96F5B' },
  { name: 'Midnight Ink', hex: '#1F2232' },
  { name: 'Pure Porcelain', hex: '#FBF9F7' },
];

export const BRAND_SHADES: BrandShade[] = [
  // OPI
  { id: 'opi-bubble-bath', brand: 'OPI', code: 'NL S86', name: 'Bubble Bath', hex: '#F2D6DC', finish: 'glossy', collection: 'Iconic Sheers' },
  { id: 'opi-funny-bunny', brand: 'OPI', code: 'NL H22', name: 'Funny Bunny', hex: '#F8F4F2', finish: 'glossy', collection: 'Soft Shades' },
  { id: 'opi-big-apple-red', brand: 'OPI', code: 'NL N25', name: 'Big Apple Red', hex: '#BA1B2D', finish: 'glossy', collection: 'Classics' },
  { id: 'opi-lincoln-park', brand: 'OPI', code: 'NL W42', name: 'Lincoln Park After Dark', hex: '#341926', finish: 'glossy', collection: 'Chicago' },
  { id: 'opi-dulce-de-leche', brand: 'OPI', code: 'NL A15', name: 'Dulce de Leche', hex: '#CFA18C', finish: 'glossy', collection: 'Neutrals' },
  { id: 'opi-cajun-shrimp', brand: 'OPI', code: 'NL L64', name: 'Cajun Shrimp', hex: '#E34E42', finish: 'glossy', collection: 'Brights' },

  // DND
  { id: 'dnd-tea-time', brand: 'DND', code: 'DC 042', name: 'Tea Time', hex: '#DFC5BB', finish: 'glossy', collection: 'Sheer Gel' },
  { id: 'dnd-cherry-mocha', brand: 'DND', code: '868', name: 'Cherry Mocha', hex: '#732533', finish: 'glossy', collection: 'Autumn Luxe' },
  { id: 'dnd-sheer-peach', brand: 'DND', code: '891', name: 'Peachy Cream', hex: '#F2CBBF', finish: 'glossy', collection: 'Bare' },
  { id: 'dnd-lavender-ice', brand: 'DND', code: '436', name: 'Lavender Cloud', hex: '#D2C5DE', finish: 'chrome', collection: 'Glazed' },
  { id: 'dnd-velvet-rose', brand: 'DND', code: '714', name: 'Velvet Rose', hex: '#B46975', finish: 'matte', collection: 'Matte Atelier' },
  { id: 'dnd-gold-champagne', brand: 'DND', code: '608', name: 'Champagne Spark', hex: '#D8BC8E', finish: 'glitter', collection: 'Festive' },

  // Gelish
  { id: 'gelish-sheek-white', brand: 'Gelish', code: '01356', name: 'Sheek White', hex: '#FAF8F5', finish: 'glossy', collection: 'French Essentials' },
  { id: 'gelish-gossip-girl', brand: 'Gelish', code: '01319', name: 'Gossip Girl', hex: '#DF5C7A', finish: 'glossy', collection: 'Runway' },
  { id: 'gelish-make-a-difference', brand: 'Gelish', code: '01432', name: 'Warm Cashmere', hex: '#C69D89', finish: 'matte', collection: 'Cashmere' },
  { id: 'gelish-black-shadow', brand: 'Gelish', code: '01348', name: 'Black Shadow', hex: '#1B191E', finish: 'glossy', collection: 'Noir' },
  { id: 'gelish-june-bride', brand: 'Gelish', code: '01511', name: 'June Bride', hex: '#F6E6E8', finish: 'chrome', collection: 'Bridal' },
  { id: 'gelish-tiger-blossom', brand: 'Gelish', code: '01412', name: 'Tiger Blossom', hex: '#E4765C', finish: 'glossy', collection: 'Resort' },

  // CND Shellac
  { id: 'cnd-negligee', brand: 'CND', code: '137', name: 'Negligee', hex: '#F5E3E6', finish: 'glossy', collection: 'Shellac Classics' },
  { id: 'cnd-romantique', brand: 'CND', code: '140', name: 'Romantique', hex: '#F4DBE0', finish: 'glossy', collection: 'Bridal Sheers' },
  { id: 'cnd-wildfire', brand: 'CND', code: '149', name: 'Wildfire', hex: '#B71E2C', finish: 'glossy', collection: 'Iconic Reds' },
  { id: 'cnd-field-fox', brand: 'CND', code: '227', name: 'Field Fox', hex: '#B99488', finish: 'glossy', collection: 'Neutral Edit' },
  { id: 'cnd-oxblood', brand: 'CND', code: '274', name: 'Oxblood', hex: '#541B25', finish: 'glossy', collection: 'Couture' },
  { id: 'cnd-silk-slip', brand: 'CND', code: '312', name: 'Pearl Slip', hex: '#EFE8E1', finish: 'chrome', collection: 'Pearl Finish' },
];

export const DEFAULT_NAIL: NailDesign = {
  color: '#F1D4DA',
  brandLabel: 'OPI · NL S86 Bubble Bath',
  finish: 'glossy',
  chromeIntensity: 65,
  glitterDensity: 45,
  frenchStyle: 'none',
  frenchColor: '#FAF8F5',
  frenchWidth: 22,
  ombreEnabled: false,
  ombreColor: '#FAF8F5',
  ombreRatio: 45,
};

export const MOODBOARD_PRESETS: MoodboardPreset[] = [
  {
    id: 'mood-wedding',
    key: 'wedding',
    shape: 'almond',
    length: 'medium',
    primary: {
      ...DEFAULT_NAIL,
      color: '#F5E3E6',
      brandLabel: 'CND · 137 Negligee',
      finish: 'chrome',
      chromeIntensity: 55,
      frenchStyle: 'micro',
      frenchColor: '#FCFBF9',
      frenchWidth: 16,
    },
    accentFinger: 'ring',
    accent: {
      ...DEFAULT_NAIL,
      color: '#F5E3E6',
      brandLabel: 'Glazed Pearl Accent',
      finish: 'glitter',
      glitterDensity: 50,
      ombreEnabled: true,
      ombreColor: '#FFFFFF',
      ombreRatio: 45,
    },
    toe: {
      ...DEFAULT_NAIL,
      color: '#F5E3E6',
      brandLabel: 'CND · 137 Negligee',
      finish: 'glossy',
      frenchStyle: 'classic',
      frenchColor: '#FCFBF9',
      frenchWidth: 22,
    },
    paletteSwatches: ['#F5E3E6', '#FCFBF9', '#E6D2CC', '#D4B27A'],
  },
  {
    id: 'mood-summer',
    key: 'summer',
    shape: 'squoval',
    length: 'short',
    primary: {
      ...DEFAULT_NAIL,
      color: '#F2B8A2',
      brandLabel: 'Sorbet Peach',
      finish: 'glossy',
      ombreEnabled: true,
      ombreColor: '#F5ECE8',
      ombreRatio: 50,
    },
    accentFinger: 'ring',
    accent: {
      ...DEFAULT_NAIL,
      color: '#E34E42',
      brandLabel: 'OPI · NL L64 Cajun Shrimp',
      finish: 'chrome',
      chromeIntensity: 45,
    },
    toe: {
      ...DEFAULT_NAIL,
      color: '#E34E42',
      brandLabel: 'OPI · NL L64 Cajun Shrimp',
      finish: 'glossy',
    },
    paletteSwatches: ['#F2B8A2', '#E34E42', '#F3E5BF', '#F5ECE8'],
  },
  {
    id: 'mood-fall',
    key: 'fall',
    shape: 'coffin',
    length: 'long',
    primary: {
      ...DEFAULT_NAIL,
      color: '#732533',
      brandLabel: 'DND · 868 Cherry Mocha',
      finish: 'glossy',
    },
    accentFinger: 'middle',
    accent: {
      ...DEFAULT_NAIL,
      color: '#B88D73',
      brandLabel: 'Toasted Almond Matte',
      finish: 'matte',
      frenchStyle: 'deep_v',
      frenchColor: '#541B25',
      frenchWidth: 26,
    },
    toe: {
      ...DEFAULT_NAIL,
      color: '#541B25',
      brandLabel: 'CND · 274 Oxblood',
      finish: 'glossy',
    },
    paletteSwatches: ['#732533', '#541B25', '#B88D73', '#4B322C'],
  },
  {
    id: 'mood-office',
    key: 'office',
    shape: 'oval',
    length: 'short',
    primary: {
      ...DEFAULT_NAIL,
      color: '#DFC5BB',
      brandLabel: 'DND · DC 042 Tea Time',
      finish: 'glossy',
      frenchStyle: 'micro',
      frenchColor: '#FBF9F7',
      frenchWidth: 14,
    },
    accentFinger: 'ring',
    accent: {
      ...DEFAULT_NAIL,
      color: '#C69D89',
      brandLabel: 'Gelish · 01432 Warm Cashmere',
      finish: 'glossy',
    },
    toe: {
      ...DEFAULT_NAIL,
      color: '#DFC5BB',
      brandLabel: 'DND · DC 042 Tea Time',
      finish: 'glossy',
    },
    paletteSwatches: ['#DFC5BB', '#C69D89', '#FBF9F7', '#B99488'],
  },
  {
    id: 'mood-holiday',
    key: 'holiday',
    shape: 'stiletto',
    length: 'long',
    primary: {
      ...DEFAULT_NAIL,
      color: '#A91D33',
      brandLabel: 'Classic Rouge',
      finish: 'glossy',
    },
    accentFinger: 'ring',
    accent: {
      ...DEFAULT_NAIL,
      color: '#D8BC8E',
      brandLabel: 'DND · 608 Champagne Spark',
      finish: 'glitter',
      glitterDensity: 80,
    },
    toe: {
      ...DEFAULT_NAIL,
      color: '#A91D33',
      brandLabel: 'Classic Rouge',
      finish: 'glossy',
    },
    paletteSwatches: ['#A91D33', '#D8BC8E', '#5D1A2B', '#FAF8F5'],
  },
];

export interface CareTimerPhase {
  id: string;
  durationSec: number;
}

export const CARE_TIMER_PHASES: CareTimerPhase[] = [
  { id: 'buff', durationSec: 120 },
  { id: 'soak', durationSec: 600 },
  { id: 'push', durationSec: 180 },
  { id: 'hydrate', durationSec: 120 },
];

export const PRESS_ON_SIZE_CHART: { size: number; widthMm: number }[] = [
  { size: 0, widthMm: 18.0 },
  { size: 1, widthMm: 16.5 },
  { size: 2, widthMm: 15.0 },
  { size: 3, widthMm: 14.0 },
  { size: 4, widthMm: 13.0 },
  { size: 5, widthMm: 12.0 },
  { size: 6, widthMm: 11.0 },
  { size: 7, widthMm: 10.0 },
  { size: 8, widthMm: 9.0 },
  { size: 9, widthMm: 8.0 },
];

export function mmToPressOnSize(mm: number): number {
  let closest = PRESS_ON_SIZE_CHART[0];
  let bestDiff = Math.abs(mm - closest.widthMm);
  for (const item of PRESS_ON_SIZE_CHART) {
    const diff = Math.abs(mm - item.widthMm);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = item;
    }
  }
  return closest.size;
}
