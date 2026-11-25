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

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    appTagline: 'Interactive Nail Atelier',
    navStudio: 'Studio',
    navWardrobe: 'Wardrobe',
    navPricing: 'Pro Plan',
    navAccount: 'Account',
    goPro: 'Go Pro',
    proActive: 'Pro Active',
    freePlan: 'Free Plan',
    freeUsesLeft: 'free uses left',
    unlimited: 'Unlimited',
    proBadge: 'Pro',
    allNails: 'All Nails',
    handCanvas: 'Hand',
    footCanvas: 'Pedicure',
    splitCanvas: 'Mani + Pedi',
    fingers: { thumb: 'Thumb', index: 'Index', middle: 'Middle', ring: 'Ring', pinky: 'Pinky' },
    toes: { big: 'Big Toe', second: '2nd Toe', middle: '3rd Toe', fourth: '4th Toe', pinky: 'Pinky Toe' },
    shapes: { almond: 'Almond', coffin: 'Coffin', square: 'Square', oval: 'Oval', stiletto: 'Stiletto', squoval: 'Squoval' },
    lengths: { short: 'Short', medium: 'Medium', long: 'Long', xl: 'Extra Long' },
    finishes: { glossy: 'High Gloss', matte: 'Velvet Matte', chrome: 'Mirror Chrome', glitter: 'Fine Glitter' },
    frenchStyles: { none: 'Solid Full', classic: 'Classic French', micro: 'Micro French', deep_v: 'Deep V-Tip', double: 'Double Line' },
    tools: {
      basic_studio: { title: 'Hand & Shape', subtitle: 'Shapes, lengths, skin tones & solids' },
      care_timer: { title: 'Care & Removal', subtitle: 'Guided soak-off & hydration timer' },
      finish_mixer: { title: 'Finish Mixer', subtitle: 'Chrome, matte, glitter, French & ombre' },
      brand_shades: { title: 'Brand Shades', subtitle: 'OPI, DND, Gelish & CND catalog' },
      moodboards: { title: 'Moodboards', subtitle: 'Curated seasonal & occasion capsules' },
      tech_card: { title: 'Salon Tech Card', subtitle: 'Exportable spec card & refill tracker' },
      mani_pedi: { title: 'Mani-Pedi Harmony', subtitle: 'Split hand & foot studio canvas' },
      press_on_sizer: { title: 'Press-On Sizer', subtitle: 'Calibrated ruler & 10-nail profile' },
      price_estimator: { title: 'Price & Time', subtitle: 'Salon quote & duration estimator' },
      wardrobe_countdown: { title: 'Wardrobe & Events', subtitle: 'Save looks & track event countdowns' },
    },
    basic: {
      skinTone: 'Skin Tone',
      nailShape: 'Nail Shape',
      nailLength: 'Length',
      solidColor: 'Essential Shades',
      customHex: 'Custom Color',
      selectionHint: 'Tap any nail on the canvas to customize individually, or edit all at once.',
      resetHand: 'Reset Canvas',
    },
    timer: {
      title: 'Safe Gel Removal & Care Guide',
      subtitle: 'Protect your natural nail plate with paced soaking and hydration.',
      start: 'Start Timer',
      pause: 'Pause',
      reset: 'Reset',
      nextPhase: 'Next Step',
      complete: 'Removal & hydration routine complete',
      phases: {
        buff: { name: '01. Break Top Seal', tip: 'Gently file only the glossy top coat with a 180-grit buffer.' },
        soak: { name: '02. Acetone Foil Wrap', tip: 'Place 100% acetone cotton pads over each nail and wrap snugly in foil.' },
        push: { name: '03. Gentle Orangewood Push', tip: 'Slide softened gel off lightly with a wooden stick—never force or scrape.' },
        hydrate: { name: '04. Cuticle & Jojoba Recovery', tip: 'Massage warm jojoba or vitamin E oil into the nail bed and cuticles.' },
      },
    },
    finishMixer: {
      finishLayer: 'Surface Finish',
      chromeSheen: 'Chrome Mirror Sheen',
      glitterDensity: 'Glitter Shimmer Density',
      frenchTip: 'French Tip Architecture',
      tipColor: 'Tip Shade',
      tipWidth: 'Tip Depth',
      ombreBlend: 'Ombre / Baby Boomer Blend',
      ombreColor: 'Fade Shade',
      ombreRatio: 'Blend Ratio',
      applyToCanvas: 'Apply Finish Mix',
    },
    brandShades: {
      searchPlaceholder: 'Search shade name or code (e.g. Bubble Bath, 868)...',
      allBrands: 'All',
      applyShade: 'Apply Shade',
      noMatches: 'No shades matched your search.',
    },
    moodboards: {
      applyPreset: 'Apply Capsule to Canvas',
      items: {
        wedding: { name: 'Bridal Pearl Silk', notes: 'Pair with champagne satin, freshwater pearls, and warm gold bands.' },
        summer: { name: 'Riviera Sorbet', notes: 'Sun-kissed peach ombre with coral glazed accents for linen resort wear.' },
        fall: { name: 'Espresso & Cherry Velvet', notes: 'Rich cherry mocha paired with matte almond negative-space V-tips.' },
        office: { name: 'Quiet Luxury Neutral', notes: 'Sheer milky-taupe micro French tailored for cashmere & structured tailoring.' },
        holiday: { name: 'Rouge & Champagne Gala', notes: 'High-gloss crimson lacquer balanced by fine champagne glitter on the ring finger.' },
      },
    },
    techCard: {
      cardTitle: 'Salon Specification Card',
      downloadPng: 'Export PNG Card',
      copySummary: 'Copy Text Spec',
      copied: 'Copied to clipboard',
      shapeLength: 'Shape & Length',
      baseShade: 'Primary Shade',
      finishSpec: 'Finish & Art',
      accentFinger: 'Accent Nail',
      refillTracker: 'Refill & Maintenance Tracker',
      lastSalonDate: 'Last Appointment Date',
      cycleDays: 'Refill Cycle',
      nextRefillDue: 'Next Recommended Refill',
      daysRemaining: 'days left',
      designSource: 'Design to Generate Card For',
      sourceLive: 'Current Studio Canvas',
      sourceWardrobeGroup: 'Saved Wardrobe Looks',
      sourceMoodboardsGroup: 'Curated Moodboards',
      cardScope: 'Card Scope',
      scopeHand: 'Manicure',
      scopeFoot: 'Pedicure',
      scopeBoth: 'Mani + Pedi',
      pedicureShade: 'Pedicure Shade',
      pressOnSizes: 'Include Press-On Sizes',
      generateCardForThis: 'Salon Card for This Design',
    },
    maniPedi: {
      viewMode: 'Canvas View',
      syncFromHand: 'Match Manicure Shade',
      toeShade: 'Pedicure Polish Shade',
      harmonyNote: 'Preview how your hand manicure and pedicure tones harmonize side by side.',
    },
    pressOn: {
      calibrateTitle: '1. Calibrate Screen Scale',
      calibrateHint: 'Hold a standard bank card (85.6 mm wide) against your screen and drag until the frame matches its exact width.',
      cardWidthLabel: '85.6 mm Standard Card',
      leftHand: 'Left Hand',
      rightHand: 'Right Hand',
      widthMm: 'Width (mm)',
      sizeLabel: 'Size',
      saveProfile: 'Save 10-Nail Profile',
      savedNotice: 'Size profile saved',
    },
    estimator: {
      technique: 'Service Technique',
      techniques: {
        gel_polish: 'Soft Gel Polish',
        biab: 'BIAB / Builder Gel Overlay',
        gel_x: 'Gel-X Soft Extensions',
        acrylic: 'Sculpted Acrylic',
        dip_powder: 'Dip Powder Manicure',
      },
      addOns: 'Finishes & Add-Ons',
      addonsList: {
        chrome: 'Glazed / Mirror Chrome',
        french: 'Hand-Painted French Tips',
        removal: 'Previous Gel Soak-Off',
        nail_art: 'Custom Accent Nail Art',
        repair: 'Single Nail Repair',
      },
      estimatedTotal: 'Estimated Salon Range',
      estimatedDuration: 'Chair Time',
      minutesUnit: 'min',
      calculateBtn: 'Generate Estimate',
    },
    wardrobe: {
      saveDesignTitle: 'Save Current Design',
      designNamePlaceholder: 'e.g. Paris Bridal Micro French',
      occasionLabel: 'Occasion',
      saveToWardrobe: 'Save to Wardrobe',
      savedLooks: 'Saved Nail Wardrobe',
      loadLook: 'Load to Canvas',
      emptyWardrobe: 'No saved designs yet. Create a look and save it here.',
      eventCountdown: 'Event Nail Countdown',
      eventTitlePlaceholder: 'e.g. Sister Wedding, Amalfi Trip',
      eventDateLabel: 'Event Date',
      addEvent: 'Add Countdown',
      daysUntil: 'days away',
      bookSalonBy: 'Ideal salon date',
      emptyEvents: 'Add an upcoming event to calculate your ideal salon booking date.',
    },
    upgradeModal: {
      eyebrow: 'NailCraft Studio Pro',
      title: 'Unlock Every Atelier Tool Without Limits',
      subtitle: 'One simple membership for unlimited finishes, brand catalogs, salon tech cards, and cloud wardrobe sync.',
      limitReachedNotice: 'You used your free preview — unlock unlimited access to keep designing & exporting.',
      planName: 'All-Access Monthly',
      perMonth: '/ month',
      benefits: [
        'Unlimited Multi-Layer Finish Mixer (Chrome, Matte, Glitter, French, Ombre)',
        'Full OPI, DND, Gelish & CND Brand Shade Catalog',
        'Exportable HD PNG Salon Tech Cards & Refill Reminders',
        'Mani-Pedi Harmony Canvas & Calibrated Press-On Sizer',
        'Unlimited Cloud Wardrobe Saves & Event Countdowns',
      ],
      checkoutCta: 'Unlock Pro Instantly',
      preparingCheckout: 'Creating Stripe session...',
      openStripeTab: 'Open Stripe Payment Page',
      waitingPayment: 'Complete payment in the new tab—this studio updates automatically.',
      verifyNow: 'Verify Payment Status',
      paymentNotCompleted: 'Payment is not marked complete yet. Finish checkout in the Stripe tab, then click verify.',
      demoActivateCta: 'Activate Instant Demo Pro',
      cancelAnytime: 'Cancel anytime in 1 click · Syncs across web, iOS & Android',
      close: 'Maybe later',
      valueAnchor: 'One wrong salon shade costs €50+. Pro pays for itself before your first appointment.',
      proOnlyExportHint: 'HD Salon Tech Card PNG export & copy are included in Pro.',
      paymentMethodsNote: 'Apple Pay · Google Pay · Card · Instant Stripe Activation',
      comparisonFreeLabel: 'Free Studio',
      comparisonFreeValue: 'Basic shapes & 1 preview',
      comparisonProLabel: 'Pro Atelier',
      comparisonProValue: 'Unlimited + HD Salon Cards',
    },
    accountModal: {
      title: 'Studio Account & Sync',
      subtitle: 'Create an account, customize your studio name, and manage your Pro plan.',
      brandNameLabel: 'Studio Display Name',
      signInTab: 'Sign In',
      registerTab: 'Create Account',
      displayNamePlaceholder: 'Full Name (e.g. Nadia)',
      signInEmail: 'Email Address',
      signInPassword: 'Password (min 6 characters)',
      signInBtn: 'Sign In',
      registerBtn: 'Create Studio Account',
      signOutBtn: 'Sign Out',
      upgradeNowBtn: 'Upgrade to Pro',
      authSuccess: 'Account signed in and active.',
      checkEmailNotice: 'Check your email inbox to confirm your registration.',
      demoAccountHint: 'Server account & Stripe billing active. Connect Supabase keys to sync across external devices.',
      trialStatusTitle: 'Pro Feature Trial Allowance',
      resetTrialsBtn: 'Reset 2-Use Demo Trials',
      supabaseStatus: 'Cloud Database',
      stripeStatus: 'Billing Provider',
      connected: 'Connected',
      localDemoMode: 'Server Local',
    },
    pwa: {
      installApp: 'Install App',
      installIos: 'Install iOS',
      iosTitle: 'Install NailCraft Studio on iPhone',
      iosSteps: 'Tap the Share button in Safari, then choose "Add to Home Screen" for full-screen studio access.',
      offlineBanner: 'Offline mode — your saved designs remain available.',
      close: 'Close',
    },
    customPhoto: {
      studioModel: 'Studio Model',
      myPhoto: 'My Photo',
      uploadOrEdit: 'My Hand / Foot Photo',
      emptyHandTitle: 'Add your bare-nail hand photo',
      emptyFootTitle: 'Add your bare-nail foot photo',
      emptyHint: 'Upload a top-down photo of your bare hand or foot and fit it into the preset template to try any design directly on yourself.',
      uploadBtn: 'Upload & Fit Photo',
      modalTitle: 'Your Hand & Foot Photo Template',
      modalSubtitle: 'Upload a bare-nail photo, align it inside the preset silhouette, and fine-tune each nail.',
      handTab: 'Hand Photo',
      footTab: 'Foot Photo',
      choosePhoto: 'Choose Photo',
      takePhoto: 'Use Camera',
      guideHint: 'Place your hand or foot flat with bare nails pointing straight up, then drag the photo or nail markers to align.',
      toggleGuide: 'Template Guide',
      photoZoom: 'Photo Zoom',
      photoRotate: 'Photo Rotation',
      selectedNailLabel: 'Adjusting Nail',
      nailSize: 'Nail Size',
      nailTilt: 'Nail Angle',
      dragHint: 'Drag the background photo to move it, or drag any nail directly to its exact cuticle.',
      resetTemplate: 'Reset Template',
      removePhoto: 'Remove Photo',
      saveAndUse: 'Save & Use in Studio',
      saving: 'Saving...',
      savedCloud: 'Saved to your Supabase account.',
      savedLocal: 'Saved on this device (sign in to sync to cloud).',
    },
  },
  fr: {
    appTagline: 'Atelier Ongles Interactif',
    navStudio: 'Atelier',
    navWardrobe: 'Garde-robe',
    navPricing: 'Offre Pro',
    navAccount: 'Compte',
    goPro: 'Passer Pro',
    proActive: 'Pro Actif',
    freePlan: 'Gratuit',
    freeUsesLeft: 'essais restants',
    unlimited: 'Illimité',
    proBadge: 'Pro',
    allNails: 'Tous les ongles',
    handCanvas: 'Main',
    footCanvas: 'Pédicure',
    splitCanvas: 'Mani + Pédi',
    fingers: { thumb: 'Pouce', index: 'Index', middle: 'Majeur', ring: 'Annulaire', pinky: 'Auriculaire' },
    toes: { big: 'Gros orteil', second: '2e orteil', middle: '3e orteil', fourth: '4e orteil', pinky: 'Petit orteil' },
    shapes: { almond: 'Amande', coffin: 'Ballerine', square: 'Carré', oval: 'Ovale', stiletto: 'Stiletto', squoval: 'Carré arrondi' },
    lengths: { short: 'Court', medium: 'Moyen', long: 'Long', xl: 'Très long' },
    finishes: { glossy: 'Ultra Brillant', matte: 'Mat Velours', chrome: 'Chrome Miroir', glitter: 'Paillettes Fines' },
    frenchStyles: { none: 'Couleur Unie', classic: 'French Classique', micro: 'Micro French', deep_v: 'French en V', double: 'Double Trait' },
    tools: {
      basic_studio: { title: 'Main & Forme', subtitle: 'Formes, longueurs, carnations & teintes' },
      care_timer: { title: 'Soin & Dépose', subtitle: 'Minuteur guidé dépose douce & soin' },
      finish_mixer: { title: 'Mixeur Finitions', subtitle: 'Chrome, mat, paillettes, French & ombré' },
      brand_shades: { title: 'Nuancier Marques', subtitle: 'Catalogue OPI, DND, Gelish & CND' },
      moodboards: { title: 'Moodboards', subtitle: 'Capsules par occasion & saison' },
      tech_card: { title: 'Fiche Salon', subtitle: 'Fiche technique exportable & remplissage' },
      mani_pedi: { title: 'Harmonie Mani-Pédi', subtitle: 'Studio double main & pied' },
      press_on_sizer: { title: 'Guide Press-On', subtitle: 'Règle calibrée & profil 10 ongles' },
      price_estimator: { title: 'Tarif & Durée', subtitle: 'Estimation salon en devise locale' },
      wardrobe_countdown: { title: 'Garde-robe & Événements', subtitle: 'Sauvegardes & compte à rebours' },
    },
    basic: {
      skinTone: 'Carnation',
      nailShape: 'Forme',
      nailLength: 'Longueur',
      solidColor: 'Teintes Essentielles',
      customHex: 'Couleur Libre',
      selectionHint: 'Touchez un ongle pour le personnaliser seul ou modifiez toute la main.',
      resetHand: 'Réinitialiser',
    },
    timer: {
      title: 'Guide Dépose Douce & Soin',
      subtitle: 'Préservez la kératine naturelle avec des temps de pose maîtrisés.',
      start: 'Démarrer',
      pause: 'Pause',
      reset: 'Réinitialiser',
      nextPhase: 'Étape suivante',
      complete: 'Routine de dépose et d’hydratation terminée',
      phases: {
        buff: { name: '01. Casser le Top Coat', tip: 'Polissez uniquement la couche brillante avec une lime douce 180.' },
        soak: { name: '02. Papillotes Acétone', tip: 'Appliquez un coton imbibé d’acétone pure sous papier aluminium.' },
        push: { name: '03. Retrait au Bâtonnet', tip: 'Poussez délicatement le gel ramolli sans jamais gratter l’ongle.' },
        hydrate: { name: '04. Huile Cuticules', tip: 'Massez avec de l’huile de jojoba ou vitamine E pour nourrir la matrice.' },
      },
    },
    finishMixer: {
      finishLayer: 'Finition de Surface',
      chromeSheen: 'Éclat Chrome Miroir',
      glitterDensity: 'Densité Paillettes',
      frenchTip: 'Style French',
      tipColor: 'Teinte Pointe',
      tipWidth: 'Largeur Pointe',
      ombreBlend: 'Dégradé Baby Boomer / Ombré',
      ombreColor: 'Teinte Dégradée',
      ombreRatio: 'Ratio de fondu',
      applyToCanvas: 'Appliquer le Mix',
    },
    brandShades: {
      searchPlaceholder: 'Rechercher une teinte ou un code (ex: Bubble Bath, 868)...',
      allBrands: 'Toutes',
      applyShade: 'Appliquer',
      noMatches: 'Aucune teinte ne correspond à votre recherche.',
    },
    moodboards: {
      applyPreset: 'Appliquer la Capsule',
      items: {
        wedding: { name: 'Soie Perlée Mariage', notes: 'Parfait avec du satin champagne, des perles d’eau douce et l’or chaud.' },
        summer: { name: 'Sorbet Riviera', notes: 'Dégradé pêche solaire et accent corail nacré pour vos tenues d’été.' },
        fall: { name: 'Velours Cerise & Moka', notes: 'Moka cerise intense associé à une French en V mate sur l’annulaire.' },
        office: { name: 'Neutre Luxe Discret', notes: 'Micro French taupe laiteux pensée pour le tailleur et le cachemire.' },
        holiday: { name: 'Gala Rouge & Champagne', notes: 'Laque carmin miroir équilibrée par des paillettes champagne.' },
      },
    },
    techCard: {
      cardTitle: 'Fiche Technique Salon',
      downloadPng: 'Exporter en PNG',
      copySummary: 'Copier le résumé',
      copied: 'Copié dans le presse-papiers',
      shapeLength: 'Forme & Longueur',
      baseShade: 'Teinte Principale',
      finishSpec: 'Finition & Art',
      accentFinger: 'Ongle Accent',
      refillTracker: 'Suivi Remplissage',
      lastSalonDate: 'Dernier rendez-vous',
      cycleDays: 'Cycle de pose',
      nextRefillDue: 'Prochain remplissage conseillé',
      daysRemaining: 'jours restants',
      designSource: 'Design pour la fiche',
      sourceLive: 'Atelier en direct (Actuel)',
      sourceWardrobeGroup: 'Garde-robe enregistrée',
      sourceMoodboardsGroup: 'Moodboards',
      cardScope: 'Périmètre de la fiche',
      scopeHand: 'Manucure',
      scopeFoot: 'Pédicure',
      scopeBoth: 'Mani + Pédi',
      pedicureShade: 'Teinte Pédicure',
      pressOnSizes: 'Inclure tailles Press-On',
      generateCardForThis: 'Fiche salon pour ce design',
    },
    maniPedi: {
      viewMode: 'Vue Studio',
      syncFromHand: 'Assortir à la Manucure',
      toeShade: 'Teinte Pédicure',
      harmonyNote: 'Visualisez l’harmonie entre votre manucure et votre pédicure en direct.',
    },
    pressOn: {
      calibrateTitle: '1. Calibrer l’écran',
      calibrateHint: 'Placez une carte bancaire (85,6 mm) contre l’écran et ajustez le curseur jusqu’à obtenir la taille exacte.',
      cardWidthLabel: 'Carte standard 85,6 mm',
      leftHand: 'Main Gauche',
      rightHand: 'Main Droite',
      widthMm: 'Largeur (mm)',
      sizeLabel: 'Taille',
      saveProfile: 'Enregistrer le Profil',
      savedNotice: 'Profil enregistré',
    },
    estimator: {
      technique: 'Technique',
      techniques: {
        gel_polish: 'Vernis Semi-Permanent',
        biab: 'Gainage BIAB / Builder Gel',
        gel_x: 'Extensions Gel-X',
        acrylic: 'Résine / Acrylique Sculpté',
        dip_powder: 'Dip Powder',
      },
      addOns: 'Finitions & Options',
      addonsList: {
        chrome: 'Effet Chrome / Glazed',
        french: 'French Manucure Dessinée',
        removal: 'Dépose Ancien Gel',
        nail_art: 'Nail Art sur Ongles Accents',
        repair: 'Réparation d’un ongle',
      },
      estimatedTotal: 'Fourchette Estimée',
      estimatedDuration: 'Temps en salon',
      minutesUnit: 'min',
      calculateBtn: 'Calculer le Devis',
    },
    wardrobe: {
      saveDesignTitle: 'Sauvegarder la Création',
      designNamePlaceholder: 'ex: Micro French Mariage Paris',
      occasionLabel: 'Occasion',
      saveToWardrobe: 'Enregistrer',
      savedLooks: 'Garde-robe d’Ongles',
      loadLook: 'Charger',
      emptyWardrobe: 'Aucune création enregistrée pour le moment.',
      eventCountdown: 'Compte à Rebours Événement',
      eventTitlePlaceholder: 'ex: Mariage d’Amira, Vacances',
      eventDateLabel: 'Date de l’événement',
      addEvent: 'Ajouter',
      daysUntil: 'jours restants',
      bookSalonBy: 'Date salon idéale',
      emptyEvents: 'Ajoutez un événement pour calculer la date idéale de votre rendez-vous.',
    },
    upgradeModal: {
      eyebrow: 'NailCraft Studio Pro',
      title: 'Libérez Tout l’Atelier Sans Limite',
      subtitle: 'Un abonnement unique pour toutes les finitions, nuanciers de marques, fiches salon et synchronisation cloud.',
      limitReachedNotice: 'Votre aperçu gratuit est terminé — débloquez l’accès illimité pour exporter et continuer.',
      planName: 'Accès Intégral Mensuel',
      perMonth: '/ mois',
      benefits: [
        'Mixeur de finitions illimité (Chrome, Mat, Paillettes, French, Ombré)',
        'Nuancier complet OPI, DND, Gelish & CND avec codes réels',
        'Fiches techniques salon HD en PNG & rappels remplissage',
        'Studio Harmonie Mani-Pédi & Guide de tailles Press-On calibré',
        'Garde-robe cloud illimitée & comptes à rebours d’événements',
      ],
      checkoutCta: 'Débloquer Pro Maintenant',
      preparingCheckout: 'Création de la session Stripe...',
      openStripeTab: 'Ouvrir la page de paiement Stripe',
      waitingPayment: 'Finalisez le paiement dans le nouvel onglet — le studio se met à jour automatiquement.',
      verifyNow: 'Vérifier le paiement',
      paymentNotCompleted: 'Le paiement n’est pas encore confirmé. Finalisez dans l’onglet Stripe puis vérifiez.',
      demoActivateCta: 'Activer Pro Démo Instantané',
      cancelAnytime: 'Résiliable en 1 clic · Web, iOS & Android',
      close: 'Plus tard',
      valueAnchor: 'Une mauvaise couleur en salon coûte 50 €+. Pro est rentabilisé dès le 1er rendez-vous.',
      proOnlyExportHint: 'L’export PNG haute définition et la copie de la fiche salon sont réservés aux membres Pro.',
      paymentMethodsNote: 'Apple Pay · Google Pay · Carte Bancaire · Activation Stripe immédiate',
      comparisonFreeLabel: 'Gratuit',
      comparisonFreeValue: 'Formes de base & 1 essai',
      comparisonProLabel: 'Pro Atelier',
      comparisonProValue: 'Illimité + Fiches Salon HD',
    },
    accountModal: {
      title: 'Compte & Synchronisation',
      subtitle: 'Créez un compte, personnalisez votre atelier et gérez votre offre Pro.',
      brandNameLabel: 'Nom de l’Atelier',
      signInTab: 'Connexion',
      registerTab: 'Créer un compte',
      displayNamePlaceholder: 'Prénom ou nom complet',
      signInEmail: 'Adresse e-mail',
      signInPassword: 'Mot de passe (6 caractères min.)',
      signInBtn: 'Se connecter',
      registerBtn: 'Créer mon compte',
      signOutBtn: 'Déconnexion',
      upgradeNowBtn: 'Passer à l’offre Pro',
      authSuccess: 'Compte connecté et actif.',
      checkEmailNotice: 'Vérifiez votre boîte mail pour confirmer votre inscription.',
      demoAccountHint: 'Compte serveur et paiement Stripe actifs. Ajoutez vos clés Supabase pour la synchro externe.',
      trialStatusTitle: 'Crédits d’essai Pro',
      resetTrialsBtn: 'Réinitialiser les 2 essais démo',
      supabaseStatus: 'Base Cloud',
      stripeStatus: 'Paiement',
      connected: 'Connecté',
      localDemoMode: 'Serveur Local',
    },
    pwa: {
      installApp: 'Installer',
      installIos: 'Installer iOS',
      iosTitle: 'Installer NailCraft Studio sur iPhone',
      iosSteps: 'Touchez Partager dans Safari puis « Sur l’écran d’accueil » pour profiter du mode plein écran.',
      offlineBanner: 'Mode hors ligne — vos créations sauvegardées restent accessibles.',
      close: 'Fermer',
    },
    customPhoto: {
      studioModel: 'Modèle Studio',
      myPhoto: 'Ma Photo',
      uploadOrEdit: 'Photo Main / Pied',
      emptyHandTitle: 'Ajoutez votre main sans vernis',
      emptyFootTitle: 'Ajoutez votre pied sans vernis',
      emptyHint: 'Importez une photo de votre main ou pied nu(e) et placez-la dans le gabarit prédéfini pour simuler chaque pose sur vous.',
      uploadBtn: 'Importer et ajuster',
      modalTitle: 'Gabarit Photo Main & Pied',
      modalSubtitle: 'Importez une photo sans ongles artificiels, alignez-la dans le gabarit et ajustez chaque ongle.',
      handTab: 'Photo Main',
      footTab: 'Photo Pied',
      choosePhoto: 'Choisir une photo',
      takePhoto: 'Appareil photo',
      guideHint: 'Posez votre main ou pied à plat, doigts vers le haut, puis faites glisser la photo ou chaque ongle.',
      toggleGuide: 'Guide gabarit',
      photoZoom: 'Zoom photo',
      photoRotate: 'Rotation photo',
      selectedNailLabel: 'Ongle sélectionné',
      nailSize: 'Taille ongle',
      nailTilt: 'Inclinaison',
      dragHint: 'Faites glisser la photo ou déplacez directement chaque ongle sur votre cuticule.',
      resetTemplate: 'Réinitialiser',
      removePhoto: 'Supprimer',
      saveAndUse: 'Enregistrer et utiliser',
      saving: 'Enregistrement...',
      savedCloud: 'Enregistré dans votre compte Supabase.',
      savedLocal: 'Enregistré localement (connectez-vous pour synchroniser).',
    },
  },
  es: {
    appTagline: 'Estudio Interactivo de Uñas',
    navStudio: 'Estudio',
    navWardrobe: 'Colección',
    navPricing: 'Plan Pro',
    navAccount: 'Cuenta',
    goPro: 'Hazte Pro',
    proActive: 'Pro Activo',
    freePlan: 'Gratis',
    freeUsesLeft: 'usos gratis',
    unlimited: 'Ilimitado',
    proBadge: 'Pro',
    allNails: 'Todas las uñas',
    handCanvas: 'Mano',
    footCanvas: 'Pedicura',
    splitCanvas: 'Mani + Pedi',
    fingers: { thumb: 'Pulgar', index: 'Índice', middle: 'Medio', ring: 'Anular', pinky: 'Meñique' },
    toes: { big: 'Dedo gordo', second: '2º dedo', middle: '3º dedo', fourth: '4º dedo', pinky: 'Meñique' },
    shapes: { almond: 'Almendra', coffin: 'Bailarina', square: 'Cuadrada', oval: 'Ovalada', stiletto: 'Stiletto', squoval: 'Cuadrada suave' },
    lengths: { short: 'Corta', medium: 'Media', long: 'Larga', xl: 'Extra Larga' },
    finishes: { glossy: 'Brillo Gel', matte: 'Mate Terciopelo', chrome: 'Cromo Espejo', glitter: 'Glitter Fino' },
    frenchStyles: { none: 'Color Sólido', classic: 'Francesa Clásica', micro: 'Micro Francesa', deep_v: 'Francesa en V', double: 'Doble Línea' },
    tools: {
      basic_studio: { title: 'Mano y Forma', subtitle: 'Formas, largos, tonos de piel y sólidos' },
      care_timer: { title: 'Cuidado y Retiro', subtitle: 'Temporizador guiado de retiro seguro' },
      finish_mixer: { title: 'Mezclador Acabados', subtitle: 'Cromo, mate, glitter, francesa y ombré' },
      brand_shades: { title: 'Tonos de Marca', subtitle: 'Catálogo OPI, DND, Gelish y CND' },
      moodboards: { title: 'Moodboards', subtitle: 'Cápsulas para eventos y temporadas' },
      tech_card: { title: 'Ficha de Salón', subtitle: 'Tarjeta exportable y recordatorio de retoque' },
      mani_pedi: { title: 'Armonía Mani-Pedi', subtitle: 'Lienzo dividido mano y pie' },
      press_on_sizer: { title: 'Medidor Press-On', subtitle: 'Regla calibrada y perfil 10 uñas' },
      price_estimator: { title: 'Precio y Tiempo', subtitle: 'Estimador de salón en tu moneda' },
      wardrobe_countdown: { title: 'Colección y Eventos', subtitle: 'Guarda diseños y cuenta regresiva' },
    },
    basic: {
      skinTone: 'Tono de Piel',
      nailShape: 'Forma',
      nailLength: 'Largo',
      solidColor: 'Tonos Esenciales',
      customHex: 'Color Libre',
      selectionHint: 'Toca cualquier uña en el lienzo para editarla sola o aplica a todas.',
      resetHand: 'Restablecer',
    },
    timer: {
      title: 'Guía Segura de Retiro y Cuidado',
      subtitle: 'Cuida tu uña natural con tiempos suaves de remojo e hidratación.',
      start: 'Iniciar',
      pause: 'Pausar',
      reset: 'Reiniciar',
      nextPhase: 'Siguiente paso',
      complete: 'Rutina de retiro e hidratación completa',
      phases: {
        buff: { name: '01. Limar el Brillo', tip: 'Retira suavemente solo el brillo del top coat con una lima 180.' },
        soak: { name: '02. Envoltura con Acetona', tip: 'Coloca algodón con acetona pura y envuelve firmemente en aluminio.' },
        push: { name: '03. Retiro con Naranjo', tip: 'Desliza el gel ablandado suavemente con palito de naranjo sin raspar.' },
        hydrate: { name: '04. Aceite de Cutículas', tip: 'Masajea aceite de jojoba o vitamina E sobre cutículas y placa.' },
      },
    },
    finishMixer: {
      finishLayer: 'Acabado Superficial',
      chromeSheen: 'Brillo Cromo Espejo',
      glitterDensity: 'Densidad de Glitter',
      frenchTip: 'Diseño Francesa',
      tipColor: 'Color de Punta',
      tipWidth: 'Grosor de Punta',
      ombreBlend: 'Degradado Ombré / Baby Boomer',
      ombreColor: 'Color Degradado',
      ombreRatio: 'Proporción',
      applyToCanvas: 'Aplicar Acabado',
    },
    brandShades: {
      searchPlaceholder: 'Busca tono o código (ej. Bubble Bath, 868)...',
      allBrands: 'Todas',
      applyShade: 'Aplicar Tono',
      noMatches: 'No hay tonos que coincidan.',
    },
    moodboards: {
      applyPreset: 'Aplicar Cápsula al Lienzo',
      items: {
        wedding: { name: 'Perla Nupcial Seda', notes: 'Ideal con satén champán, perlas naturales y joyería dorada.' },
        summer: { name: 'Sorbete Riviera', notes: 'Degradado durazno con acento coral glaseado para días de sol.' },
        fall: { name: 'Cereza y Moka Mate', notes: 'Moka cereza intenso combinado con punta V mate en el dedo medio.' },
        office: { name: 'Neutro Lujo Discreto', notes: 'Micro francesa topo lechosa perfecta para sastrería elegante.' },
        holiday: { name: 'Gala Carmesí y Champán', notes: 'Rojo clásico brillante equilibrado con glitter champán en el anular.' },
      },
    },
    techCard: {
      cardTitle: 'Ficha Técnica para Salón',
      downloadPng: 'Exportar PNG',
      copySummary: 'Copiar Resumen',
      copied: 'Copiado al portapapeles',
      shapeLength: 'Forma y Largo',
      baseShade: 'Tono Base',
      finishSpec: 'Acabado y Arte',
      accentFinger: 'Uña Acento',
      refillTracker: 'Control de Retoque',
      lastSalonDate: 'Última cita',
      cycleDays: 'Ciclo de retoque',
      nextRefillDue: 'Próximo retoque sugerido',
      daysRemaining: 'días restantes',
      designSource: 'Diseño para generar ficha',
      sourceLive: 'Lienzo actual del estudio',
      sourceWardrobeGroup: 'Diseños guardados',
      sourceMoodboardsGroup: 'Moodboards',
      cardScope: 'Alcance de la ficha',
      scopeHand: 'Manicura',
      scopeFoot: 'Pedicura',
      scopeBoth: 'Mani + Pedi',
      pedicureShade: 'Tono Pedicura',
      pressOnSizes: 'Incluir tallas Press-On',
      generateCardForThis: 'Ficha salón de este diseño',
    },
    maniPedi: {
      viewMode: 'Vista del Lienzo',
      syncFromHand: 'Igualar a Manicura',
      toeShade: 'Tono de Pedicura',
      harmonyNote: 'Comprueba cómo armonizan los tonos de tus manos y pies al instante.',
    },
    pressOn: {
      calibrateTitle: '1. Calibrar Escala de Pantalla',
      calibrateHint: 'Coloca una tarjeta estándar (85,6 mm) sobre la pantalla y desliza hasta igualar su ancho exacto.',
      cardWidthLabel: 'Tarjeta estándar 85,6 mm',
      leftHand: 'Mano Izquierda',
      rightHand: 'Mano Derecha',
      widthMm: 'Ancho (mm)',
      sizeLabel: 'Talla',
      saveProfile: 'Guardar Perfil de 10 Uñas',
      savedNotice: 'Perfil guardado',
    },
    estimator: {
      technique: 'Técnica de Salón',
      techniques: {
        gel_polish: 'Esmaltado Semipermanente',
        biab: 'Refuerzo BIAB / Builder Gel',
        gel_x: 'Extensiones Soft Gel-X',
        acrylic: 'Acrílico Esculpido',
        dip_powder: 'Manicura Dip Powder',
      },
      addOns: 'Acabados y Extras',
      addonsList: {
        chrome: 'Efecto Cromo / Glaseado',
        french: 'Francesa a Mano Alzada',
        removal: 'Retiro de Gel Anterior',
        nail_art: 'Diseño en Uñas Acento',
        repair: 'Reparación de Uña',
      },
      estimatedTotal: 'Precio Estimado',
      estimatedDuration: 'Tiempo en Salón',
      minutesUnit: 'min',
      calculateBtn: 'Calcular Presupuesto',
    },
    wardrobe: {
      saveDesignTitle: 'Guardar Diseño Actual',
      designNamePlaceholder: 'ej. Micro Francesa Boda',
      occasionLabel: 'Ocasión',
      saveToWardrobe: 'Guardar en Colección',
      savedLooks: 'Colección Guardada',
      loadLook: 'Cargar al Lienzo',
      emptyWardrobe: 'Aún no tienes diseños guardados.',
      eventCountdown: 'Cuenta Regresiva de Eventos',
      eventTitlePlaceholder: 'ej. Boda, Viaje de Verano',
      eventDateLabel: 'Fecha del evento',
      addEvent: 'Añadir Evento',
      daysUntil: 'días restantes',
      bookSalonBy: 'Cita ideal de salón',
      emptyEvents: 'Añade un evento para calcular tu fecha ideal de cita.',
    },
    upgradeModal: {
      eyebrow: 'NailCraft Studio Pro',
      title: 'Desbloquea Todo el Estudio Sin Límites',
      subtitle: 'Una sola suscripción mensual para acabados ilimitados, tonos de marca, fichas de salón y nube.',
      limitReachedNotice: 'Tu vista previa gratuita ha terminado — desbloquea el acceso ilimitado para exportar y guardar.',
      planName: 'Acceso Total Mensual',
      perMonth: '/ mes',
      benefits: [
        'Mezclador ilimitado (Cromo, Mate, Glitter, Francesa, Ombré)',
        'Catálogo completo OPI, DND, Gelish y CND con códigos reales',
        'Fichas PNG HD para tu manicurista y alertas de retoque',
        'Estudio Mani-Pedi y Medidor Calibrado Press-On',
        'Colección en la nube ilimitada y cuenta regresiva',
      ],
      checkoutCta: 'Desbloquear Pro Ahora',
      preparingCheckout: 'Creando sesión de Stripe...',
      openStripeTab: 'Abrir página de pago de Stripe',
      waitingPayment: 'Completa el pago en la nueva pestaña; el estudio se actualizará automáticamente.',
      verifyNow: 'Verificar estado del pago',
      paymentNotCompleted: 'El pago aún no figura completado. Finaliza en la pestaña de Stripe y verifica.',
      demoActivateCta: 'Activar Demo Pro al Instante',
      cancelAnytime: 'Cancela en 1 clic cuando quieras · Web, iOS y Android',
      close: 'Más tarde',
      valueAnchor: 'Un error en el salón cuesta 45 €+. Pro se amortiza antes de tu primera cita.',
      proOnlyExportHint: 'La exportación PNG en alta definición y copia de la ficha son exclusivas de Pro.',
      paymentMethodsNote: 'Apple Pay · Google Pay · Tarjeta · Activación inmediata con Stripe',
      comparisonFreeLabel: 'Gratis',
      comparisonFreeValue: 'Estilos básicos y 1 prueba',
      comparisonProLabel: 'Pro Estudio',
      comparisonProValue: 'Ilimitado + Fichas PNG HD',
    },
    accountModal: {
      title: 'Cuenta y Sincronización',
      subtitle: 'Crea una cuenta, personaliza el estudio y gestiona tu plan Pro.',
      brandNameLabel: 'Nombre del Estudio',
      signInTab: 'Iniciar Sesión',
      registerTab: 'Crear Cuenta',
      displayNamePlaceholder: 'Nombre completo',
      signInEmail: 'Correo electrónico',
      signInPassword: 'Contraseña (mín. 6 caracteres)',
      signInBtn: 'Iniciar Sesión',
      registerBtn: 'Crear Cuenta',
      signOutBtn: 'Cerrar Sesión',
      upgradeNowBtn: 'Mejorar a Pro',
      authSuccess: 'Sesión iniciada correctamente.',
      checkEmailNotice: 'Revisa tu correo electrónico para confirmar el registro.',
      demoAccountHint: 'Cuenta de servidor y Stripe activos. Configura Supabase para sincronización externa.',
      trialStatusTitle: 'Pruebas gratuitas de funciones Pro',
      resetTrialsBtn: 'Reiniciar 2 pruebas demo',
      supabaseStatus: 'Base en la Nube',
      stripeStatus: 'Pasarela de Pago',
      connected: 'Conectado',
      localDemoMode: 'Servidor Local',
    },
    pwa: {
      installApp: 'Instalar App',
      installIos: 'Instalar iOS',
      iosTitle: 'Instalar NailCraft Studio en iPhone',
      iosSteps: 'Pulsa Compartir en Safari y selecciona "Añadir a pantalla de inicio".',
      offlineBanner: 'Modo sin conexión — tus diseños guardados siguen disponibles.',
      close: 'Cerrar',
    },
    customPhoto: {
      studioModel: 'Modelo Estudio',
      myPhoto: 'Mi Foto',
      uploadOrEdit: 'Mi Mano / Pie',
      emptyHandTitle: 'Sube una foto de tu mano al natural',
      emptyFootTitle: 'Sube una foto de tu pie al natural',
      emptyHint: 'Carga una foto superior de tu mano o pie sin esmalte y ajústala en la plantilla para probar cada diseño sobre ti.',
      uploadBtn: 'Subir y ajustar foto',
      modalTitle: 'Plantilla de Tu Mano y Pie',
      modalSubtitle: 'Sube tu foto sin uñas postizas, alinéala con la guía y ajusta cada uña.',
      handTab: 'Foto Mano',
      footTab: 'Foto Pie',
      choosePhoto: 'Elegir foto',
      takePhoto: 'Usar cámara',
      guideHint: 'Coloca tu mano o pie plano hacia arriba y arrastra la foto o las uñas hasta que coincidan.',
      toggleGuide: 'Guía de plantilla',
      photoZoom: 'Zoom de foto',
      photoRotate: 'Rotación',
      selectedNailLabel: 'Uña seleccionada',
      nailSize: 'Tamaño de uña',
      nailTilt: 'Inclinación',
      dragHint: 'Arrastra la foto para centrarla o mueve cada uña directamente sobre tu cutícula.',
      resetTemplate: 'Restablecer',
      removePhoto: 'Eliminar foto',
      saveAndUse: 'Guardar y usar',
      saving: 'Guardando...',
      savedCloud: 'Guardado en tu cuenta de Supabase.',
      savedLocal: 'Guardado en este dispositivo.',
    },
  },
  ar: {
    appTagline: 'استوديو تصميم الأظافر التفاعلي',
    navStudio: 'الاستوديو',
    navWardrobe: 'مجموعتي',
    navPricing: 'الباقة الاحترافية',
    navAccount: 'الحساب',
    goPro: 'ترقية إلى Pro',
    proActive: 'Pro مفعّل',
    freePlan: 'مجاني',
    freeUsesLeft: 'محاولات مجانية متبقية',
    unlimited: 'غير محدود',
    proBadge: 'Pro',
    allNails: 'كل الأظافر',
    handCanvas: 'اليد',
    footCanvas: 'القدم',
    splitCanvas: 'يد + قدم',
    fingers: { thumb: 'الإبهام', index: 'السبابة', middle: 'الوسطى', ring: 'البنصر', pinky: 'الخنصر' },
    toes: { big: 'الإصبع الكبير', second: 'الثاني', middle: 'الثالث', fourth: 'الرابع', pinky: 'الصغير' },
    shapes: { almond: 'لوزي', coffin: 'باليرينا', square: 'مربع', oval: 'بيضاوي', stiletto: 'ستيليتو', squoval: 'مربع ناعم' },
    lengths: { short: 'قصير', medium: 'متوسط', long: 'طويل', xl: 'طويل جداً' },
    finishes: { glossy: 'لامع فائق', matte: 'مطفي مخملي', chrome: 'كروم مرآتي', glitter: 'جليتر ناعم' },
    frenchStyles: { none: 'لون كامل', classic: 'فرنش كلاسيك', micro: 'مايكرو فرنش', deep_v: 'فرنش V عميق', double: 'خط مزدوج' },
    tools: {
      basic_studio: { title: 'اليد والشكل', subtitle: 'الأشكال، الطول، لون البشرة والألوان' },
      care_timer: { title: 'مؤقت العناية', subtitle: 'دليل إزالة الجل الآمنة والترطيب' },
      finish_mixer: { title: 'مازج اللمسات', subtitle: 'كروم، مطفي، جليتر، فرنش وأومبري' },
      brand_shades: { title: 'درجات الماركات', subtitle: 'كتالوج OPI وDND وGelish وCND' },
      moodboards: { title: 'لوحات الإلهام', subtitle: 'تصاميم جاهزة للمناسبات والمواسم' },
      tech_card: { title: 'بطاقة الصالون', subtitle: 'بطاقة مواصفات قابلة للتصدير ومتابعة الرتوش' },
      mani_pedi: { title: 'تناغم اليد والقدم', subtitle: 'لوحة تصميم مشتركة لليد والقدم' },
      press_on_sizer: { title: 'مقاس الأظافر', subtitle: 'مسطرة معايرة وملف مقاسات 10 أظافر' },
      price_estimator: { title: 'حاسبة السعر والوقت', subtitle: 'تقدير التكلفة ومدة الجلسة بعملتك' },
      wardrobe_countdown: { title: 'الخزانة والمناسبات', subtitle: 'حفظ التصاميم والعد التنازلي للمناسبات' },
    },
    basic: {
      skinTone: 'درجة البشرة',
      nailShape: 'شكل الظفر',
      nailLength: 'الطول',
      solidColor: 'الألوان الأساسية',
      customHex: 'لون مخصص',
      selectionHint: 'اضغطي على أي ظفر في اللوحة لتعديله بمفرده أو تعديل اليد كاملة.',
      resetHand: 'إعادة ضبط',
    },
    timer: {
      title: 'دليل إزالة الجل الآمنة والعناية',
      subtitle: 'حافظي على صحة ظفرك الطبيعي بخطوات نقع وترطيب مضبوطة بالوقت.',
      start: 'بدء المؤقت',
      pause: 'إيقاف مؤقت',
      reset: 'إعادة',
      nextPhase: 'الخطوة التالية',
      complete: 'اكتملت خطوات الإزالة والترطيب بنجاح',
      phases: {
        buff: { name: '01. برد الطبقة اللامعة', tip: 'ابردي الطبقة العلوية اللامعة برفق بمبرد ناعم 180.' },
        soak: { name: '02. لفّ الأسيتون بالقصدير', tip: 'ضعي قطناً مبللاً بالأسيتون النقي وغلّفي كل ظفر بورق القصدير.' },
        push: { name: '03. إزالة الجل برفق', tip: 'ادفعي الجل اللين بعود خشبي برفق دون كشط أو ضغط.' },
        hydrate: { name: '04. ترطيب الجوتيكيل', tip: 'دلّكي الظفر والجلد المحيط بزيت الجوجوبا أو فيتامين E.' },
      },
    },
    finishMixer: {
      finishLayer: 'نوع اللمسة النهائية',
      chromeSheen: 'درجة لمعان الكروم',
      glitterDensity: 'كثافة الجليتر',
      frenchTip: 'تصميم الفرنش',
      tipColor: 'لون الطرف',
      tipWidth: 'عمق الطرف',
      ombreBlend: 'تدرج الأومبري / بيبي بومر',
      ombreColor: 'لون التدرج',
      ombreRatio: 'نسبة الدمج',
      applyToCanvas: 'تطبيق اللمسة',
    },
    brandShades: {
      searchPlaceholder: 'ابحثي باسم الدرجة أو الرمز (مثل Bubble Bath أو 868)...',
      allBrands: 'الكل',
      applyShade: 'تطبيق الدرجة',
      noMatches: 'لا توجد درجات مطابقة للبحث.',
    },
    moodboards: {
      applyPreset: 'تطبيق الإطلالة على اللوحة',
      items: {
        wedding: { name: 'لؤلؤ العروس الحريري', notes: 'يناسب فساتين الساتان واللؤلؤ الأبيض والمجوهرات الذهبية الدافئة.' },
        summer: { name: 'سوربيه الصيف', notes: 'تدرج خوخي مشرق مع لمسة مرجانية لامعة لإطلالات العطلات.' },
        fall: { name: 'موكا الكرز المخملي', notes: 'درجة الكرز الداكنة مع فرنش V مطفي أنيق لأجواء الخريف.' },
        office: { name: 'فخامة هادئة للعمل', notes: 'مايكرو فرنش بلون حليبي ناعم مثالي للإطلالات الرسمية اليومية.' },
        holiday: { name: 'سهرة القرمزي والشمبانيا', notes: 'أحمر كلاسيكي فائق اللمعان مع جليتر شمبانيا على البنصر.' },
      },
    },
    techCard: {
      cardTitle: 'بطاقة مواصفات الصالون',
      downloadPng: 'تصدير بطاقة PNG',
      copySummary: 'نسخ المواصفات',
      copied: 'تم النسخ إلى الحافظة',
      shapeLength: 'الشكل والطول',
      baseShade: 'الدرجة الأساسية',
      finishSpec: 'اللمسة والتفاصيل',
      accentFinger: 'الظفر المميز',
      refillTracker: 'متابعة موعد الرتوش',
      lastSalonDate: 'تاريخ آخر جلسة',
      cycleDays: 'فترة التجديد',
      nextRefillDue: 'الموعد المقترح للرتوش',
      daysRemaining: 'يوم متبقي',
      designSource: 'اختاري التصميم لتوليد البطاقة',
      sourceLive: 'التصميم الحالي على اللوحة',
      sourceWardrobeGroup: 'تصاميم الخزانة المحفوظة',
      sourceMoodboardsGroup: 'لوحات الإلهام',
      cardScope: 'نطاق البطاقة',
      scopeHand: 'اليد',
      scopeFoot: 'القدم',
      scopeBoth: 'اليد + القدم',
      pedicureShade: 'درجة القدم',
      pressOnSizes: 'إرفاق مقاسات الأظافر (Press-On)',
      generateCardForThis: 'بطاقة الصالون لهذا التصميم',
    },
    maniPedi: {
      viewMode: 'عرض اللوحة',
      syncFromHand: 'مطابقة لون اليد',
      toeShade: 'لون طلاء القدم',
      harmonyNote: 'شاهدي كيف يتناسق لون مناكير اليد والقدم معاً في وقت واحد.',
    },
    pressOn: {
      calibrateTitle: '1. معايرة مقياس الشاشة',
      calibrateHint: 'ضعي بطاقة بنكية قياسية (85.6 ملم) على الشاشة وحرّكي المؤشر حتى يطابق عرضها تماماً.',
      cardWidthLabel: 'بطاقة قياسية 85.6 ملم',
      leftHand: 'اليد اليسرى',
      rightHand: 'اليد اليمنى',
      widthMm: 'العرض (ملم)',
      sizeLabel: 'المقاس',
      saveProfile: 'حفظ مقاسات 10 أظافر',
      savedNotice: 'تم حفظ ملف المقاسات',
    },
    estimator: {
      technique: 'تقنية الصالون',
      techniques: {
        gel_polish: 'طلاء جل (Semi-Permanent)',
        biab: 'تقوية BIAB / بيلدر جل',
        gel_x: 'تركيب أظافر Gel-X',
        acrylic: 'أكريليك احترافي',
        dip_powder: 'بودرة الديب (Dip Powder)',
      },
      addOns: 'الإضافات واللمسات',
      addonsList: {
        chrome: 'لمسة كروم / جليزد',
        french: 'رسم فرنش يدوي',
        removal: 'إزالة جل سابق',
        nail_art: 'رسم فني لظفر مميز',
        repair: 'إصلاح ظفر مكسور',
      },
      estimatedTotal: 'التكلفة التقديرية',
      estimatedDuration: 'المدة المتوقعة',
      minutesUnit: 'دقيقة',
      calculateBtn: 'احسبي التقدير',
    },
    wardrobe: {
      saveDesignTitle: 'حفظ التصميم الحالي',
      designNamePlaceholder: 'مثال: فرنش لؤلؤي لحفل الزفاف',
      occasionLabel: 'المناسبة',
      saveToWardrobe: 'حفظ في الخزانة',
      savedLooks: 'التصاميم المحفوظة',
      loadLook: 'تحميل على اللوحة',
      emptyWardrobe: 'لا توجد تصاميم محفوظة بعد.',
      eventCountdown: 'العد التنازلي للمناسبات',
      eventTitlePlaceholder: 'مثال: زفاف أختي، عطلة الصيف',
      eventDateLabel: 'تاريخ المناسبة',
      addEvent: 'إضافة مناسبة',
      daysUntil: 'يوم متبقي',
      bookSalonBy: 'أفضل موعد للصالون',
      emptyEvents: 'أضيفي مناسبة قادمة لحساب أفضل يوم لحجز الصالون.',
    },
    upgradeModal: {
      eyebrow: 'NailCraft Studio Pro',
      title: 'افتحي جميع أدوات الاستوديو بلا حدود',
      subtitle: 'اشتراك واحد بسيط يمنحك استخداماً غير محدود لجميع اللمسات والكتالوجات وبطاقات الصالون.',
      limitReachedNotice: 'انتهت المعاينة المجانية — افتحي الاشتراك الشامل لحفظ تصميمك وتصدير بطاقة الصالون.',
      planName: 'العضوية الشهرية الشاملة',
      perMonth: '/ شهرياً',
      benefits: [
        'مازج لمسات غير محدود (كروم، مطفي، جليتر، فرنش، أومبري)',
        'كتالوج درجات OPI وDND وGelish وCND بالأكواد الحقيقية',
        'بطاقات مواصفات صالون HD وتنبيهات موعد الرتوش',
        'استوديو تناغم اليد والقدم ومقياس أظافر Press-On المعاير',
        'حفظ غير محدود في الخزانة السحابية والعد التنازلي للمناسبات',
      ],
      checkoutCta: 'ترقية الحساب وفتح الكل الآن',
      preparingCheckout: 'جاري تجهيز جلسة الدفع عبر Stripe...',
      openStripeTab: 'فتح صفحة الدفع الآمنة (Stripe)',
      waitingPayment: 'أتمّي الدفع في التبويب الجديد — سيتفعّل حسابك هنا تلقائياً فور الدفع.',
      verifyNow: 'التحقق من إتمام الدفع',
      paymentNotCompleted: 'لم يتم تأكيد الدفع بعد. أتمّي عملية الدفع في نافذة Stripe ثم اضغطي تحقق.',
      demoActivateCta: 'تفعيل Pro التجريبي فوراً',
      cancelAnytime: 'إلغاء بضغطة واحدة في أي وقت · يعمل على الويب وiOS وAndroid',
      close: 'لاحقاً',
      valueAnchor: 'خطأ واحد في لون الصالون يكلف أضعاف الاشتراك — Pro يوفر عليك من أول موعد.',
      proOnlyExportHint: 'تصدير بطاقة الصالون عالية الدقة PNG ونسخ المواصفات متاح لأعضاء Pro.',
      paymentMethodsNote: 'Apple Pay · Google Pay · بطاقة بنكية · تفعيل فوري عبر Stripe',
      comparisonFreeLabel: 'المجاني',
      comparisonFreeValue: 'أشكال أساسية ومعاينة واحدة',
      comparisonProLabel: 'Pro الشامل',
      comparisonProValue: 'بلا حدود + تصدير بطاقة الصالون',
    },
    accountModal: {
      title: 'الحساب والمزامنة',
      subtitle: 'أنشئي حسابك، خصّصي اسم الاستوديو، وأديري اشتراك Pro.',
      brandNameLabel: 'اسم الاستوديو',
      signInTab: 'تسجيل الدخول',
      registerTab: 'إنشاء حساب جديد',
      displayNamePlaceholder: 'الاسم الكامل',
      signInEmail: 'البريد الإلكتروني',
      signInPassword: 'كلمة المرور (6 أحرف على الأقل)',
      signInBtn: 'تسجيل الدخول',
      registerBtn: 'إنشاء حساب الآن',
      signOutBtn: 'تسجيل الخروج',
      upgradeNowBtn: 'الترقية إلى Pro',
      authSuccess: 'تم تسجيل الدخول وتفعيل الحساب بنجاح.',
      checkEmailNotice: 'تحققي من بريدك الإلكتروني لتأكيد إنشاء الحساب.',
      demoAccountHint: 'التسجيل والدفع عبر Stripe مفعّلان على الخادم. أضيفي مفاتيح Supabase للمزامنة الخارجية.',
      trialStatusTitle: 'رصيد التجارب المجانية لأدوات Pro',
      resetTrialsBtn: 'إعادة ضبط المحاولتين التجريبيتين',
      supabaseStatus: 'قاعدة البيانات السحابية',
      stripeStatus: 'بوابة الدفع',
      connected: 'متصل',
      localDemoMode: 'خادم محلي',
    },
    pwa: {
      installApp: 'تثبيت التطبيق',
      installIos: 'تثبيت iOS',
      iosTitle: 'تثبيت NailCraft Studio على آيفون',
      iosSteps: 'اضغطي على زر المشاركة في Safari ثم اختاري "إضافة إلى الشاشة الرئيسية".',
      offlineBanner: 'وضع عدم الاتصال — تصاميمك المحفوظة لا تزال متاحة.',
      close: 'إغلاق',
    },
    customPhoto: {
      studioModel: 'نموذج الاستوديو',
      myPhoto: 'صورتي',
      uploadOrEdit: 'صورة يدي / قدمي',
      emptyHandTitle: 'أضيفي صورة يدك بدون أظافر',
      emptyFootTitle: 'أضيفي صورة قدمك بدون أظافر',
      emptyHint: 'ارفعي صورة واضحة ليدك أو قدمك الطبيعية وضعيها داخل القالب الجاهز لتجربة كل الألوان والأشكال مباشرة عليك.',
      uploadBtn: 'رفع وتثبيت الصورة',
      modalTitle: 'قالب صورة اليد والقدم الحقيقية',
      modalSubtitle: 'ارفعي صورة بدون أظافر اصطناعية، ضعيها داخل القالب الجاهز واضبطي موضع كل ظفر بدقة.',
      handTab: 'صورة اليد',
      footTab: 'صورة القدم',
      choosePhoto: 'اختيار صورة',
      takePhoto: 'التقاط بالكاميرا',
      guideHint: 'صوّري اليد أو القدم بشكل مستقيم من الأعلى، ثم اسحبي الصورة أو كل ظفر لتتطابق مع القالب.',
      toggleGuide: 'إظهار القالب',
      photoZoom: 'تكبير الصورة',
      photoRotate: 'تدوير الصورة',
      selectedNailLabel: 'الظفر المحدد',
      nailSize: 'حجم الظفر',
      nailTilt: 'ميلان الظفر',
      dragHint: 'اسحبي الصورة لتحريكها، أو اسحبي أي ظفر مباشرة إلى مكانه الصحيح على صورة يدك.',
      resetTemplate: 'إعادة ضبط القالب',
      removePhoto: 'حذف الصورة',
      saveAndUse: 'حفظ واستخدام في الاستوديو',
      saving: 'جاري الحفظ...',
      savedCloud: 'تم الحفظ في حسابك على Supabase.',
      savedLocal: 'تم الحفظ على هذا الجهاز (سجّلي الدخول للمزامنة السحابية).',
    },
  },
  de: {
    appTagline: 'Interaktives Nageldesign-Atelier',
    navStudio: 'Atelier',
    navWardrobe: 'Garderobe',
    navPricing: 'Pro-Tarif',
    navAccount: 'Konto',
    goPro: 'Pro freischalten',
    proActive: 'Pro Aktiv',
    freePlan: 'Kostenlos',
    freeUsesLeft: 'gratis übrig',
    unlimited: 'Unbegrenzt',
    proBadge: 'Pro',
    allNails: 'Alle Nägel',
    handCanvas: 'Hand',
    footCanvas: 'Fuß',
    splitCanvas: 'Hand + Fuß',
    fingers: { thumb: 'Daumen', index: 'Zeige', middle: 'Mittel', ring: 'Ring', pinky: 'Klein' },
    toes: { big: 'Groß', second: 'Zweiter', middle: 'Dritter', fourth: 'Vierter', pinky: 'Kleiner' },
    shapes: { almond: 'Mandel', coffin: 'Ballerina', square: 'Eckig', oval: 'Oval', stiletto: 'Stiletto', squoval: 'Squoval' },
    lengths: { short: 'Kurz', medium: 'Mittel', long: 'Lang', xl: 'XL' },
    finishes: { glossy: 'Hochglanz', matte: 'Samt-Matt', chrome: 'Chrom-Spiegel', glitter: 'Glitzer' },
    frenchStyles: { none: 'Ohne', classic: 'Klassik-Bogen', micro: 'Micro-French', deep_v: 'Tiefe V-Spitze', double: 'Doppel-Linie' },
    tools: {
      basic_studio: { title: 'Hand & Form', subtitle: 'Kostenloses Basis-Studio' },
      care_timer: { title: 'Pflege-Timer', subtitle: '4-Schritte-Routine' },
      finish_mixer: { title: 'Finish-Mixer', subtitle: 'Chrom, French & Ombré-Ebenen' },
      brand_shades: { title: 'Marken-Farben', subtitle: 'Echte Codes von OPI, DND, Gelish & CND' },
      moodboards: { title: 'Moodboards', subtitle: 'Kuratierte Komplett-Looks' },
      tech_card: { title: 'Salon-Karte', subtitle: 'Exportierbare Studio-Spezifikation' },
      mani_pedi: { title: 'Mani-Pedi-Studio', subtitle: 'Hand- & Fuß-Harmonie-Abstimmung' },
      press_on_sizer: { title: 'Press-On-Größen', subtitle: 'Kalibrierte 10-Nagel-Messung' },
      price_estimator: { title: 'Preisrechner', subtitle: 'Salon-Budget & Zeitplanung' },
      wardrobe_countdown: { title: 'Garderobe & Events', subtitle: 'Looks speichern & Termine planen' },
    },
    basic: {
      skinTone: 'Hautton',
      nailShape: 'Nagelform',
      nailLength: 'Länge',
      solidColor: 'Basisfarben',
      customHex: 'Eigener Ton',
      selectionHint: 'Tippe auf einzelne Nägel für Akzente oder wähle „Alle Nägel“.',
      resetHand: 'Zurücksetzen',
    },
    timer: {
      title: 'Geführter Maniküre-Timer',
      subtitle: 'Folge den 4 Pflegeschritten mit sanften Signalen zwischen den Phasen.',
      start: 'Starten',
      pause: 'Pause',
      reset: 'Zurücksetzen',
      nextPhase: 'Nächste Phase',
      complete: 'Pflege-Routine abgeschlossen. Bereit zum Lackieren.',
      phases: {
        buff: { name: '1. Feilen & Polieren', tip: 'Sanft in eine Richtung feilen, um Splittern zu vermeiden.' },
        soak: { name: '2. Warmes Pflegebad', tip: 'Fingerspitzen im warmen Wasser mit Pflegeöl einweichen.' },
        push: { name: '3. Nagelhaut pflegen', tip: 'Nagelhaut vorsichtig mit einem Rosenholzstäbchen zurückschieben.' },
        hydrate: { name: '4. Nagelöl-Finish', tip: 'Einen Tropfen Jojobaöl sanft in Nagelbett und Nagelhaut einmassieren.' },
      },
    },
    finishMixer: {
      finishLayer: 'Oberflächen-Finish',
      chromeSheen: 'Chrom-Glanz-Intensität',
      glitterDensity: 'Glitzer-Dichte',
      frenchTip: 'French-Spitze',
      tipColor: 'Spitzenfarbe',
      tipWidth: 'Spitzentiefe',
      ombreBlend: 'Ombré-Verlauf',
      ombreColor: 'Verlaufsfarbe',
      ombreRatio: 'Verlaufsanteil',
      applyToCanvas: 'Auf Hand anwenden',
    },
    brandShades: {
      searchPlaceholder: 'OPI, DND, Gelish oder Code suchen (z. B. 849)...',
      allBrands: 'Alle',
      applyShade: 'Anwenden',
      noMatches: 'Keine passenden Farbtöne gefunden.',
    },
    moodboards: {
      applyPreset: 'Auf Studio anwenden',
      items: {
        wedding: { name: 'Seidiges Braut-Perlmutt', notes: 'Passt ideal zu Satin, weißen Perlen und warmem Goldschmuck.' },
        summer: { name: 'Sonnen-Sorbet', notes: 'Pfirsich-Ombré mit Korallen-Schimmer für sonnige Urlaubstage.' },
        fall: { name: 'Samt-Kirsch-Mokka', notes: 'Tiefer Kirschton mit matter V-French-Spitze für den Herbst.' },
        office: { name: 'Dezenter Büro-Luxus', notes: 'Zarte Micro-French auf milchigem Nude für jeden Arbeitstag.' },
        holiday: { name: 'Karmesin & Champagner', notes: 'Klassisches Rot im Hochglanz mit Champagner-Glitzer-Akzent.' },
      },
    },
    techCard: {
      cardTitle: 'Salon-Spezifikationskarte',
      downloadPng: 'PNG-Karte laden',
      copySummary: 'Details kopieren',
      copied: 'Kopiert!',
      shapeLength: 'Form & Länge',
      baseShade: 'Basisfarbe',
      finishSpec: 'Finish & Extras',
      accentFinger: 'Akzentnagel',
      refillTracker: 'Auffüll-Erinnerung',
      lastSalonDate: 'Letzter Termin',
      cycleDays: 'Auffüll-Zyklus',
      nextRefillDue: 'Nächstes Refill',
      daysRemaining: 'Tage übrig',
      designSource: 'Design für Karte wählen',
      sourceLive: 'Aktuelles Studio-Design',
      sourceWardrobeGroup: 'Gespeicherte Garderobe',
      sourceMoodboardsGroup: 'Kuratierte Moodboards',
      cardScope: 'Karten-Bereich',
      scopeHand: 'Maniküre',
      scopeFoot: 'Pediküre',
      scopeBoth: 'Mani + Pedi',
      pedicureShade: 'Fußnagel-Ton',
      pressOnSizes: 'Press-On-Größen beifügen',
      generateCardForThis: 'Salon-Karte für dieses Design',
    },
    maniPedi: {
      viewMode: 'Ansicht',
      syncFromHand: 'Hand-Ton übernehmen',
      toeShade: 'Pediküre-Farbe',
      harmonyNote: 'Prüfe Hand- und Fußdesign gleichzeitig für perfekte Farbharmonie.',
    },
    pressOn: {
      calibrateTitle: '1. Bildschirm kalibrieren',
      calibrateHint: 'Halte eine Standard-Bankkarte (85,6 mm) an den Bildschirm und schiebe den Regler bis zur exakten Breite.',
      cardWidthLabel: '85,6 mm Bankkarte',
      leftHand: 'Linke Hand',
      rightHand: 'Rechte Hand',
      widthMm: 'Breite (mm)',
      sizeLabel: 'Größe',
      saveProfile: '10-Nagel-Profil speichern',
      savedNotice: 'Press-On-Größen gespeichert',
    },
    estimator: {
      technique: 'Technik im Studio',
      techniques: {
        gel_polish: 'UV-Gel-Lack',
        biab: 'BIAB / Aufbaugel',
        gel_x: 'Gel-X Verlängerung',
        acrylic: 'Acryl-Modellage',
        dip_powder: 'Dipping Powder',
      },
      addOns: 'Extras',
      addonsList: {
        chrome: 'Chrom-Spiegel-Pulver',
        french: 'Handgemalte French-Spitze',
        removal: 'Altmodellage entfernen',
        nail_art: 'Individuelle Nail-Art',
        repair: 'Nagelreparatur',
      },
      estimatedTotal: 'Geschätztes Budget',
      estimatedDuration: 'Dauer ca.',
      minutesUnit: 'Min.',
      calculateBtn: 'Schätzung aktualisieren',
    },
    wardrobe: {
      saveDesignTitle: 'Aktuelles Design speichern',
      designNamePlaceholder: 'z. B. Hochzeit Perlmutt-French',
      occasionLabel: 'Anlass',
      saveToWardrobe: 'In Garderobe speichern',
      savedLooks: 'Gespeicherte Looks',
      loadLook: 'Laden',
      emptyWardrobe: 'Noch keine gespeicherten Looks.',
      eventCountdown: 'Event-Countdown',
      eventTitlePlaceholder: 'z. B. Hochzeit, Sommerurlaub',
      eventDateLabel: 'Datum',
      addEvent: 'Hinzufügen',
      daysUntil: 'Tage',
      bookSalonBy: 'Idealer Salon-Termin',
      emptyEvents: 'Füge ein Event hinzu, um den perfekten Buchungstag zu berechnen.',
    },
    upgradeModal: {
      eyebrow: 'NailCraft Studio Pro',
      title: 'Alle Atelier-Tools Unbegrenzt Freischalten',
      subtitle: 'Eine günstige Mitgliedschaft für alle Finishes, Marken-Farben, HD-Salon-Karten und Cloud-Speicher.',
      limitReachedNotice: 'Deine kostenlose Vorschau ist aufgebraucht — schalte jetzt unbegrenzten Zugriff frei.',
      planName: 'Monatspass Komplett',
      perMonth: '/ Monat',
      benefits: [
        'Unbegrenzter Finish-Mixer (Chrom, Matt, Glitzer, French, Ombré)',
        'Kompletter Katalog von OPI, DND, Gelish & CND mit echten Codes',
        'HD-PNG-Salon-Karten zum Vorzeigen & Auffüll-Erinnerungen',
        'Mani-Pedi-Harmonie & kalibriertes Press-On-Größenprofil',
        'Unbegrenzte Cloud-Garderobe & Event-Countdowns',
      ],
      checkoutCta: 'Jetzt Pro freischalten',
      preparingCheckout: 'Stripe-Sitzung wird gestartet...',
      openStripeTab: 'Stripe-Zahlungsseite öffnen',
      waitingPayment: 'Schließe die Zahlung im neuen Tab ab — dein Studio wird automatisch freigeschaltet.',
      verifyNow: 'Zahlung prüfen',
      paymentNotCompleted: 'Zahlung noch nicht bestätigt. Bitte schließe den Vorgang bei Stripe ab.',
      demoActivateCta: 'Pro sofort testen',
      cancelAnytime: 'Jederzeit mit 1 Klick kündbar · Web, iOS & Android',
      close: 'Später',
      valueAnchor: 'Ein einziger Fehlgriff im Nagelstudio kostet 50 €+. Pro lohnt sich ab dem ersten Termin.',
      proOnlyExportHint: 'HD-PNG-Export & Kopieren der Salon-Karte sind in Pro enthalten.',
      paymentMethodsNote: 'Apple Pay · Google Pay · Karte · Sofortige Aktivierung über Stripe',
      comparisonFreeLabel: 'Kostenlos',
      comparisonFreeValue: 'Basis-Formen & 1 Vorschau',
      comparisonProLabel: 'Pro Atelier',
      comparisonProValue: 'Alles unbegrenzt + HD-Karten',
    },
    accountModal: {
      title: 'Konto & Synchronisation',
      subtitle: 'Konto erstellen, Studionamen anpassen und Pro-Abo verwalten.',
      brandNameLabel: 'Studio-Anzeigename',
      signInTab: 'Anmelden',
      registerTab: 'Konto erstellen',
      displayNamePlaceholder: 'Vollständiger Name',
      signInEmail: 'E-Mail-Adresse',
      signInPassword: 'Passwort (min. 6 Zeichen)',
      signInBtn: 'Anmelden',
      registerBtn: 'Studio-Konto erstellen',
      signOutBtn: 'Abmelden',
      upgradeNowBtn: 'Auf Pro upgraden',
      authSuccess: 'Erfolgreich angemeldet.',
      checkEmailNotice: 'Bitte prüfe dein Postfach zur Bestätigung.',
      demoAccountHint: 'Server-Konto & Stripe aktiv.',
      trialStatusTitle: 'Verfügbare Pro-Vorschauen',
      resetTrialsBtn: 'Zurücksetzen',
      supabaseStatus: 'Cloud-Datenbank',
      stripeStatus: 'Zahlungsanbieter',
      connected: 'Verbunden',
      localDemoMode: 'Lokal',
    },
    pwa: {
      installApp: 'App installieren',
      installIos: 'iOS installieren',
      iosTitle: 'NailCraft Studio auf dem iPhone installieren',
      iosSteps: 'Tippe in Safari auf Teilen und wähle „Zum Home-Bildschirm“.',
      offlineBanner: 'Offline-Modus — gespeicherte Designs bleiben verfügbar.',
      close: 'Schließen',
    },
    customPhoto: {
      studioModel: 'Studio-Modell',
      myPhoto: 'Mein Foto',
      uploadOrEdit: 'Meine Hand / Fuß-Foto',
      emptyHandTitle: 'Foto deiner eigenen Hand hochladen',
      emptyFootTitle: 'Foto deines eigenen Fußes hochladen',
      emptyHint: 'Lade ein Foto ohne Nagellack hoch und passe es in die Vorlage ein.',
      uploadBtn: 'Foto hochladen',
      modalTitle: 'Eigenes Hand- & Fuß-Foto einpassen',
      modalSubtitle: 'Foto ohne Kunstnägel hochladen und Nagelpunkte präzise ausrichten.',
      handTab: 'Handfoto',
      footTab: 'Fußfoto',
      choosePhoto: 'Foto wählen',
      takePhoto: 'Kamera nutzen',
      guideHint: 'Von oben fotografieren und Foto oder Nägel auf die Markierungen ziehen.',
      toggleGuide: 'Schablone',
      photoZoom: 'Foto-Zoom',
      photoRotate: 'Drehung',
      selectedNailLabel: 'Ausgewählter Nagel',
      nailSize: 'Nagelgröße',
      nailTilt: 'Neigung',
      dragHint: 'Foto verschieben oder jeden Nagel einzeln direkt positionieren.',
      resetTemplate: 'Zurücksetzen',
      removePhoto: 'Entfernen',
      saveAndUse: 'Speichern & nutzen',
      saving: 'Speichert...',
      savedCloud: 'In deinem Konto gespeichert.',
      savedLocal: 'Auf diesem Gerät gespeichert.',
    },
  },
  it: {
    appTagline: 'Atelier Interattivo Nail Design',
    navStudio: 'Atelier',
    navWardrobe: 'Collezione',
    navPricing: 'Piano Pro',
    navAccount: 'Account',
    goPro: 'Passa a Pro',
    proActive: 'Pro Attivo',
    freePlan: 'Gratuito',
    freeUsesLeft: 'gratis rimasti',
    unlimited: 'Illimitato',
    proBadge: 'Pro',
    allNails: 'Tutte le unghie',
    handCanvas: 'Mano',
    footCanvas: 'Piede',
    splitCanvas: 'Mano + Piede',
    fingers: { thumb: 'Pollice', index: 'Indice', middle: 'Medio', ring: 'Anulare', pinky: 'Mignolo' },
    toes: { big: 'Alluce', second: 'Secondo', middle: 'Terzo', fourth: 'Quarto', pinky: 'Mignolo' },
    shapes: { almond: 'Mandorla', coffin: 'Ballerina', square: 'Quadrata', oval: 'Ovale', stiletto: 'Stiletto', squoval: 'Squoval' },
    lengths: { short: 'Corta', medium: 'Media', long: 'Lunga', xl: 'XL' },
    finishes: { glossy: 'Lucido', matte: 'Opaco Velluto', chrome: 'Effetto Cromo', glitter: 'Glitter' },
    frenchStyles: { none: 'Nessuno', classic: 'Arco Classico', micro: 'Micro French', deep_v: 'V Profonda', double: 'Doppia Linea' },
    tools: {
      basic_studio: { title: 'Mano & Forma', subtitle: 'Studio Base Gratuito' },
      care_timer: { title: 'Timer Cura', subtitle: 'Routine guidata in 4 fasi' },
      finish_mixer: { title: 'Mixer Finish', subtitle: 'Cromo, French e Ombré' },
      brand_shades: { title: 'Colori Brand', subtitle: 'Codici reali OPI, DND, Gelish & CND' },
      moodboards: { title: 'Moodboard', subtitle: 'Look completi curati' },
      tech_card: { title: 'Scheda Salone', subtitle: 'Scheda tecnica esportabile' },
      mani_pedi: { title: 'Studio Mani-Pedi', subtitle: 'Armonia colori mani e piedi' },
      press_on_sizer: { title: 'Misure Press-On', subtitle: 'Misuratore calibrato 10 unghie' },
      price_estimator: { title: 'Stima Costi', subtitle: 'Budget salone e durata' },
      wardrobe_countdown: { title: 'Collezione & Eventi', subtitle: 'Salva look e conto alla rovescia' },
    },
    basic: {
      skinTone: 'Tono Pelle',
      nailShape: 'Forma Unghia',
      nailLength: 'Lunghezza',
      solidColor: 'Colori Base',
      customHex: 'Colore Custom',
      selectionHint: 'Tocca un singolo dito per un accento oppure scegli «Tutte le unghie».',
      resetHand: 'Ripristina',
    },
    timer: {
      title: 'Timer Manicure Guidata',
      subtitle: 'Segui i 4 step di preparazione con avvisi sonori delicati.',
      start: 'Avvia',
      pause: 'Pausa',
      reset: 'Azzera',
      nextPhase: 'Prossima Fase',
      complete: 'Preparazione completata. Pronto per lo smalto.',
      phases: {
        buff: { name: '1. Lima & Leviga', tip: 'Lima in una sola direzione per evitare sfaldature.' },
        soak: { name: '2. Bagno Tiepido', tip: 'Ammorbidisci le cuticole in acqua tiepida con olio nutriente.' },
        push: { name: '3. Cuticole', tip: 'Spingi delicatamente le cuticole con un bastoncino d’arancio.' },
        hydrate: { name: '4. Olio Cuticole', tip: 'Massaggia una goccia di olio di jojoba su ogni unghia.' },
      },
    },
    finishMixer: {
      finishLayer: 'Effetto Superficie',
      chromeSheen: 'Intensità Cromo',
      glitterDensity: 'Densità Glitter',
      frenchTip: 'Punta French',
      tipColor: 'Colore Punta',
      tipWidth: 'Altezza Punta',
      ombreBlend: 'Sfumatura Ombré',
      ombreColor: 'Colore Sfumatura',
      ombreRatio: 'Ampiezza Sfumatura',
      applyToCanvas: 'Applica sulla Mano',
    },
    brandShades: {
      searchPlaceholder: 'Cerca OPI, DND, Gelish o codice (es. 849)...',
      allBrands: 'Tutti',
      applyShade: 'Applica',
      noMatches: 'Nessuna tonalità trovata.',
    },
    moodboards: {
      applyPreset: 'Applica allo Studio',
      items: {
        wedding: { name: 'Perla Sposa Seta', notes: 'Perfetto con abiti in raso, perle bianche e gioielli oro caldo.' },
        summer: { name: 'Sorbetto Estivo', notes: 'Sfumatura pesca luminosa con riflessi corallo per le vacanze.' },
        fall: { name: 'Ciliegia Moka Velluto', notes: 'Ciliegia intenso con punta V opaca ideale per l’autunno.' },
        office: { name: 'Lusso Discreto Ufficio', notes: 'Micro French su base lattiginosa per uno stile impeccabile.' },
        holiday: { name: 'Cremisi & Champagne', notes: 'Rosso lucido classico con accento glitter champagne.' },
      },
    },
    techCard: {
      cardTitle: 'Scheda Tecnica Salone',
      downloadPng: 'Scarica PNG',
      copySummary: 'Copia Dettagli',
      copied: 'Copiato!',
      shapeLength: 'Forma & Lunghezza',
      baseShade: 'Colore Base',
      finishSpec: 'Finish & Dettagli',
      accentFinger: 'Dito Accento',
      refillTracker: 'Promemoria Refill',
      lastSalonDate: 'Ultimo Appuntamento',
      cycleDays: 'Ciclo Refill',
      nextRefillDue: 'Prossimo Refill',
      daysRemaining: 'giorni rimasti',
      designSource: 'Scegli il design per la scheda',
      sourceLive: 'Design attuale sullo studio',
      sourceWardrobeGroup: 'Look salvati',
      sourceMoodboardsGroup: 'Moodboard curati',
      cardScope: 'Sezione scheda',
      scopeHand: 'Manicure',
      scopeFoot: 'Pedicure',
      scopeBoth: 'Mani + Pedi',
      pedicureShade: 'Colore Pedicure',
      pressOnSizes: 'Includi misure Press-On',
      generateCardForThis: 'Scheda Salone per questo look',
    },
    maniPedi: {
      viewMode: 'Vista',
      syncFromHand: 'Abbina alla Mano',
      toeShade: 'Colore Pedicure',
      harmonyNote: 'Visualizza mani e piedi insieme per verificare l’abbinamento.',
    },
    pressOn: {
      calibrateTitle: '1. Calibra lo Schermo',
      calibrateHint: 'Appoggia una carta standard (85,6 mm) allo schermo e regola lo slider.',
      cardWidthLabel: 'Carta 85,6 mm',
      leftHand: 'Mano Sinistra',
      rightHand: 'Mano Destra',
      widthMm: 'Larghezza (mm)',
      sizeLabel: 'Misura',
      saveProfile: 'Salva Profilo 10 Unghie',
      savedNotice: 'Misure Press-On salvate',
    },
    estimator: {
      technique: 'Tecnica in Salone',
      techniques: {
        gel_polish: 'Semipermanente',
        biab: 'BIAB / Rinforzo Gel',
        gel_x: 'Ricostruzione Gel-X',
        acrylic: 'Acrilico',
        dip_powder: 'Dipping Powder',
      },
      addOns: 'Extra',
      addonsList: {
        chrome: 'Polvere Cromo Specchio',
        french: 'French Dipinta a Mano',
        removal: 'Rimozione precedente',
        nail_art: 'Nail Art Personalizzata',
        repair: 'Riparazione unghia',
      },
      estimatedTotal: 'Budget Stimato',
      estimatedDuration: 'Durata Stimata',
      minutesUnit: 'min',
      calculateBtn: 'Calcola Preventivo',
    },
    wardrobe: {
      saveDesignTitle: 'Salva Design Attuale',
      designNamePlaceholder: 'es: French Perlata Matrimonio',
      occasionLabel: 'Occasione',
      saveToWardrobe: 'Salva nella Collezione',
      savedLooks: 'Look Salvati',
      loadLook: 'Carica',
      emptyWardrobe: 'Nessun look salvato.',
      eventCountdown: 'Conto alla Rovescia',
      eventTitlePlaceholder: 'es: Matrimonio, Vacanze',
      eventDateLabel: 'Data',
      addEvent: 'Aggiungi',
      daysUntil: 'giorni',
      bookSalonBy: 'Giorno ideale salone',
      emptyEvents: 'Aggiungi un evento per calcolare il giorno ideale del salone.',
    },
    upgradeModal: {
      eyebrow: 'NailCraft Studio Pro',
      title: 'Sblocca Tutto l’Atelier Senza Limiti',
      subtitle: 'Un unico abbonamento mensile per finish illimitati, cataloghi brand, schede salone HD e cloud.',
      limitReachedNotice: 'Hai terminato la tua anteprima gratuita — sblocca l’accesso illimitato per esportare e salvare.',
      planName: 'Accesso Completo Mensile',
      perMonth: '/ mese',
      benefits: [
        'Mixer Finish illimitato (Cromo, Opaco, Glitter, French, Ombré)',
        'Catalogo completo OPI, DND, Gelish & CND con codici reali',
        'Schede Salone HD in PNG e promemoria refill',
        'Studio Mani-Pedi e Misuratore Press-On calibrato',
        'Collezione Cloud illimitata e conto alla rovescia eventi',
      ],
      checkoutCta: 'Sblocca Pro Ora',
      preparingCheckout: 'Avvio sessione Stripe...',
      openStripeTab: 'Apri Pagina Stripe',
      waitingPayment: 'Completa il pagamento nella nuova scheda — lo studio si aggiorna automaticamente.',
      verifyNow: 'Verifica Pagamento',
      paymentNotCompleted: 'Pagamento non ancora completato. Termina su Stripe e poi verifica.',
      demoActivateCta: 'Attiva Pro',
      cancelAnytime: 'Disdici con 1 clic in qualsiasi momento · Web, iOS & Android',
      close: 'Più tardi',
      valueAnchor: 'Un errore dal vivo in salone costa 45 €+. Pro si ripaga prima del primo appuntamento.',
      proOnlyExportHint: 'Esportazione PNG HD e copia scheda sono incluse nel piano Pro.',
      paymentMethodsNote: 'Apple Pay · Google Pay · Carta · Attivazione immediata Stripe',
      comparisonFreeLabel: 'Gratuito',
      comparisonFreeValue: 'Forme base e 1 anteprima',
      comparisonProLabel: 'Pro Atelier',
      comparisonProValue: 'Illimitato + Schede Salone HD',
    },
    accountModal: {
      title: 'Account & Sincronizzazione',
      subtitle: 'Crea un account, personalizza il nome studio e gestisci il piano Pro.',
      brandNameLabel: 'Nome dello Studio',
      signInTab: 'Accedi',
      registerTab: 'Registrati',
      displayNamePlaceholder: 'Nome completo',
      signInEmail: 'Indirizzo Email',
      signInPassword: 'Password (min. 6 caratteri)',
      signInBtn: 'Accedi',
      registerBtn: 'Crea Account Studio',
      signOutBtn: 'Esci',
      upgradeNowBtn: 'Passa a Pro',
      authSuccess: 'Accesso effettuato.',
      checkEmailNotice: 'Controlla la tua email per confermare.',
      demoAccountHint: 'Account server e pagamenti Stripe attivi.',
      trialStatusTitle: 'Anteprime Pro Disponibili',
      resetTrialsBtn: 'Ripristina',
      supabaseStatus: 'Database Cloud',
      stripeStatus: 'Pagamenti',
      connected: 'Connesso',
      localDemoMode: 'Locale',
    },
    pwa: {
      installApp: 'Installa App',
      installIos: 'Installa iOS',
      iosTitle: 'Installa NailCraft Studio su iPhone',
      iosSteps: 'Tocca Condividi su Safari e scegli «Aggiungi alla schermata Home».',
      offlineBanner: 'Modalità offline — i tuoi look salvati restano disponibili.',
      close: 'Chiudi',
    },
    customPhoto: {
      studioModel: 'Modello Studio',
      myPhoto: 'Mia Foto',
      uploadOrEdit: 'Foto Mano / Piede',
      emptyHandTitle: 'Carica la foto della tua mano',
      emptyFootTitle: 'Carica la foto del tuo piede',
      emptyHint: 'Carica una foto al naturale senza smalto per provare colori e forme su di te.',
      uploadBtn: 'Carica Foto',
      modalTitle: 'Adatta Foto Mano e Piede',
      modalSubtitle: 'Carica una foto senza smalto e allinea i punti delle unghie sulla guida.',
      handTab: 'Foto Mano',
      footTab: 'Foto Piede',
      choosePhoto: 'Scegli Foto',
      takePhoto: 'Usa Fotocamera',
      guideHint: 'Scatta dall’alto e trascina foto o singole unghie fino a combaciare.',
      toggleGuide: 'Guida',
      photoZoom: 'Zoom Foto',
      photoRotate: 'Rotazione',
      selectedNailLabel: 'Unghia Selezionata',
      nailSize: 'Dimensione',
      nailTilt: 'Inclinazione',
      dragHint: 'Trascina la foto per spostarla oppure sposta ogni singola unghia.',
      resetTemplate: 'Ripristina',
      removePhoto: 'Rimuovi',
      saveAndUse: 'Salva e Usa',
      saving: 'Salvataggio...',
      savedCloud: 'Salvato nel tuo account.',
      savedLocal: 'Salvato su questo dispositivo.',
    },
  },
};
