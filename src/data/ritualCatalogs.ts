import { JewelryMetal, LipFinish } from '../types/studio';

export type PerfumeFamily = 'floral' | 'fresh' | 'gourmand' | 'woody' | 'amber';
export type PerfumeMoodChoice = 'clean_linen' | 'velvet_rose' | 'warm_amber' | 'spiced_woods' | 'riviera_citrus';
export type PerfumeOccasionChoice = 'daily' | 'work' | 'evening' | 'bridal' | 'cozy';
export type PerfumeSeasonChoice = 'spring' | 'summer' | 'autumn' | 'winter';
export type PerfumeTrailChoice = 'skin_close' | 'soft_aura' | 'statement';
export type PerfumeNoteChoice = 'white_floral' | 'vanilla_tonka' | 'tea_bergamot' | 'rose_lychee' | 'oud_sandalwood';

export interface PerfumeQuizAnswers {
  mood?: PerfumeMoodChoice;
  occasion?: PerfumeOccasionChoice;
  season?: PerfumeSeasonChoice;
  trail?: PerfumeTrailChoice;
  note?: PerfumeNoteChoice;
}

export interface PerfumeArchetype {
  id: string;
  family: PerfumeFamily;
  bottleShape: 'arch' | 'pillar' | 'faceted' | 'cushion';
  liquidHex: string;
  capHex: string;
  accentHex: string;
  longevity: number;
  sillage: number;
  warmth: number;
  moods: PerfumeMoodChoice[];
  occasions: PerfumeOccasionChoice[];
  seasons: PerfumeSeasonChoice[];
  trails: PerfumeTrailChoice[];
  notes: PerfumeNoteChoice[];
  beautyPairing: {
    nailHex: string;
    nailBrandLabel: string;
    lipHex: string;
    lipName: string;
    lipFinish: LipFinish;
    metal: JewelryMetal;
  };
}

