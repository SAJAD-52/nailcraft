import { LanguageCode } from '../types/studio';

export interface BeautyCopy {
  navVault: string;
  privacyBadge: string;
  privacySubnote: string;
  uploadCroppedBtn: string;
  useStudioModelBtn: string;
  removePhotoBtn: string;
  saveToLookbookBtn: string;
  exportTechCardBtn: string;
  proExportHint: string;
  studioDomains: {
    nails: string;
    jewelry: string;
    hair: string;
    lips: string;
    eyes: string;
    perfume: string;
    books: string;
  };
  croppedModal: {
    title: string;
    privacyHeadline: string;
    privacyBody: string;
    choosePhoto: string;
    zoomLabel: string;
    rotateLabel: string;
    resetAlign: string;
    guideHint: string;
    eyeGuideLenses: string;
    eyeGuideSunglasses: string;
    saveCropped: string;
    cancel: string;
    zoneTitles: {
      neck: string;
      ear: string;
      hair: string;
      lips: string;
      eyes: string;
    };
    zoneTips: {
      neck: string;
      ear: string;
      hair: string;
      lips: string;
      eyes: string;
    };
  };
  jewelry: {
    title: string;
    subtitle: string;
    zoneLabel: string;
    zones: { hand_wrist: string; neck: string; ear: string };
    metalLabel: string;
    metals: { gold_18k: string; silver_white_gold: string; rose_gold: string };
    handSyncNote: string;
    editNailsShortcut: string;
    ringFingerLabel: string;
    ringStyleLabel: string;
    ringStyles: { solitaire: string; pave_band: string; signet: string; pearl_bypass: string; double_stack: string };
    braceletToggle: string;
    braceletStyles: { tennis: string; oval_bangle: string; pearl_chain: string; minimal_cuff: string };
    necklaceLengthLabel: string;
    lengths: { choker_35: string; princess_45: string; matinee_55: string };
    layeringToggle: string;
    pendantLabel: string;
    pendants: { solitaire_drop: string; medallion: string; baroque_pearl: string; bar_pendant: string };
    earPrimaryLabel: string;
    earStyles: { huggie_hoop: string; diamond_stud: string; sculpted_drop: string; pearl_crawler: string };
    secondPiercingToggle: string;
    helixCuffToggle: string;
    placementTitle: string;
    scaleLabel: string;
    rotateLabel: string;
    offsetXLabel: string;
    offsetYLabel: string;
    resetPlacement: string;
    ringSizeLabel: string;
    wristSizeLabel: string;
    techCardTitle: string;
  };
  hair: {
    title: string;
    subtitle: string;
    textureLabel: string;
    textures: { straight: string; wavy: string; curly: string; coily: string };
    modeLabel: string;
    modes: { full: string; balayage: string; highlights_ombre: string; root_touchup: string };
    shadeLabel: string;
    shades: {
      ash_blonde: string;
      caramel: string;
      chocolate_brown: string;
      copper: string;
      burgundy: string;
      blue_black: string;
    };
    warmCoolLabel: string;
    coolTag: string;
    warmTag: string;
    shineLabel: string;
    splitCompareLabel: string;
    beforeTag: string;
    afterTag: string;
    stylistCardTitle: string;
    formulaLevel: string;
    scheduleRootBtn: string;
  };
  lips: {
    title: string;
    subtitle: string;
    shapeLabel: string;
    shapes: { classic: string; full: string; cupids_bow: string };
    finishLabel: string;
    finishes: { matte: string; satin: string; gloss: string; liner_combo: string };
    shadeLabel: string;
    linerColorLabel: string;
    linerDepthLabel: string;
    matchWithNailsBtn: string;
    matchedBadge: string;
    customHexLabel: string;
  };
  eyes: {
    title: string;
    subtitle: string;
    tabLenses: string;
    tabSunglasses: string;
    lensShadeLabel: string;
    lensOpacityLabel: string;
    naturalIrisLabel: string;
    lenses: {
      honey_hazel: string;
      misty_grey: string;
      olive_green: string;
      natural_blue: string;
      warm_amber: string;
      espresso_depth: string;
    };
    frameShapeLabel: string;
    frameShapes: {
      cat_eye: string;
      oversized: string;
      aviator: string;
      rectangular: string;
      round: string;
      wayfarer: string;
    };
    frameMaterialLabel: string;
    frameMaterials: { black: string; tortoiseshell: string; gold_wire: string; silver: string };
    lensTintLabel: string;
    lensTints: { gradient_brown: string; smoke_grey: string; rose: string; emerald: string };
    tintDensityLabel: string;
    dragHint: string;
  };
  vault: {
    hubTitle: string;
    hubSubtitle: string;
    signInPrompt: string;
    signInBtn: string;
    tabs: { lookbook: string; beautyId: string; planner: string };
    lookbook: {
      builderTitle: string;
      lookTitlePlaceholder: string;
      occasionLabel: string;
      occasions: { Daily: string; Work: string; Wedding: string; Evening: string };
      scopeComplete: string;
      scopeCurrentStudio: string;
      saveLookBtn: string;
      freeQuotaNote: string;
      filterAll: string;
      loadIntoStudios: string;
      exportLookCard: string;
      deleteLook: string;
      emptyTitle: string;
      emptySubtitle: string;
      includesLabel: string;
    };
    beautyId: {
      title: string;
      subtitle: string;
      undertoneLabel: string;
      undertones: {
        cool_fair: string;
        neutral_fair: string;
        warm_light: string;
        warm_medium: string;
        olive_tan: string;
        deep_espresso: string;
      };
      metalLabel: string;
      eyeColorLabel: string;
      hairToneLabel: string;
      hairTextureLabel: string;
      ringSizeLabel: string;
      wristLabel: string;
      pressOnSummaryTitle: string;
      openSizerBtn: string;
      saveProfileBtn: string;
      savedNotice: string;
    };
    planner: {
      urgentBannerTitle: string;
      urgentBannerBody: string;
      enableAlertsBtn: string;
      alertsEnabledLabel: string;
      testAlertBtn: string;
      newSessionTitle: string;
      sessionTitlePlaceholder: string;
      categoryLabel: string;
      categories: { nails: string; makeup: string; hair: string; skincare: string };
      dateTimeLabel: string;
      recurrenceLabel: string;
      recurrences: { once: string; biweekly: string; monthly: string };
      proRecurrenceHint: string;
      linkedLookLabel: string;
      noLinkedLook: string;
      salonPlaceholder: string;
      addSessionBtn: string;
      freeSessionQuotaNote: string;
      calendarHeading: string;
      timelineHeading: string;
      downloadIcsBtn: string;
      copyReminderBtn: string;
      copiedMsg: string;
      emptySessions: string;
      within24hTag: string;
    };
  };
}

