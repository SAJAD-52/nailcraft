import {
  BookMood,
  BookSetting,
  PerfumeMoodChoice,
  PerfumeNoteChoice,
  PerfumeOccasionChoice,
  PerfumeSeasonChoice,
  PerfumeTrailChoice,
} from '../data/ritualCatalogs';

export interface PerfumeLocalizedDetail {
  name: string;
  familyLabel: string;
  tagline: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  layeringTip: string;
}

export interface BookLocalizedDetail {
  vibeTag: string;
  whyWomenLoveIt: string;
  ritualPairing: string;
  drinkPairing: string;
}

export interface RitualCopy {
  perfume: {
    title: string;
    subtitle: string;
    quizTab: string;
    wardrobeTab: string;
    stepOf: string;
    prevStep: string;
    resetQuiz: string;
    skipToResults: string;
    matchScoreLabel: string;
    pyramidTitle: string;
    topLabel: string;
    heartLabel: string;
    baseLabel: string;
    metricsTitle: string;
    longevityLabel: string;
    sillageLabel: string;
    warmthLabel: string;
    harmonyTitle: string;
    harmonySubtitle: string;
    applyHarmonyBtn: string;
    appliedHarmonyNotice: string;
    layeringTitle: string;
    runnersUpTitle: string;
    saveSignatureBtn: string;
    savedSignatureTag: string;
    exportCardBtn: string;
    questions: {
      mood: { prompt: string; options: Record<PerfumeMoodChoice, { label: string; hint: string }> };
      occasion: { prompt: string; options: Record<PerfumeOccasionChoice, { label: string; hint: string }> };
      season: { prompt: string; options: Record<PerfumeSeasonChoice, { label: string; hint: string }> };
      trail: { prompt: string; options: Record<PerfumeTrailChoice, { label: string; hint: string }> };
      note: { prompt: string; options: Record<PerfumeNoteChoice, { label: string; hint: string }> };
    };
    catalog: Record<string, PerfumeLocalizedDetail>;
  };
  books: {
    title: string;
    subtitle: string;
    allMoods: string;
    allSettings: string;
    surpriseMeBtn: string;
    savedShelfBtn: string;
    allCatalogBtn: string;
    saveToShelfBtn: string;
    savedOnShelfTag: string;
    scheduleReadingBtn: string;
    applyBookBeautyBtn: string;
    appliedBookBeautyNotice: string;
    whyLoveLabel: string;
    ritualLabel: string;
    drinkLabel: string;
    pagesLabel: string;
    emptyShelf: string;
    moods: Record<BookMood, string>;
    settings: Record<BookSetting, string>;
    catalog: Record<string, BookLocalizedDetail>;
  };
}