export const PERFUMES_CATALOG: PerfumeArchetype[] = [
  {
    id: 'velvet_rose_oud',
    family: 'floral',
    bottleShape: 'faceted',
    liquidHex: '#8C3B4D',
    capHex: '#1E1818',
    accentHex: '#C5A267',
    longevity: 92,
    sillage: 86,
    warmth: 84,
    moods: ['velvet_rose', 'warm_amber'],
    occasions: ['evening', 'bridal'],
    seasons: ['autumn', 'winter'],
    trails: ['soft_aura', 'statement'],
    notes: ['rose_lychee', 'oud_sandalwood'],
    beautyPairing: {
      nailHex: '#7A1E32',
      nailBrandLabel: 'OPI · Malaga Wine',
      lipHex: '#5E182B',
      lipName: 'Bordeaux Noir',
      lipFinish: 'satin',
      metal: 'gold_18k',
    },
  },
  {
    id: 'sunlit_neroli_tea',
    family: 'fresh',
    bottleShape: 'pillar',
    liquidHex: '#D8DEC9',
    capHex: '#D8CFC9',
    accentHex: '#8FA38A',
    longevity: 72,
    sillage: 54,
    warmth: 36,
    moods: ['clean_linen', 'riviera_citrus'],
    occasions: ['daily', 'work'],
    seasons: ['spring', 'summer'],
    trails: ['skin_close', 'soft_aura'],
    notes: ['tea_bergamot', 'white_floral'],
    beautyPairing: {
      nailHex: '#EDE6E3',
      nailBrandLabel: 'CND · Negligee Pearl',
      lipHex: '#D98E96',
      lipName: 'Petal Cashmere',
      lipFinish: 'gloss',
      metal: 'silver_white_gold',
    },
  },
  {
    id: 'madagascar_vanilla_silk',
    family: 'gourmand',
    bottleShape: 'cushion',
    liquidHex: '#D9B17A',
    capHex: '#3B2823',
    accentHex: '#E3C58E',
    longevity: 90,
    sillage: 78,
    warmth: 94,
    moods: ['warm_amber', 'spiced_woods'],
    occasions: ['cozy', 'evening'],
    seasons: ['autumn', 'winter'],
    trails: ['soft_aura', 'statement'],
    notes: ['vanilla_tonka', 'oud_sandalwood'],
    beautyPairing: {
      nailHex: '#B57D4A',
      nailBrandLabel: 'Gelish · Caramel Silk',
      lipHex: '#9E5B61',
      lipName: 'Rosewood Velvet',
      lipFinish: 'satin',
      metal: 'gold_18k',
    },
  },
  {
    id: 'fig_cedar_riviera',
    family: 'fresh',
    bottleShape: 'arch',
    liquidHex: '#B6C7AD',
    capHex: '#8B735B',
    accentHex: '#6F8C7B',
    longevity: 78,
    sillage: 64,
    warmth: 48,
    moods: ['riviera_citrus', 'clean_linen'],
    occasions: ['daily', 'cozy'],
    seasons: ['spring', 'summer'],
    trails: ['skin_close', 'soft_aura'],
    notes: ['tea_bergamot', 'oud_sandalwood'],
    beautyPairing: {
      nailHex: '#D8B5A8',
      nailBrandLabel: 'DND · Riviera Neutral',
      lipHex: '#B6523E',
      lipName: 'Spiced Sienna',
      lipFinish: 'matte',
      metal: 'gold_18k',
    },
  },
  {
    id: 'cashmere_sandalwood',
    family: 'woody',
    bottleShape: 'pillar',
    liquidHex: '#C9B199',
    capHex: '#2B2323',
    accentHex: '#A68B73',
    longevity: 88,
    sillage: 62,
    warmth: 78,
    moods: ['spiced_woods', 'clean_linen'],
    occasions: ['work', 'cozy', 'daily'],
    seasons: ['autumn', 'winter', 'spring'],
    trails: ['skin_close', 'soft_aura'],
    notes: ['oud_sandalwood', 'vanilla_tonka'],
    beautyPairing: {
      nailHex: '#3B2823',
      nailBrandLabel: 'Gelish · Espresso',
      lipHex: '#63372F',
      lipName: 'Cocoa Silk',
      lipFinish: 'matte',
      metal: 'rose_gold',
    },
  },
  {
    id: 'peony_lychee_spark',
    family: 'floral',
    bottleShape: 'arch',
    liquidHex: '#E8BCC4',
    capHex: '#C5A267',
    accentHex: '#C86D82',
    longevity: 80,
    sillage: 74,
    warmth: 58,
    moods: ['velvet_rose', 'riviera_citrus'],
    occasions: ['bridal', 'daily', 'evening'],
    seasons: ['spring', 'summer'],
    trails: ['soft_aura', 'statement'],
    notes: ['rose_lychee', 'white_floral'],
    beautyPairing: {
      nailHex: '#A86470',
      nailBrandLabel: 'DND · Rosewood Mauve',
      lipHex: '#D98E96',
      lipName: 'Petal Cashmere',
      lipFinish: 'liner_combo',
      metal: 'rose_gold',
    },
  },
  {
    id: 'iris_suede_minimal',
    family: 'woody',
    bottleShape: 'cushion',
    liquidHex: '#DDD4DC',
    capHex: '#6B5E5B',
    accentHex: '#8E7B91',
    longevity: 84,
    sillage: 46,
    warmth: 52,
    moods: ['clean_linen', 'velvet_rose'],
    occasions: ['work', 'bridal', 'daily'],
    seasons: ['spring', 'autumn'],
    trails: ['skin_close'],
    notes: ['white_floral', 'tea_bergamot'],
    beautyPairing: {
      nailHex: '#E8DCE0',
      nailBrandLabel: 'OPI · Ballet Slippers',
      lipHex: '#9E5B61',
      lipName: 'Rosewood Velvet',
      lipFinish: 'satin',
      metal: 'silver_white_gold',
    },
  },
  {
    id: 'amber_saffron_soiree',
    family: 'amber',
    bottleShape: 'faceted',
    liquidHex: '#B86E39',
    capHex: '#1E1818',
    accentHex: '#D9A85B',
    longevity: 96,
    sillage: 92,
    warmth: 96,
    moods: ['warm_amber', 'spiced_woods'],
    occasions: ['evening', 'bridal'],
    seasons: ['autumn', 'winter'],
    trails: ['statement'],
    notes: ['oud_sandalwood', 'vanilla_tonka'],
    beautyPairing: {
      nailHex: '#8C1D2F',
      nailBrandLabel: 'OPI · Crimson Atelier',
      lipHex: '#A81C32',
      lipName: 'Rouge Couture',
      lipFinish: 'matte',
      metal: 'gold_18k',
    },
  },
];