const EN_BEAUTY: BeautyCopy = {
  navVault: 'Beauty Vault',
  privacyBadge: 'Privacy First · No Full-Face Required',
  privacySubnote: 'Upload cropped partial zones only (hand, hair back, lips, eye, neck, ear) or style on built-in studio models.',
  uploadCroppedBtn: 'Upload Cropped Photo',
  useStudioModelBtn: 'Studio Model',
  removePhotoBtn: 'Remove Photo',
  saveToLookbookBtn: 'Save to Lookbook',
  exportTechCardBtn: 'Export HD Salon Card',
  proExportHint: 'HD PNG Salon & Stylist Cards are included in Pro',
  studioDomains: {
    nails: 'Nails',
    jewelry: 'Jewelry',
    hair: 'Hair Color',
    lips: 'Lips',
    eyes: 'Eyes & Shades',
    perfume: 'Parfum Quiz',
    books: 'Book Salon',
  },
  croppedModal: {
    title: 'Cropped Zone Upload',
    privacyHeadline: 'No full-face photo ever required',
    privacyBody: 'Keep your identity private—frame only the close-up zone needed for fitting. Saved encrypted to your account.',
    choosePhoto: 'Choose Cropped Photo',
    zoomLabel: 'Zoom / Size',
    rotateLabel: 'Tilt',
    resetAlign: 'Reset Fit',
    guideHint: 'Drag, shrink, or enlarge your photo to align it with the dashed studio guide.',
    eyeGuideLenses: 'Iris Lens Guide',
    eyeGuideSunglasses: 'Sunglasses Guide',
    saveCropped: 'Use Cropped Photo',
    cancel: 'Cancel',
    zoneTitles: {
      neck: 'Collarbone & Neck Zone',
      ear: 'Ear Profile Zone',
      hair: 'Back / Side Hair Photo',
      lips: 'Cropped Lip Zone',
      eyes: 'Cropped Eye / Brow Bridge',
    },
    zoneTips: {
      neck: 'Frame from jawline down to collarbone in soft daylight.',
      ear: 'Capture a close side view of your ear without full face.',
      hair: 'Photograph the back or side of your hair away from your face.',
      lips: 'Crop tightly around the mouth and chin area only.',
      eyes: 'Frame just one eye for lenses or both brow arches for sunglasses.',
    },
  },
  jewelry: {
    title: 'Jewelry Try-On',
    subtitle: 'Test rings & wristwear on your live Nail Studio hand, plus necklace lengths and ear stacks.',
    zoneLabel: 'Try-On Zone',
    zones: { hand_wrist: 'Hand & Wrist', neck: 'Neck', ear: 'Ear Stack' },
    metalLabel: 'Precious Metal',
    metals: { gold_18k: '18K Yellow Gold', silver_white_gold: 'Silver / White Gold', rose_gold: 'Rose Gold' },
    handSyncNote: 'Synced live with your Nail Studio hand & active polish shade.',
    editNailsShortcut: 'Adjust Nails',
    ringFingerLabel: 'Ring Finger',
    ringStyleLabel: 'Ring Silhouette',
    ringStyles: {
      solitaire: 'Solitaire',
      pave_band: 'Pavé Band',
      signet: 'Signet',
      pearl_bypass: 'Pearl Bypass',
      double_stack: 'Double Stack',
    },
    braceletToggle: 'Wrist Bracelet',
    braceletStyles: {
      tennis: 'Diamond Tennis',
      oval_bangle: 'Sculpted Bangle',
      pearl_chain: 'Pearl Link',
      minimal_cuff: 'Minimal Cuff',
    },
    necklaceLengthLabel: 'Chain Length',
    lengths: { choker_35: 'Choker · 35 cm', princess_45: 'Princess · 45 cm', matinee_55: 'Matinee · 55 cm' },
    layeringToggle: 'Add Layered Collar Chain',
    pendantLabel: 'Pendant',
    pendants: {
      solitaire_drop: 'Diamond Drop',
      medallion: 'Coin Medallion',
      baroque_pearl: 'Baroque Pearl',
      bar_pendant: 'Sleek Bar',
    },
    earPrimaryLabel: 'Lobe Piece',
    earStyles: {
      huggie_hoop: 'Huggie Hoop',
      diamond_stud: 'Solitaire Stud',
      sculpted_drop: 'Sculpted Drop',
      pearl_crawler: 'Pearl Crawler',
    },
    secondPiercingToggle: '2nd Lobe Stud',
    helixCuffToggle: 'Helix Ear Cuff',
    placementTitle: 'Fit & Real-Scale Calibration',
    scaleLabel: 'Scale',
    rotateLabel: 'Tilt',
    offsetXLabel: 'Horizontal',
    offsetYLabel: 'Vertical',
    resetPlacement: 'Center Reset',
    ringSizeLabel: 'EU Ring Size',
    wristSizeLabel: 'Wrist (cm)',
    techCardTitle: 'Jewelry Fitting Card',
  },
  hair: {
    title: 'Hair Color Studio',
    subtitle: 'Preview full dye, balayage, ombré, and root touch-ups on back/side hair—never full face.',
    textureLabel: 'Hair Texture',
    textures: { straight: 'Straight', wavy: 'Soft Waves', curly: 'Curly', coily: 'Coily' },
    modeLabel: 'Color Technique',
    modes: {
      full: 'Full Color',
      balayage: 'Balayage',
      highlights_ombre: 'Highlights / Ombré',
      root_touchup: 'Root Touch-Up',
    },
    shadeLabel: 'Salon Formula Shade',
    shades: {
      ash_blonde: 'Ash Blonde',
      caramel: 'Caramel',
      chocolate_brown: 'Chocolate',
      copper: 'Copper',
      burgundy: 'Burgundy',
      blue_black: 'Blue-Black',
    },
    warmCoolLabel: 'Undertone Balance',
    coolTag: 'Cool / Ash',
    warmTag: 'Warm / Golden',
    shineLabel: 'Gloss & Shine',
    splitCompareLabel: 'Before / After Split',
    beforeTag: 'Before',
    afterTag: 'After',
    stylistCardTitle: 'Hairstylist Technical Card',
    formulaLevel: 'Color Level',
    scheduleRootBtn: 'Schedule Root Touch-Up',
  },
  lips: {
    title: 'Lips Studio',
    subtitle: 'Test couture lip shades and finishes on cropped lip photos or skin-matched templates.',
    shapeLabel: 'Lip Silhouette',
    shapes: { classic: 'Classic', full: 'Full Plush', cupids_bow: 'Defined Bow' },
    finishLabel: 'Lip Finish',
    finishes: { matte: 'Velvet Matte', satin: 'Cream Satin', gloss: 'Mirror Gloss', liner_combo: 'Liner + Satin' },
    shadeLabel: 'Couture Shades',
    linerColorLabel: 'Contour Liner Shade',
    linerDepthLabel: 'Liner Definition',
    matchWithNailsBtn: 'Match with Nail Shade',
    matchedBadge: 'Harmonized with Nails',
    customHexLabel: 'Custom Hex',
  },
  eyes: {
    title: 'Eyes, Lenses & Shades',
    subtitle: 'Preview colored contact lenses and designer sunglasses on cropped eye/brow-bridge zones.',
    tabLenses: 'Contact Lenses',
    tabSunglasses: 'Sunglasses',
    lensShadeLabel: 'Iris Lens Shade',
    lensOpacityLabel: 'Iris Blend & Opacity',
    naturalIrisLabel: 'Base Natural Eye',
    lenses: {
      honey_hazel: 'Honey Hazel',
      misty_grey: 'Misty Grey',
      olive_green: 'Olive Green',
      natural_blue: 'Natural Blue',
      warm_amber: 'Warm Amber',
      espresso_depth: 'Espresso',
    },
    frameShapeLabel: 'Frame Silhouette',
    frameShapes: {
      cat_eye: 'Cat-Eye',
      oversized: 'Oversized',
      aviator: 'Aviator',
      rectangular: 'Rectangular',
      round: 'Round',
      wayfarer: 'Wayfarer',
    },
    frameMaterialLabel: 'Frame Material',
    frameMaterials: { black: 'Obsidian Black', tortoiseshell: 'Tortoiseshell', gold_wire: 'Gold Wire', silver: 'Silver' },
    lensTintLabel: 'Lens Tint',
    lensTints: { gradient_brown: 'Gradient Brown', smoke_grey: 'Smoke Grey', rose: 'Rose Tint', emerald: 'Emerald' },
    tintDensityLabel: 'Tint Darkness',
    dragHint: 'Drag directly on the frame or use sliders below to align width and tilt.',
  },
  vault: {
    hubTitle: 'My Beauty Vault & Monthly Planner',
    hubSubtitle: 'Your saved multi-studio looks, calibrated Beauty ID, and 24-hour smart appointment planner.',
    signInPrompt: 'Sign in with your account to sync your Beauty ID, Lookbook, and 24-hour session reminders across devices.',
    signInBtn: 'Sign In / Create Account',
    tabs: { lookbook: 'My Lookbook', beautyId: 'My Beauty ID', planner: 'Monthly Planner' },
    lookbook: {
      builderTitle: 'Save New Look',
      lookTitlePlaceholder: 'e.g. Riviera Wedding Harmony',
      occasionLabel: 'Occasion',
      occasions: { Daily: 'Daily', Work: 'Work', Wedding: 'Wedding', Evening: 'Evening' },
      scopeComplete: 'Complete 5-Studio Look',
      scopeCurrentStudio: 'Current Studio Only',
      saveLookBtn: 'Save to Portfolio',
      freeQuotaNote: 'Free plan: up to 2 saved looks',
      filterAll: 'All',
      loadIntoStudios: 'Load into Studios',
      exportLookCard: 'Export HD Look Card',
      deleteLook: 'Delete',
      emptyTitle: 'Your Lookbook is ready',
      emptySubtitle: 'Combine your active Nail, Jewelry, Hair, Lip, and Eye selections into reusable occasion looks.',
      includesLabel: 'Includes',
    },
    beautyId: {
      title: 'Personal Beauty ID',
      subtitle: 'Calibrated once, reused across every studio automatically.',
      undertoneLabel: 'Skin Undertone',
      undertones: {
        cool_fair: 'Cool Fair',
        neutral_fair: 'Neutral Fair',
        warm_light: 'Warm Light',
        warm_medium: 'Warm Medium',
        olive_tan: 'Olive / Golden Tan',
        deep_espresso: 'Deep Espresso',
      },
      metalLabel: 'Preferred Jewelry Metal',
      eyeColorLabel: 'Natural Eye Color',
      hairToneLabel: 'Natural Hair Tone',
      hairTextureLabel: 'Hair Texture',
      ringSizeLabel: 'Ring Size (EU)',
      wristLabel: 'Wrist Size (cm)',
      pressOnSummaryTitle: 'Saved 10 Press-On Sizes (mm)',
      openSizerBtn: 'Calibrate Press-On Sizes',
      saveProfileBtn: 'Save Beauty ID',
      savedNotice: 'Beauty ID synced to your profile.',
    },
    planner: {
      urgentBannerTitle: '24-Hour Session Alert',
      urgentBannerBody: 'You have an upcoming beauty appointment within the next 24 hours.',
      enableAlertsBtn: 'Enable Browser Alerts',
      alertsEnabledLabel: 'Browser Alerts Active',
      testAlertBtn: 'Preview 24h Alert',
      newSessionTitle: 'Schedule Beauty Session',
      sessionTitlePlaceholder: 'e.g. Gel Refill & Bridal Lip Prep',
      categoryLabel: 'Routine Category',
      categories: { nails: 'Nail Refill', makeup: 'Makeup Session', hair: 'Hair Dye / Care', skincare: 'Skincare' },
      dateTimeLabel: 'Date & Time',
      recurrenceLabel: 'Repeat',
      recurrences: { once: 'One-Time', biweekly: 'Every 2 Weeks (Pro)', monthly: 'Monthly (Pro)' },
      proRecurrenceHint: 'Recurring auto-schedules unlock with Pro.',
      linkedLookLabel: 'Link Lookbook Design',
      noLinkedLook: 'No linked look',
      salonPlaceholder: 'Salon or Stylist Name (optional)',
      addSessionBtn: 'Add Session',
      freeSessionQuotaNote: 'Free plan: up to 2 active sessions',
      calendarHeading: 'Monthly Calendar',
      timelineHeading: 'Upcoming Routine Timeline',
      downloadIcsBtn: 'Add to Calendar (.ics)',
      copyReminderBtn: 'Copy Reminder Message',
      copiedMsg: 'Reminder copied',
      emptySessions: 'No beauty sessions scheduled yet. Plan your next refill, hair touch-up, or glam session.',
      within24hTag: 'Within 24h',
    },
  },
};

