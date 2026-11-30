import { LanguageCode } from '../types/studio';

export const LANGUAGE_META: Record<LanguageCode, { label: string; nativeLabel: string; dir: 'ltr' | 'rtl' }> = {
  en: { label: 'English', nativeLabel: 'EN', dir: 'ltr' },
  fr: { label: 'Français', nativeLabel: 'FR', dir: 'ltr' },
  es: { label: 'Español', nativeLabel: 'ES', dir: 'ltr' },
  de: { label: 'Deutsch', nativeLabel: 'DE', dir: 'ltr' },
  it: { label: 'Italiano', nativeLabel: 'IT', dir: 'ltr' },
  ar: { label: 'العربية', nativeLabel: 'AR', dir: 'rtl' },
};

export interface TranslationDict {
  appTagline: string;
  navStudio: string;
  navWardrobe: string;
  navPricing: string;
  navAccount: string;
  goPro: string;
  proActive: string;
  freePlan: string;
  freeUsesLeft: string;
  unlimited: string;
  proBadge: string;
  allNails: string;
  handCanvas: string;
  footCanvas: string;
  splitCanvas: string;
  fingers: {
    thumb: string;
    index: string;
    middle: string;
    ring: string;
    pinky: string;
  };
  toes: {
    big: string;
    second: string;
    middle: string;
    fourth: string;
    pinky: string;
  };
  shapes: {
    almond: string;
    coffin: string;
    square: string;
    oval: string;
    stiletto: string;
    squoval: string;
  };
  lengths: {
    short: string;
    medium: string;
    long: string;
    xl: string;
  };
  finishes: {
    glossy: string;
    matte: string;
    chrome: string;
    glitter: string;
  };
  frenchStyles: {
    none: string;
    classic: string;
    micro: string;
    deep_v: string;
    double: string;
  };
  tools: {
    basic_studio: { title: string; subtitle: string };
    care_timer: { title: string; subtitle: string };
    finish_mixer: { title: string; subtitle: string };
    brand_shades: { title: string; subtitle: string };
    moodboards: { title: string; subtitle: string };
    tech_card: { title: string; subtitle: string };
    mani_pedi: { title: string; subtitle: string };
    press_on_sizer: { title: string; subtitle: string };
    price_estimator: { title: string; subtitle: string };
    wardrobe_countdown: { title: string; subtitle: string };
  };
  basic: {
    skinTone: string;
    nailShape: string;
    nailLength: string;
    solidColor: string;
    customHex: string;
    selectionHint: string;
    resetHand: string;
  };
  timer: {
    title: string;
    subtitle: string;
    start: string;
    pause: string;
    reset: string;
    nextPhase: string;
    complete: string;
    phases: {
      buff: { name: string; tip: string };
      soak: { name: string; tip: string };
      push: { name: string; tip: string };
      hydrate: { name: string; tip: string };
    };
  };
  finishMixer: {
    finishLayer: string;
    chromeSheen: string;
    glitterDensity: string;
    frenchTip: string;
    tipColor: string;
    tipWidth: string;
    ombreBlend: string;
    ombreColor: string;
    ombreRatio: string;
    applyToCanvas: string;
  };
  brandShades: {
    searchPlaceholder: string;
    allBrands: string;
    applyShade: string;
    noMatches: string;
  };
  moodboards: {
    applyPreset: string;
    items: {
      wedding: { name: string; notes: string };
      summer: { name: string; notes: string };
      fall: { name: string; notes: string };
      office: { name: string; notes: string };
      holiday: { name: string; notes: string };
    };
  };
  techCard: {
    cardTitle: string;
    downloadPng: string;
    copySummary: string;
    copied: string;
    shapeLength: string;
    baseShade: string;
    finishSpec: string;
    accentFinger: string;
    refillTracker: string;
    lastSalonDate: string;
    cycleDays: string;
    nextRefillDue: string;
    daysRemaining: string;
    designSource: string;
    sourceLive: string;
    sourceWardrobeGroup: string;
    sourceMoodboardsGroup: string;
    cardScope: string;
    scopeHand: string;
    scopeFoot: string;
    scopeBoth: string;
    pedicureShade: string;
    pressOnSizes: string;
    generateCardForThis: string;
  };
  maniPedi: {
    viewMode: string;
    syncFromHand: string;
    toeShade: string;
    harmonyNote: string;
  };
  pressOn: {
    calibrateTitle: string;
    calibrateHint: string;
    cardWidthLabel: string;
    leftHand: string;
    rightHand: string;
    widthMm: string;
    sizeLabel: string;
    saveProfile: string;
    savedNotice: string;
  };
  estimator: {
    technique: string;
    techniques: {
      gel_polish: string;
      biab: string;
      gel_x: string;
      acrylic: string;
      dip_powder: string;
    };
    addOns: string;
    addonsList: {
      chrome: string;
      french: string;
      removal: string;
      nail_art: string;
      repair: string;
    };
    estimatedTotal: string;
    estimatedDuration: string;
    minutesUnit: string;
    calculateBtn: string;
  };
  wardrobe: {
    saveDesignTitle: string;
    designNamePlaceholder: string;
    occasionLabel: string;
    saveToWardrobe: string;
    savedLooks: string;
    loadLook: string;
    emptyWardrobe: string;
    eventCountdown: string;
    eventTitlePlaceholder: string;
    eventDateLabel: string;
    addEvent: string;
    daysUntil: string;
    bookSalonBy: string;
    emptyEvents: string;
  };
  upgradeModal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    limitReachedNotice: string;
    planName: string;
    perMonth: string;
    benefits: string[];
    checkoutCta: string;
    preparingCheckout: string;
    openStripeTab: string;
    waitingPayment: string;
    verifyNow: string;
    paymentNotCompleted: string;
    demoActivateCta: string;
    cancelAnytime: string;
    close: string;
    valueAnchor: string;
    proOnlyExportHint: string;
    paymentMethodsNote: string;
    comparisonFreeLabel: string;
    comparisonFreeValue: string;
    comparisonProLabel: string;
    comparisonProValue: string;
  };
  accountModal: {
    title: string;
    subtitle: string;
    brandNameLabel: string;
    signInTab: string;
    registerTab: string;
    displayNamePlaceholder: string;
    signInEmail: string;
    signInPassword: string;
    signInBtn: string;
    registerBtn: string;
    signOutBtn: string;
    upgradeNowBtn: string;
    authSuccess: string;
    checkEmailNotice: string;
    demoAccountHint: string;
    trialStatusTitle: string;
    resetTrialsBtn: string;
    supabaseStatus: string;
    stripeStatus: string;
    connected: string;
    localDemoMode: string;
  };
  pwa: {
    installApp: string;
    installIos: string;
    iosTitle: string;
    iosSteps: string;
    offlineBanner: string;
    close: string;
  };
  customPhoto: {
    studioModel: string;
    myPhoto: string;
    uploadOrEdit: string;
    emptyHandTitle: string;
    emptyFootTitle: string;
    emptyHint: string;
    uploadBtn: string;
    modalTitle: string;
    modalSubtitle: string;
    handTab: string;
    footTab: string;
    choosePhoto: string;
    takePhoto: string;
    guideHint: string;
    toggleGuide: string;
    photoZoom: string;
    photoRotate: string;
    selectedNailLabel: string;
    nailSize: string;
    nailTilt: string;
    dragHint: string;
    resetTemplate: string;
    removePhoto: string;
    saveAndUse: string;
    saving: string;
    savedCloud: string;
    savedLocal: string;
  };
}