export function scorePerfumes(answers: PerfumeQuizAnswers): Array<{ item: PerfumeArchetype; matchPct: number }> {
  const scored = PERFUMES_CATALOG.map((item) => {
    let score = 45;
    if (answers.mood && item.moods.includes(answers.mood)) score += 16;
    if (answers.occasion && item.occasions.includes(answers.occasion)) score += 13;
    if (answers.season && item.seasons.includes(answers.season)) score += 9;
    if (answers.trail && item.trails.includes(answers.trail)) score += 9;
    if (answers.note && item.notes.includes(answers.note)) score += 16;
    // Slight tie-break warmth variance so ordering feels organic
    const capped = Math.min(99, Math.max(68, Math.round(score)));
    return { item, matchPct: capped };
  });

  scored.sort((a, b) => b.matchPct - a.matchPct);
  return scored;
}

// -----------------------------------------------------------------------------
// Literary Salon · Curated Book Suggester
// -----------------------------------------------------------------------------

export type BookMood = 'elegance' | 'calm' | 'ambition' | 'romance' | 'fiction';
export type BookSetting = 'cafe_15' | 'weekend' | 'bedtime';

export interface CuratedBook {
  id: string;
  title: string;
  author: string;
  year: number;
  pages: number;
  readingHours: string;
  mood: BookMood;
  setting: BookSetting;
  coverPalette: {
    bg: string;
    spine: string;
    text: string;
    accent: string;
  };
  pairing: {
    nailHex: string;
    lipHex: string;
    metal: JewelryMetal;
    perfumeId: string;
  };
}