const FR_BEAUTY: BeautyCopy = {
  navVault: 'Coffre Beauté',
  privacyBadge: 'Confidentialité · Aucun Visage Requis',
  privacySubnote: 'Importez uniquement des zones recadrées (main, dos des cheveux, lèvres, œil, cou, oreille) ou utilisez nos modèles studio.',
  uploadCroppedBtn: 'Photo Recadrée',
  useStudioModelBtn: 'Modèle Studio',
  removePhotoBtn: 'Retirer Photo',
  saveToLookbookBtn: 'Enregistrer Look',
  exportTechCardBtn: 'Fiche Salon HD',
  proExportHint: 'L’export PNG HD des fiches techniques est inclus dans Pro',
  studioDomains: {
    nails: 'Ongles',
    jewelry: 'Bijoux',
    hair: 'Cheveux',
    lips: 'Lèvres',
    eyes: 'Yeux & Solaires',
    perfume: 'Quiz Parfum',
    books: 'Salon Livres',
  },
  croppedModal: {
    title: 'Import Zone Recadrée',
    privacyHeadline: 'Aucune photo visage complet requise',
    privacyBody: 'Préservez votre anonymat : cadrez uniquement la zone utile. Stocké en sécurité dans votre compte.',
    choosePhoto: 'Choisir une photo recadrée',
    zoomLabel: 'Taille / Zoom',
    rotateLabel: 'Inclinaison',
    resetAlign: 'Réinitialiser',
    guideHint: 'Déplacez, réduisez ou agrandissez la photo pour l’aligner sur le repère pointillé.',
    eyeGuideLenses: 'Repère Lentilles',
    eyeGuideSunglasses: 'Repère Solaires',
    saveCropped: 'Utiliser cette zone',
    cancel: 'Annuler',
    zoneTitles: {
      neck: 'Zone Cou & Clavicules',
      ear: 'Profil d’Oreille',
      hair: 'Arrière / Côté Cheveux',
      lips: 'Zone Lèvres Recadrée',
      eyes: 'Œil ou Pont Sourcilier',
    },
    zoneTips: {
      neck: 'Cadrez sous le menton jusqu’aux clavicules en lumière naturelle.',
      ear: 'Prenez une photo rapprochée de l’oreille de profil.',
      hair: 'Photographiez l’arrière ou le côté de la chevelure sans le visage.',
      lips: 'Recadrez strictement autour des lèvres et du menton.',
      eyes: 'Cadrez un œil pour les lentilles ou le pont sourcilier pour les lunettes.',
    },
  },
  jewelry: {
    title: 'Studio Bijoux',
    subtitle: 'Essayez bagues et bracelets sur votre main du Studio Ongles, colliers et accumulations d’oreilles.',
    zoneLabel: 'Zone d’Essai',
    zones: { hand_wrist: 'Main & Poignet', neck: 'Cou', ear: 'Oreille' },
    metalLabel: 'Métal Précieux',
    metals: { gold_18k: 'Or Jaune 18K', silver_white_gold: 'Argent / Or Blanc', rose_gold: 'Or Rose' },
    handSyncNote: 'Synchronisé en direct avec votre main et vernis du Studio Ongles.',
    editNailsShortcut: 'Ajuster Ongles',
    ringFingerLabel: 'Doigt',
    ringStyleLabel: 'Style de Bague',
    ringStyles: {
      solitaire: 'Solitaire',
      pave_band: 'Anneau Pavé',
      signet: 'Chevalière',
      pearl_bypass: 'Perle Ouverte',
      double_stack: 'Double Anneau',
    },
    braceletToggle: 'Bracelet Poignet',
    braceletStyles: {
      tennis: 'Rivière Diamants',
      oval_bangle: 'Jonc Sculpté',
      pearl_chain: 'Chaîne Perles',
      minimal_cuff: 'Manchette Fine',
    },
    necklaceLengthLabel: 'Longueur Collier',
    lengths: { choker_35: 'Ras-de-cou · 35 cm', princess_45: 'Princesse · 45 cm', matinee_55: 'Matinée · 55 cm' },
    layeringToggle: 'Superposer Chaîne Fine',
    pendantLabel: 'Pendentif',
    pendants: {
      solitaire_drop: 'Goutte Diamant',
      medallion: 'Médaille',
      baroque_pearl: 'Perle Baroque',
      bar_pendant: 'Barre Épurée',
    },
    earPrimaryLabel: 'Boucle Principale',
    earStyles: {
      huggie_hoop: 'Créole Fine',
      diamond_stud: 'Puce Diamant',
      sculpted_drop: 'Pendante',
      pearl_crawler: 'Grimpante Perle',
    },
    secondPiercingToggle: '2e Trou Puce',
    helixCuffToggle: 'Bague d’Oreille Hélix',
    placementTitle: 'Ajustement & Échelle Réelle',
    scaleLabel: 'Taille',
    rotateLabel: 'Angle',
    offsetXLabel: 'Horizontal',
    offsetYLabel: 'Vertical',
    resetPlacement: 'Recentrer',
    ringSizeLabel: 'Taille Bague (EU)',
    wristSizeLabel: 'Poignet (cm)',
    techCardTitle: 'Fiche Bijoux',
  },
  hair: {
    title: 'Studio Coloration Cheveux',
    subtitle: 'Visualisez coloration, balayage, ombré et retouche racines sur photo arrière/côté sans visage.',
    textureLabel: 'Texture',
    textures: { straight: 'Lisses', wavy: 'Ondulés', curly: 'Bouclés', coily: 'Crépus' },
    modeLabel: 'Technique',
    modes: {
      full: 'Couleur Complète',
      balayage: 'Balayage',
      highlights_ombre: 'Mèches / Ombré',
      root_touchup: 'Retouche Racines',
    },
    shadeLabel: 'Nuancier Salon',
    shades: {
      ash_blonde: 'Blond Cendré',
      caramel: 'Caramel',
      chocolate_brown: 'Chocolat',
      copper: 'Cuivré',
      burgundy: 'Bordeaux',
      blue_black: 'Noir Bleuté',
    },
    warmCoolLabel: 'Équilibre Reflets',
    coolTag: 'Froid / Cendré',
    warmTag: 'Chaud / Doré',
    shineLabel: 'Brillance',
    splitCompareLabel: 'Curseur Avant / Après',
    beforeTag: 'Avant',
    afterTag: 'Après',
    stylistCardTitle: 'Fiche Technique Coiffeur',
    formulaLevel: 'Hauteur de Ton',
    scheduleRootBtn: 'Planifier Retouche Racines',
  },
  lips: {
    title: 'Studio Lèvres',
    subtitle: 'Testez finis mat, satin, gloss et crayon contour sur photo recadrée ou modèle calibré.',
    shapeLabel: 'Forme',
    shapes: { classic: 'Classique', full: 'Pulpeuses', cupids_bow: 'Arc Défini' },
    finishLabel: 'Fini',
    finishes: { matte: 'Mat Velours', satin: 'Satin Crème', gloss: 'Gloss Miroir', liner_combo: 'Crayon + Satin' },
    shadeLabel: 'Teintes Couture',
    linerColorLabel: 'Crayon Contour',
    linerDepthLabel: 'Intensité Contour',
    matchWithNailsBtn: 'Accorder au Vernis',
    matchedBadge: 'Harmonisé aux Ongles',
    customHexLabel: 'Code Hex',
  },
  eyes: {
    title: 'Yeux, Lentilles & Solaires',
    subtitle: 'Testez lentilles colorées et solaires sur photo recadrée sans visage complet.',
    tabLenses: 'Lentilles',
    tabSunglasses: 'Solaires',
    lensShadeLabel: 'Teinte de Lentille',
    lensOpacityLabel: 'Fusion & Opacité Iris',
    naturalIrisLabel: 'Iris Naturel',
    lenses: {
      honey_hazel: 'Miel Noisette',
      misty_grey: 'Gris Brume',
      olive_green: 'Vert Olive',
      natural_blue: 'Bleu Naturel',
      warm_amber: 'Ambre Chaud',
      espresso_depth: 'Expresso',
    },
    frameShapeLabel: 'Monture',
    frameShapes: {
      cat_eye: 'Œil de Chat',
      oversized: 'Oversize',
      aviator: 'Aviateur',
      rectangular: 'Rectangulaire',
      round: 'Ronde',
      wayfarer: 'Wayfarer',
    },
    frameMaterialLabel: 'Matière',
    frameMaterials: { black: 'Noir Obsidienne', tortoiseshell: 'Écaille', gold_wire: 'Fil Or', silver: 'Argent' },
    lensTintLabel: 'Teinte Verres',
    lensTints: { gradient_brown: 'Brun Dégradé', smoke_grey: 'Gris Fumé', rose: 'Rosé', emerald: 'Émeraude' },
    tintDensityLabel: 'Intensité Teinte',
    dragHint: 'Déplacez la monture directement sur le visuel ou utilisez les curseurs.',
  },
  vault: {
    hubTitle: 'Mon Coffre Beauté & Agenda Mensuel',
    hubSubtitle: 'Vos looks multi-studios enregistrés, votre Beauty ID et vos rappels 24h.',
    signInPrompt: 'Connectez-vous pour synchroniser votre Beauty ID, votre Lookbook et vos rappels 24h sur tous vos appareils.',
    signInBtn: 'Connexion / Créer Compte',
    tabs: { lookbook: 'Mon Lookbook', beautyId: 'Mon Beauty ID', planner: 'Agenda Mensuel' },
    lookbook: {
      builderTitle: 'Enregistrer un Look',
      lookTitlePlaceholder: 'ex. Harmonie Mariage Riviera',
      occasionLabel: 'Occasion',
      occasions: { Daily: 'Quotidien', Work: 'Bureau', Wedding: 'Mariage', Evening: 'Soirée' },
      scopeComplete: 'Look Complet 5 Studios',
      scopeCurrentStudio: 'Studio Actuel Uniquement',
      saveLookBtn: 'Enregistrer dans le Portfolio',
      freeQuotaNote: 'Gratuit : jusqu’à 2 looks enregistrés',
      filterAll: 'Tous',
      loadIntoStudios: 'Charger dans les Studios',
      exportLookCard: 'Exporter Fiche HD',
      deleteLook: 'Supprimer',
      emptyTitle: 'Votre Lookbook est prêt',
      emptySubtitle: 'Associez ongles, bijoux, cheveux, lèvres et regard en looks réutilisables par occasion.',
      includesLabel: 'Contient',
    },
    beautyId: {
      title: 'Profil Beauty ID',
      subtitle: 'Calibré une fois, appliqué automatiquement à chaque studio.',
      undertoneLabel: 'Sous-ton de Peau',
      undertones: {
        cool_fair: 'Clair Froid',
        neutral_fair: 'Clair Neutre',
        warm_light: 'Moyen Doré',
        warm_medium: 'Hâlé Chaud',
        olive_tan: 'Mat Olive',
        deep_espresso: 'Ébène Profond',
      },
      metalLabel: 'Métal Préféré',
      eyeColorLabel: 'Couleur Naturelle des Yeux',
      hairToneLabel: 'Teinte Naturelle Cheveux',
      hairTextureLabel: 'Texture Cheveux',
      ringSizeLabel: 'Taille Bague (EU)',
      wristLabel: 'Tour de Poignet (cm)',
      pressOnSummaryTitle: '10 Tailles Press-On (mm)',
      openSizerBtn: 'Calibrer Press-On',
      saveProfileBtn: 'Sauvegarder Beauty ID',
      savedNotice: 'Beauty ID synchronisé.',
    },
    planner: {
      urgentBannerTitle: 'Alerte Rendez-vous 24h',
      urgentBannerBody: 'Vous avez une séance beauté prévue dans moins de 24 heures.',
      enableAlertsBtn: 'Activer Notifications',
      alertsEnabledLabel: 'Alertes Activées',
      testAlertBtn: 'Tester Alerte 24h',
      newSessionTitle: 'Planifier une Séance',
      sessionTitlePlaceholder: 'ex. Remplissage Gel & Lèvres Mariage',
      categoryLabel: 'Catégorie',
      categories: { nails: 'Ongles', makeup: 'Maquillage', hair: 'Coiffure / Coloration', skincare: 'Soin Visage' },
      dateTimeLabel: 'Date & Heure',
      recurrenceLabel: 'Récurrence',
      recurrences: { once: 'Unique', biweekly: 'Toutes les 2 sem. (Pro)', monthly: 'Mensuelle (Pro)' },
      proRecurrenceHint: 'Les rappels récurrents automatiques sont réservés à Pro.',
      linkedLookLabel: 'Associer un Look',
      noLinkedLook: 'Aucun look associé',
      salonPlaceholder: 'Nom du salon ou praticienne (optionnel)',
      addSessionBtn: 'Ajouter à l’Agenda',
      freeSessionQuotaNote: 'Gratuit : jusqu’à 2 séances actives',
      calendarHeading: 'Calendrier du Mois',
      timelineHeading: 'Prochaines Séances',
      downloadIcsBtn: 'Ajouter au Calendrier (.ics)',
      copyReminderBtn: 'Copier Message Rappel',
      copiedMsg: 'Message copié',
      emptySessions: 'Aucune séance planifiée. Programmez votre prochain remplissage ou coloration.',
      within24hTag: 'Dans 24h',
    },
  },
};