export const BOOKS_CATALOG: CuratedBook[] = [
  {
    id: 'parisian_chic',
    title: 'How to Be Parisian Wherever You Are',
    author: 'Anne Berest, Audrey Diwan, Caroline de Maigret & Sophie Mas',
    year: 2014,
    pages: 272,
    readingHours: '4h',
    mood: 'elegance',
    setting: 'cafe_15',
    coverPalette: { bg: '#FAF6F2', spine: '#1E1818', text: '#1E1818', accent: '#8C3B4D' },
    pairing: {
      nailHex: '#7A1E32',
      lipHex: '#A81C32',
      metal: 'gold_18k',
      perfumeId: 'iris_suede_minimal',
    },
  },
  {
    id: 'evelyn_hugo',
    title: 'The Seven Husbands of Evelyn Hugo',
    author: 'Taylor Jenkins Reid',
    year: 2017,
    pages: 389,
    readingHours: '7h',
    mood: 'fiction',
    setting: 'weekend',
    coverPalette: { bg: '#1B4B43', spine: '#11332D', text: '#FAF8F7', accent: '#E3C58E' },
    pairing: {
      nailHex: '#8C1D2F',
      lipHex: '#A81C32',
      metal: 'gold_18k',
      perfumeId: 'amber_saffron_soiree',
    },
  },
  {
    id: 'before_coffee',
    title: 'Before the Coffee Gets Cold',
    author: 'Toshikazu Kawaguchi',
    year: 2015,
    pages: 213,
    readingHours: '3.5h',
    mood: 'calm',
    setting: 'cafe_15',
    coverPalette: { bg: '#E9DFD3', spine: '#5B4031', text: '#2C1F18', accent: '#A6633C' },
    pairing: {
      nailHex: '#B57D4A',
      lipHex: '#9E5B61',
      metal: 'rose_gold',
      perfumeId: 'cashmere_sandalwood',
    },
  },
  {
    id: 'everything_love',
    title: 'Everything I Know About Love',
    author: 'Dolly Alderton',
    year: 2018,
    pages: 368,
    readingHours: '6h',
    mood: 'romance',
    setting: 'weekend',
    coverPalette: { bg: '#D67D89', spine: '#8C3B4D', text: '#FAF8F7', accent: '#F7D7DC' },
    pairing: {
      nailHex: '#D98E96',
      lipHex: '#D98E96',
      metal: 'rose_gold',
      perfumeId: 'peony_lychee_spark',
    },
  },
  {
    id: 'circe',
    title: 'Circe',
    author: 'Madeline Miller',
    year: 2018,
    pages: 393,
    readingHours: '7.5h',
    mood: 'fiction',
    setting: 'weekend',
    coverPalette: { bg: '#1D1817', spine: '#110E0E', text: '#F4EAE6', accent: '#D8A85B' },
    pairing: {
      nailHex: '#3B2823',
      lipHex: '#63372F',
      metal: 'gold_18k',
      perfumeId: 'velvet_rose_oud',
    },
  },
  {
    id: 'lessons_chemistry',
    title: 'Lessons in Chemistry',
    author: 'Bonnie Garmus',
    year: 2022,
    pages: 400,
    readingHours: '7h',
    mood: 'ambition',
    setting: 'weekend',
    coverPalette: { bg: '#2C4960', spine: '#1B3142', text: '#FAF8F7', accent: '#E8A598' },
    pairing: {
      nailHex: '#A86470',
      lipHex: '#9E5B61',
      metal: 'silver_white_gold',
      perfumeId: 'sunlit_neroli_tea',
    },
  },
  {
    id: 'artists_way',
    title: 'The Artist’s Way',
    author: 'Julia Cameron',
    year: 1992,
    pages: 272,
    readingHours: '5h',
    mood: 'ambition',
    setting: 'cafe_15',
    coverPalette: { bg: '#F2EBE4', spine: '#7A4F3A', text: '#241B17', accent: '#C58C4D' },
    pairing: {
      nailHex: '#D8B5A8',
      lipHex: '#B6523E',
      metal: 'gold_18k',
      perfumeId: 'fig_cedar_riviera',
    },
  },
  {
    id: 'elegance_hedgehog',
    title: 'The Elegance of the Hedgehog',
    author: 'Muriel Barbery',
    year: 2006,
    pages: 336,
    readingHours: '6h',
    mood: 'elegance',
    setting: 'bedtime',
    coverPalette: { bg: '#5B2333', spine: '#3D1521', text: '#FAF6F4', accent: '#E3C58E' },
    pairing: {
      nailHex: '#5E182B',
      lipHex: '#5E182B',
      metal: 'gold_18k',
      perfumeId: 'velvet_rose_oud',
    },
  },
  {
    id: 'pride_prejudice',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    pages: 384,
    readingHours: '6.5h',
    mood: 'romance',
    setting: 'bedtime',
    coverPalette: { bg: '#E6ECE8', spine: '#4B6356', text: '#1D2922', accent: '#B89764' },
    pairing: {
      nailHex: '#EDE6E3',
      lipHex: '#D98E96',
      metal: 'silver_white_gold',
      perfumeId: 'peony_lychee_spark',
    },
  },
  {
    id: 'braiding_sweetgrass',
    title: 'Braiding Sweetgrass',
    author: 'Robin Wall Kimmerer',
    year: 2013,
    pages: 390,
    readingHours: '7h',
    mood: 'calm',
    setting: 'bedtime',
    coverPalette: { bg: '#314539', spine: '#202E26', text: '#F5F4EF', accent: '#C7AF7A' },
    pairing: {
      nailHex: '#D8B5A8',
      lipHex: '#9E5B61',
      metal: 'gold_18k',
      perfumeId: 'fig_cedar_riviera',
    },
  },
  {
    id: 'tomorrow_tomorrow',
    title: 'Tomorrow, and Tomorrow, and Tomorrow',
    author: 'Gabrielle Zevin',
    year: 2022,
    pages: 416,
    readingHours: '7.5h',
    mood: 'ambition',
    setting: 'weekend',
    coverPalette: { bg: '#F7EFE6', spine: '#8C3B4D', text: '#1E1818', accent: '#3F6584' },
    pairing: {
      nailHex: '#A86470',
      lipHex: '#9E5B61',
      metal: 'silver_white_gold',
      perfumeId: 'iris_suede_minimal',
    },
  },
  {
    id: 'letters_young_poet',
    title: 'Letters to a Young Poet',
    author: 'Rainer Maria Rilke',
    year: 1929,
    pages: 112,
    readingHours: '1.5h',
    mood: 'calm',
    setting: 'bedtime',
    coverPalette: { bg: '#EFE9E1', spine: '#473D38', text: '#241F1D', accent: '#9B7228' },
    pairing: {
      nailHex: '#EDE6E3',
      lipHex: '#9E5B61',
      metal: 'gold_18k',
      perfumeId: 'madagascar_vanilla_silk',
    },
  },
];