const AR_BEAUTY: BeautyCopy = {
  navVault: 'خزانة الجمال',
  privacyBadge: 'خصوصية تامة · بدون الحاجة لصورة الوجه',
  privacySubnote: 'ارفعي صوراً مقصوصة لجزء محدد فقط (اليد، الشعر من الخلف، الشفاه، العين، العنق، الأذن) أو استعملي نماذج الاستوديو.',
  uploadCroppedBtn: 'رفع صورة مقصوصة',
  useStudioModelBtn: 'نموذج الاستوديو',
  removePhotoBtn: 'حذف الصورة',
  saveToLookbookBtn: 'حفظ في الإطلالات',
  exportTechCardBtn: 'تصدير بطاقة الصالون HD',
  proExportHint: 'تصدير بطاقات الصالون والمواصفات عالية الدقة متاح لمشتركات Pro',
  studioDomains: {
    nails: 'الأظافر',
    jewelry: 'المجوهرات',
    hair: 'صبغة الشعر',
    lips: 'الشفاه',
    eyes: 'العيون والنظارات',
    perfume: 'اختبار العطر',
    books: 'مقترح الكتب',
  },
  croppedModal: {
    title: 'رفع صورة لجزء محدد فقط',
    privacyHeadline: 'لا يُطلب أبداً تصوير الوجه كاملاً',
    privacyBody: 'حافظي على خصوصيتك: التقطي فقط المنطقة القريبة المطلوبة للتجربة، وتُحفظ بأمان في حسابك.',
    choosePhoto: 'اختاري صورة مقصوصة',
    zoomLabel: 'تكبير / تصغير',
    rotateLabel: 'تدوير',
    resetAlign: 'إعادة ضبط',
    guideHint: 'اسحبي الصورة وكبّريها أو صغّريها مع التدوير حتى تتطابق مع المعلم المتقطع.',
    eyeGuideLenses: 'معلم العدسة',
    eyeGuideSunglasses: 'معلم النظارات',
    saveCropped: 'اعتماد الصورة',
    cancel: 'إلغاء',
    zoneTitles: {
      neck: 'منطقة العنق والترقوة',
      ear: 'صورة جانبية للأذن',
      hair: 'صورة خلفية أو جانبية للشعر',
      lips: 'منطقة الشفاه فقط',
      eyes: 'العين أو أعلى جسر الأنف',
    },
    zoneTips: {
      neck: 'صوّري من أسفل الذقن حتى الترقوة في إضاءة نهارية هادئة.',
      ear: 'التقطي لقطة قريبة للأذن فقط بدون إظهار الوجه.',
      hair: 'صوّري الشعر من الخلف أو الجانب بعيداً عن ملامح الوجه.',
      lips: 'قصّي الصورة لتشمل الشفاه ومحيطها فقط.',
      eyes: 'ضعي القزحية داخل الدائرة للعدسات أو العينين على معلم النظارات.',
    },
  },
  jewelry: {
    title: 'استوديو المجوهرات',
    subtitle: 'جرّبي الخواتم والأساور على يدك في استوديو الأظافر، مع تجربة السلاسل وأقراط الأذن.',
    zoneLabel: 'منطقة التجربة',
    zones: { hand_wrist: 'اليد والمعصم', neck: 'العنق', ear: 'الأذن' },
    metalLabel: 'نوع المعدن',
    metals: { gold_18k: 'ذهب أصفر 18K', silver_white_gold: 'فضة / ذهب أبيض', rose_gold: 'ذهب وردي' },
    handSyncNote: 'متزامن مباشرة مع يدك ولون طلاء أظافرك الحالي.',
    editNailsShortcut: 'تعديل الأظافر',
    ringFingerLabel: 'الأصبع',
    ringStyleLabel: 'تصميم الخاتم',
    ringStyles: {
      solitaire: 'سوليتير ماسي',
      pave_band: 'دبلة مرصعة',
      signet: 'خاتم سينييه',
      pearl_bypass: 'لؤلؤ مفتوح',
      double_stack: 'خاتم مزدوج',
    },
    braceletToggle: 'سوار المعصم',
    braceletStyles: {
      tennis: 'سوار تنس ماسي',
      oval_bangle: 'سوار بيضاوي',
      pearl_chain: 'سلسال لؤلؤ',
      minimal_cuff: 'سوار ناعم مفتوح',
    },
    necklaceLengthLabel: 'طول السلسال',
    lengths: { choker_35: 'تشوكر · 35 سم', princess_45: 'برنسيس · 45 سم', matinee_55: 'ماتينيه · 55 سم' },
    layeringToggle: 'إضافة طبقة سلسال ثانية',
    pendantLabel: 'التعليقة',
    pendants: {
      solitaire_drop: 'قطرة ماسية',
      medallion: 'ميدالية',
      baroque_pearl: 'لؤلؤة باروك',
      bar_pendant: 'شريط ذهبي ناعم',
    },
    earPrimaryLabel: 'القرط الرئيسي',
    earStyles: {
      huggie_hoop: 'حلقة ناعمة',
      diamond_stud: 'فص ماسي',
      sculpted_drop: 'قرط متدلي',
      pearl_crawler: 'متسلّق لؤلؤي',
    },
    secondPiercingToggle: 'قرط الثقب الثاني',
    helixCuffToggle: 'حلق غضروف الأذن',
    placementTitle: 'ضبط الموضع والمقاس الحقيقي',
    scaleLabel: 'الحجم',
    rotateLabel: 'الميلان',
    offsetXLabel: 'أفقي',
    offsetYLabel: 'عمودي',
    resetPlacement: 'إعادة التوسيط',
    ringSizeLabel: 'مقاس الخاتم (EU)',
    wristSizeLabel: 'مقاس المعصم (سم)',
    techCardTitle: 'بطاقة مواصفات المجوهرات',
  },
  hair: {
    title: 'استوديو صبغة الشعر',
    subtitle: 'عايني الصبغة الكاملة، البالياج، الأومبريه ورتوش الجذور على صورة خلفية للشعر بدون وجه.',
    textureLabel: 'طبيعة الشعر',
    textures: { straight: 'ناعم مفرود', wavy: 'مموج ناعم', curly: 'كيرلي', coily: 'ملفوف كثيف' },
    modeLabel: 'تقنية الصبغ',
    modes: {
      full: 'صبغة كاملة',
      balayage: 'بالياج متدرج',
      highlights_ombre: 'خصلات / أومبريه',
      root_touchup: 'رتوش الجذور',
    },
    shadeLabel: 'درجة الصالون',
    shades: {
      ash_blonde: 'أشقر رمادي',
      caramel: 'كراميل دافئ',
      chocolate_brown: 'بني شوكولاتة',
      copper: 'نحاسي جذاب',
      burgundy: 'برغندي عنابي',
      blue_black: 'أسود مزرق',
    },
    warmCoolLabel: 'توازن الدرجة',
    coolTag: 'بارد / رمادي',
    warmTag: 'دافئ / ذهبي',
    shineLabel: 'قوة اللمعان',
    splitCompareLabel: 'مقارنة قبل وبعد',
    beforeTag: 'قبل',
    afterTag: 'بعد',
    stylistCardTitle: 'بطاقة خبير الشعر',
    formulaLevel: 'درجة التفتيح',
    scheduleRootBtn: 'جدولة تذكير رتوش الجذور',
  },
  lips: {
    title: 'استوديو الشفاه',
    subtitle: 'جرّبي درجات الروج والمحدد واللمسات النهائية على صورة مقصوصة للشفاه أو نموذج بشرتك.',
    shapeLabel: 'شكل الشفاه',
    shapes: { classic: 'كلاسيكي', full: 'ممتلئ', cupids_bow: 'محدد القوس' },
    finishLabel: 'الملمس النهائي',
    finishes: { matte: 'مات مخملي', satin: 'ساتان كريمي', gloss: 'جلوس لامع', liner_combo: 'محدد + ساتان' },
    shadeLabel: 'درجات الروج المختارة',
    linerColorLabel: 'لون محدد الشفاه',
    linerDepthLabel: 'وضوح التحديد',
    matchWithNailsBtn: 'تنسيق مع لون الأظافر',
    matchedBadge: 'متناسق مع الأظافر',
    customHexLabel: 'لون مخصص',
  },
  eyes: {
    title: 'العيون والعدسات والنظارات',
    subtitle: 'عايني العدسات اللاصقة والنظارات الشمسية على لقطة مقربة للعين أو جسر الأنف.',
    tabLenses: 'العدسات الملونة',
    tabSunglasses: 'النظارات الشمسية',
    lensShadeLabel: 'درجة العدسة',
    lensOpacityLabel: 'شفافية واندماج العدسة',
    naturalIrisLabel: 'لون العين الطبيعي',
    lenses: {
      honey_hazel: 'عسلي دافئ',
      misty_grey: 'رمادي ضبابي',
      olive_green: 'أخضر زيتوني',
      natural_blue: 'أزرق طبيعي',
      warm_amber: 'كهرماني',
      espresso_depth: 'بني داكن',
    },
    frameShapeLabel: 'شكل الإطار',
    frameShapes: {
      cat_eye: 'عين القطة',
      oversized: 'كبير فاخر',
      aviator: 'أفييتور',
      rectangular: 'مستطيل',
      round: 'دائري',
      wayfarer: 'ويفيرر',
    },
    frameMaterialLabel: 'خامة الإطار',
    frameMaterials: { black: 'أسود لامع', tortoiseshell: 'صدف السلحفاة', gold_wire: 'معدن ذهبي', silver: 'فضي' },
    lensTintLabel: 'تدرج العدسة',
    lensTints: { gradient_brown: 'بني متدرج', smoke_grey: 'رمادي دخاني', rose: 'وردي ناعم', emerald: 'زمردي' },
    tintDensityLabel: 'داكنية التظليل',
    dragHint: 'اسحبي النظارة مباشرة فوق اللوحة أو استخدمي أشرطة الضبط لتعديل المقاس والميلان.',
  },
  vault: {
    hubTitle: 'خزانة الجمال ومخطط الجلسات الشهري',
    hubSubtitle: 'جميع إطلالاتك المحفوظة، بطاقة هويتك الجمالية، وتنبيهات المواعيد قبل 24 ساعة.',
    signInPrompt: 'سجّلي الدخول لحفظ هويتك الجمالية وإطلالاتك ومزامنة تنبيهات الصالون قبل 24 ساعة عبر أجهزتك.',
    signInBtn: 'تسجيل الدخول / إنشاء حساب',
    tabs: { lookbook: 'مكتبة الإطلالات', beautyId: 'هويتي الجمالية', planner: 'المخطط الشهري' },
    lookbook: {
      builderTitle: 'حفظ إطلالة جديدة',
      lookTitlePlaceholder: 'مثال: إطلالة زفاف مسائية متكاملة',
      occasionLabel: 'المناسبة',
      occasions: { Daily: 'يومي', Work: 'العمل', Wedding: 'زفاف', Evening: 'سهرة' },
      scopeComplete: 'إطلالة كاملة (كل الاستوديوهات)',
      scopeCurrentStudio: 'الاستوديو الحالي فقط',
      saveLookBtn: 'حفظ في المكتبة',
      freeQuotaNote: 'الخطة المجانية: حتى إطلالتين محفوظتين',
      filterAll: 'الكل',
      loadIntoStudios: 'تحميل في الاستوديوهات',
      exportLookCard: 'تصدير بطاقة الإطلالة HD',
      deleteLook: 'حذف',
      emptyTitle: 'مكتبة إطلالاتك جاهزة',
      emptySubtitle: 'اجمعي تنسيق الأظافر والمجوهرات والشعر والشفاه والعيون في بطاقة واحدة لكل مناسبة.',
      includesLabel: 'يتضمن',
    },
    beautyId: {
      title: 'بطاقة هويتي الجمالية',
      subtitle: 'تُحفظ مرة واحدة وتُطبّق تلقائياً في كل الاستوديوهات.',
      undertoneLabel: 'درجة البشرة والاندر تون',
      undertones: {
        cool_fair: 'فاتحة باردة',
        neutral_fair: 'فاتحة متوازنة',
        warm_light: 'قمحية دافئة',
        warm_medium: 'حنطية متوسطة',
        olive_tan: 'زيتونية برونزية',
        deep_espresso: 'سمراء داكنة',
      },
      metalLabel: 'معدن المجوهرات المفضل',
      eyeColorLabel: 'لون العين الطبيعي',
      hairToneLabel: 'لون الشعر الطبيعي',
      hairTextureLabel: 'طبيعة الشعر',
      ringSizeLabel: 'مقاس الخاتم (EU)',
      wristLabel: 'محيط المعصم (سم)',
      pressOnSummaryTitle: 'مقاسات الأظافر العشرة (ملم)',
      openSizerBtn: 'معايرة مقاس Press-On',
      saveProfileBtn: 'حفظ الهوية الجمالية',
      savedNotice: 'تم تحديث وحفظ هويتك الجمالية.',
    },
    planner: {
      urgentBannerTitle: 'تنبيه موعد خلال 24 ساعة',
      urgentBannerBody: 'لديك جلسة عناية أو تجميل مجدولة خلال الساعات الـ 24 القادمة.',
      enableAlertsBtn: 'تفعيل تنبيهات المتصفح',
      alertsEnabledLabel: 'التنبيهات مفعّلة',
      testAlertBtn: 'معاينة إشعار 24 ساعة',
      newSessionTitle: 'جدولة جلسة جديدة',
      sessionTitlePlaceholder: 'مثال: رتوش أظافر ومكياج المناسبة',
      categoryLabel: 'نوع الجلسة',
      categories: { nails: 'رتوش أظافر', makeup: 'جلسة مكياج', hair: 'صبغة / عناية شعر', skincare: 'عناية بالبشرة' },
      dateTimeLabel: 'التاريخ والوقت',
      recurrenceLabel: 'التكرار',
      recurrences: { once: 'مرة واحدة', biweekly: 'كل أسبوعين (Pro)', monthly: 'شهرياً (Pro)' },
      proRecurrenceHint: 'الجدولة المتكررة التلقائية متاحة في باقة Pro.',
      linkedLookLabel: 'ربط إطلالة من المكتبة',
      noLinkedLook: 'بدون إطلالة مرتبطة',
      salonPlaceholder: 'اسم الصالون أو الخبيرة (اختياري)',
      addSessionBtn: 'إضافة للمخطط',
      freeSessionQuotaNote: 'الخطة المجانية: حتى جلستين نشطتين',
      calendarHeading: 'التقويم الشهري',
      timelineHeading: 'جدول الجلسات القادمة',
      downloadIcsBtn: 'إضافة للتقويم (.ics)',
      copyReminderBtn: 'نسخ رسالة التذكير',
      copiedMsg: 'تم نسخ الرسالة',
      emptySessions: 'لا توجد جلسات مجدولة بعد. أضيفي موعد الصالون أو الصبغة لتصلك التذكيرات قبل 24 ساعة.',
      within24hTag: 'خلال 24 ساعة',
    },
  },
};

export const BEAUTY_TRANSLATIONS: Record<LanguageCode, BeautyCopy> = {
  en: EN_BEAUTY,
  fr: FR_BEAUTY,
  ar: AR_BEAUTY,
  es: {
    ...EN_BEAUTY,
    navVault: 'Mi Cofre',
    privacyBadge: 'Privacidad Total · Sin Rostro Completo',
    privacySubnote: 'Sube solo zonas recortadas (mano, cabello trasero, labios, ojo, cuello, oreja) o usa los modelos del estudio.',
    uploadCroppedBtn: 'Subir Foto Recortada',
    useStudioModelBtn: 'Modelo Estudio',
    studioDomains: { nails: 'Uñas', jewelry: 'Joyería', hair: 'Cabello', lips: 'Labios', eyes: 'Ojos y Gafas', perfume: 'Quiz Perfume', books: 'Salón Libros' },
    vault: {
      ...EN_BEAUTY.vault,
      hubTitle: 'Mi Cofre de Belleza y Agenda Mensual',
      tabs: { lookbook: 'Mi Lookbook', beautyId: 'Mi Beauty ID', planner: 'Agenda Mensual' },
    },
  },
  de: {
    ...EN_BEAUTY,
    navVault: 'Beauty-Tresor',
    privacyBadge: 'Datenschutz · Kein Vollgesicht nötig',
    privacySubnote: 'Nur zugeschnittene Teilfotos (Hand, Hinterkopf, Lippen, Auge, Hals, Ohr) oder Studio-Modelle nutzen.',
    uploadCroppedBtn: 'Ausschnitt hochladen',
    useStudioModelBtn: 'Studio-Modell',
    studioDomains: { nails: 'Nägel', jewelry: 'Schmuck', hair: 'Haarfarbe', lips: 'Lippen', eyes: 'Augen & Brillen', perfume: 'Parfum-Quiz', books: 'Buch-Salon' },
    vault: {
      ...EN_BEAUTY.vault,
      hubTitle: 'Mein Beauty-Tresor & Monatsplaner',
      tabs: { lookbook: 'Mein Lookbook', beautyId: 'Meine Beauty ID', planner: 'Monatsplaner' },
    },
  },
  it: {
    ...EN_BEAUTY,
    navVault: 'Beauty Vault',
    privacyBadge: 'Privacy · Nessun Volto Completo',
    privacySubnote: 'Carica solo foto ritagliate (mano, retro capelli, labbra, occhio, collo, orecchio) o usa i modelli studio.',
    uploadCroppedBtn: 'Carica Zona Ritagliata',
    useStudioModelBtn: 'Modello Studio',
    studioDomains: { nails: 'Unghie', jewelry: 'Gioielli', hair: 'Capelli', lips: 'Labbra', eyes: 'Occhi & Occhiali', perfume: 'Quiz Profumo', books: 'Salotto Libri' },
    vault: {
      ...EN_BEAUTY.vault,
      hubTitle: 'Il Mio Beauty Vault & Agenda Mensile',
      tabs: { lookbook: 'Il Mio Lookbook', beautyId: 'La Mia Beauty ID', planner: 'Agenda Mensile' },
    },
  },
};
