import { BeautyTryOnDomainId, LanguageCode, StudioDomainId, StudioToolId } from '../types/studio';

export interface StudioSpotlightItem {
  id: BeautyTryOnDomainId;
  num: string;
  privacyZone: string;
  title: string;
  desc: string;
  highlights: [string, string, string];
  actionLabel: string;
}

export interface VaultPillarItem {
  num: string;
  tab: 'lookbook' | 'beautyId' | 'planner';
  title: string;
  detail: string;
  actionLabel: string;
}

export interface LandingCopy {
  navHome: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroQuickTryLabel: string;
  heroCardCaption: string;
  heroHarmonyTag: string;
  kpis: Array<{ value: string; label: string; detail: string }>;
  studiosHeading: string;
  studiosLead: string;
  studioSpotlights: Record<BeautyTryOnDomainId, StudioSpotlightItem>;
  capabilitiesHeading: string;
  capabilitiesLead: string;
  capabilities: Array<{
    num: string;
    title: string;
    desc: string;
    actionLabel: string;
    domain?: StudioDomainId;
    toolId?: StudioToolId;
  }>;
  photoHowToTitle: string;
  photoHowToSteps: Array<{ num: string; title: string; detail: string }>;
  ritualBand: {
    eyebrow: string;
    heading: string;
    lead: string;
    perfumeTitle: string;
    perfumeDesc: string;
    perfumeHighlights: [string, string];
    perfumeCta: string;
    booksTitle: string;
    booksDesc: string;
    booksHighlights: [string, string];
    booksCta: string;
  };
  vaultEyebrow: string;
  vaultHeading: string;
  vaultLead: string;
  vaultPillars: VaultPillarItem[];
  workflowHeading: string;
  steps: Array<{ num: string; title: string; body: string }>;
  testimonials: Array<{ quote: string; author: string; role: string }>;
  ctaBandEyebrow: string;
  ctaBandTitle: string;
  ctaBandSubtitle: string;
  ctaFreeTitle: string;
  ctaFreeItems: string[];
  ctaProTitle: string;
  ctaProItems: string[];
  ctaEnterStudioBtn: string;
  ctaUpgradeBtn: string;
  footerTagline: string;
  footerCopyright: string;
}

export const LANDING_TRANSLATIONS: Record<LanguageCode, LandingCopy> = {
  en: {
    navHome: 'Overview',
    heroKicker: 'Paris · Milan · Berlin · Madrid · London',
    heroTitle: 'Five luxury beauty studios. Zero full-face photos required.',
    heroSubtitle:
      'Coordinate your nails, 18K jewelry, hair color, lipstick finish, contact lenses, and sunglasses on cropped close-up zones or studio models—then plan every salon appointment with 24-hour smart alerts.',
    heroPrimaryCta: 'Open Studio Suite',
    heroSecondaryCta: 'Explore Beauty Vault',
    heroQuickTryLabel: 'Jump straight into the canvas with a signature shade:',
    heroCardCaption: 'Malaga Wine · 18K Gold · Rosewood Satin · Tortoiseshell',
    heroHarmonyTag: '5-in-1 Beauty Harmony',
    kpis: [
      { value: '5', label: 'Interactive Studios', detail: 'Nails · Jewelry · Hair · Lips · Eyes' },
      { value: '0', label: 'Full-Face Uploads', detail: 'Cropped zone & landmark privacy' },
      { value: '0.1 mm', label: 'Press-On & Ring Scale', detail: 'Credit-card width calibration' },
      { value: '24h', label: 'Smart Salon Alerts', detail: 'Monthly planner + .ics calendar' },
    ],
    studiosHeading: 'Five coordinated ateliers inside one serene workspace.',
    studiosLead:
      'Switch effortlessly between studios, share your bare-hand photo across nails and jewelry, and match lip tones to your manicure in one click.',
    studioSpotlights: {
      nails: {
        id: 'nails',
        num: '01.',
        privacyZone: 'Bare Hand & Foot Zone',
        title: 'Precision Nail & Mani-Pedi Studio',
        desc: 'Test authentic OPI, DND, Gelish, and CND shades on your bare hand or studio skin tones, layer mirror chrome or micro-French tips, and size all 10 press-on nails to 0.1 mm.',
        highlights: [
          'Live split Mani-Pedi canvas with one-tap shade sync',
          'Individual finger shaping, length, ombré & deep-V French',
          'Exportable HD PNG Salon Tech Card with hex & brand formulas',
        ],
        actionLabel: 'Open Nail Studio',
      },
      jewelry: {
        id: 'jewelry',
        num: '02.',
        privacyZone: 'Hand, Neck & Ear Zones',
        title: '18K Jewelry & Ear Stack Try-On',
        desc: 'Reuse your Nail Studio hand photo to preview rings and wrist bracelets alongside your manicure, or frame a cropped neck or ear zone for layered chains and multi-piercing stacks.',
        highlights: [
          '1-click switcher: 18K Yellow Gold, White Gold & Rose Gold',
          'Necklace lengths calibrated at 35 cm, 45 cm & 55 cm',
          'Interactive scale, rotation, X/Y placement & size vault',
        ],
        actionLabel: 'Open Jewelry Studio',
      },
      hair: {
        id: 'hair',
        num: '03.',
        privacyZone: 'Back & Side Hair Only',
        title: 'Hair Color, Balayage & Root Planner',
        desc: 'Upload a back or side hair photo (never your face) or pick your curl texture to preview full color, balayage, ombré, and root touch-ups with a real-time before/after slider.',
        highlights: [
          'Ash Blonde, Caramel, Copper, Burgundy, Chocolate & Blue-Black',
          'Warm-to-Cool undertone temperature & gloss shine controls',
          'Generates a Stylist Technical Card + root touch-up reminder',
        ],
        actionLabel: 'Open Hair Studio',
      },
      lips: {
        id: 'lips',
        num: '04.',
        privacyZone: 'Cropped Lip Zone Only',
        title: 'Couture Lips & Nail Shade Sync',
        desc: 'Frame just your lips or use calibrated undertone templates to compare velvety Matte, Satin, High Gloss, and sculpted Lip Liner pairings—or harmonize automatically with your nails.',
        highlights: [
          'Instant "Match with Nail Shade" harmony button',
          'Adjustable lip liner depth, contour tint & custom hex',
          'Classic, Full & Cupid’s Bow lip presets across undertones',
        ],
        actionLabel: 'Open Lips Studio',
      },
      eyes: {
        id: 'eyes',
        num: '05.',
        privacyZone: 'Single Eye or Brow Bridge',
        title: 'Iris Contact Lenses & Sunglasses',
        desc: 'Switch between subtle Honey Hazel, Misty Grey, Olive, or Natural Blue lenses on a close-up eye frame, or fit 6 iconic sunglasses silhouettes on your brow bridge with tilt and zoom.',
        highlights: [
          '6 frames: Cat-Eye, Oversized, Aviator, Rectangular, Round, Wayfarer',
          'Tortoiseshell, Black Acetate, Gold & Silver wire finishes',
          'Dual landmark guide for exact iris or nose-bridge alignment',
        ],
        actionLabel: 'Open Eyes & Shades',
      },
    },
    capabilitiesHeading: 'Privacy-first framing, built for real-life appointments.',
    capabilitiesLead:
      'Every cropped photo aligns against a studio landmark guide so you can zoom, shrink, and rotate your close-up cleanly without ever sharing a full-face portrait.',
    capabilities: [
      {
        num: '01.',
        title: 'Cropped Zone Upload with Landmark Guides',
        desc: 'Photograph only the zone you want to style—hand, back of hair, lips, eye, neck, or ear—then resize and tilt inside our dashed alignment frame for accurate, private previews.',
        actionLabel: 'Open Cropped Photo Guide',
        toolId: 'basic_studio',
      },
      {
        num: '02.',
        title: 'Seamless Hand-to-Jewelry Synchronization',
        desc: 'Your Nail Studio hand photo carries straight into the Jewelry Studio so you can style almond nails, 18K gold rings, and wrist bracelets together in one unified canvas.',
        actionLabel: 'Try Jewelry Try-On',
        domain: 'jewelry',
      },
      {
        num: '03.',
        title: 'Before / After Balayage & Hairstylist Cards',
        desc: 'Slide smoothly between your natural hair and luminous caramel, copper, or espresso shades, fine-tune warmth and shine, and export clear formula notes for your colorist.',
        actionLabel: 'Open Hair Studio',
        domain: 'hair',
      },
      {
        num: '04.',
        title: 'Lips, Lenses, Sunglasses & Salon Tech Cards',
        desc: 'Coordinate lipstick finishes with your manicure, test iris lenses and luxury eyewear on cropped eye zones, and export HD PNG cards for any beauty appointment.',
        actionLabel: 'Open Lips & Eyes',
        domain: 'eyes',
      },
    ],
    photoHowToTitle: 'Private framing in 3 steps',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Capture a single close-up zone',
        detail: 'Snap only your bare hand, back hair, cropped lips, ear, neck, or eye bridge in natural daylight—no full face ever needed.',
      },
      {
        num: '02',
        title: 'Resize & match the studio guide',
        detail: 'Pinch, shrink, enlarge (0.25x–2.6x), and tilt inside the modal so your photo locks precisely onto the dashed landmark template.',
      },
      {
        num: '03',
        title: 'Preview & save encrypted',
        detail: 'Switch freely across shades, metals, finishes, and frames, then store looks privately in your cloud Beauty Vault.',
      },
    ],
    ritualBand: {
      eyebrow: 'Sensory & Literary Rituals',
      heading: 'Discover your signature scent and next beloved book.',
      lead: 'Two curated lifestyle salons built for beauty lovers—matching fragrances and novels directly with your manicure and evening ritual.',
      perfumeTitle: 'Parfum Choice Assistant Quiz',
      perfumeDesc: 'Answer 5 tactile mood, season, sillage, and note prompts to reveal your olfactory pyramid—then apply its coordinated nail, lip, and 18K metal pairing in one tap.',
      perfumeHighlights: ['5-Step Olfactory Pyramid & Aura Match', '1-Tap Scent Pairing to Nails & Lips'],
      perfumeCta: 'Take Scent Quiz',
      booksTitle: 'Literary Salon & Book Suggester',
      booksDesc: 'Filter 12 acclaimed books women adore by emotional mood or reading rhythm, each paired with a bespoke manicure tone, fragrance family, and cozy beverage.',
      booksHighlights: ['Curated Reading Shelf & Surprise Pick', '1-Click Schedule Cozy Reading Hour'],
      booksCta: 'Explore Book Salon',
    },
    vaultEyebrow: 'My Beauty Vault & Routine Hub',
    vaultHeading: 'One personal sanctuary for every look, measurement, and salon date.',
    vaultLead:
      'Save complete multi-studio looks by occasion, store your exact Press-On and jewelry sizes, and receive 24-hour alerts ahead of every beauty session.',
    vaultPillars: [
      {
        num: '01.',
        tab: 'lookbook',
        title: 'Multi-Studio Lookbook',
        detail: 'Combine Nails + Jewelry + Hair + Lips + Lenses/Sunglasses into complete cards organized for Daily, Work, Wedding, or Evening.',
        actionLabel: 'Open Lookbook',
      },
      {
        num: '02.',
        tab: 'beautyId',
        title: 'Personal Beauty ID',
        detail: 'Save your 10 Press-On nail millimeter sizes, skin undertone, ring & wrist measurements, preferred metal, and natural hair/eye baseline.',
        actionLabel: 'View Beauty ID',
      },
      {
        num: '03.',
        tab: 'planner',
        title: 'Monthly Planner & 24h Smart Alerts',
        detail: 'Schedule recurring refills, color touch-ups, or makeup sessions linked to a Lookbook card—with urgent 24h alerts, .ics calendar export & browser push notifications.',
        actionLabel: 'Open Monthly Planner',
      },
    ],
    workflowHeading: 'Three calm steps from inspiration to appointment',
    steps: [
      {
        num: '01.',
        title: 'Frame a zone or select a studio model',
        body: 'Keep full privacy with cropped close-ups aligned to studio landmarks, or pick calibrated undertones and textures.',
      },
      {
        num: '02.',
        title: 'Harmonize all five beauty layers',
        body: 'Pair nail polish with 18K metals, hair tones, satin lips matched to your manicure, and sunglasses.',
      },
      {
        num: '03.',
        title: 'Schedule & export your technical card',
        body: 'Save to your Beauty Vault, add the appointment to your calendar with 24h alerts, and bring the HD PNG card to your stylist.',
      },
    ],
    testimonials: [
      {
        quote:
          'Clients used to show filtered photos for nails and hair. Now they bring a NailCraft Tech Card and matching Lookbook—we confirm exact shades, French widths, and hair tone warmth in two minutes.',
        author: 'Camille Laurent',
        role: 'Creative Director · Atelier Marais, Paris',
      },
      {
        quote:
          'Matching my rosewood nails with 18K gold rings and my wedding lip shade in one studio—plus getting the 24-hour refill alert—completely changed how I prepare for events.',
        author: 'Hannah Becker',
        role: 'Bridal Client · Munich',
      },
    ],
    ctaBandEyebrow: 'Transparent Studio Membership',
    ctaBandTitle: 'All five interactive beauty studios for less than a third of one salon visit.',
    ctaBandSubtitle:
      'Test every studio freely, save up to 2 looks and 2 sessions for free, and upgrade to Pro anytime for unlimited cloud lookbooks, recurring planners, and HD Tech Card exports.',
    ctaFreeTitle: 'Free Atelier Access',
    ctaFreeItems: [
      'Full interactive testing across all 5 studios (Nails, Jewelry, Hair, Lips, Eyes)',
      'Cropped-zone upload with landmark alignment & studio models',
      'Save up to 2 Portfolio Looks & schedule 2 active sessions',
    ],
    ctaProTitle: 'Pro Studio Membership',
    ctaProItems: [
      'Unlimited Multi-Studio Lookbook & occasion cloud collections',
      'HD PNG Salon & Hairstylist Technical Card exports',
      'Unlimited Monthly Planner, recurring schedules & complete Beauty ID vault',
    ],
    ctaEnterStudioBtn: 'Start Designing Free',
    ctaUpgradeBtn: 'Activate Pro',
    footerTagline: 'Privacy-first luxury beauty harmony & routine planning suite.',
    footerCopyright: '© 2026 NailCraft Studio. All rights reserved.',
  },
  fr: {
    navHome: 'Accueil',
    heroKicker: 'Paris · Milan · Berlin · Madrid · Londres',
    heroTitle: 'Cinq studios beauté de luxe. Zéro photo de visage requise.',
    heroSubtitle:
      'Accordez ongles, bijoux 18K, coloration, rouge à lèvres, lentilles et solaires sur des zones recadrées confidentielles ou des modèles calibrés, puis planifiez vos rendez-vous avec alertes 24h.',
    heroPrimaryCta: 'Ouvrir les 5 Studios',
    heroSecondaryCta: 'Découvrir Beauty Vault',
    heroQuickTryLabel: 'Essayer une teinte signature directement sur la toile :',
    heroCardCaption: 'Bordeaux · Or 18K · Bois de Rose · Écaille',
    heroHarmonyTag: 'Harmonie Beauté 5-en-1',
    kpis: [
      { value: '5', label: 'Studios Interactifs', detail: 'Ongles · Bijoux · Cheveux · Lèvres · Yeux' },
      { value: '0', label: 'Photo de Visage', detail: 'Zones recadrées avec repères' },
      { value: '0.1 mm', label: 'Précision Mesures', detail: 'Press-On & taille de bagues' },
      { value: '24h', label: 'Rappels Intelligents', detail: 'Planning mensuel & export .ics' },
    ],
    studiosHeading: 'Cinq ateliers coordonnés dans un espace serein.',
    studiosLead:
      'Passez d’un studio à l’autre, réutilisez votre photo de main entre ongles et bijoux, et accordez vos lèvres à votre vernis en un clic.',
    studioSpotlights: {
      nails: {
        id: 'nails',
        num: '01.',
        privacyZone: 'Zone Main & Pieds Nus',
        title: 'Studio Ongles & Harmonie Mani-Pédi',
        desc: 'Testez de vraies teintes OPI, DND, Gelish et CND sur votre propre main ou nos carnations, ajoutez chrome miroir ou micro-French et mesurez vos 10 ongles au dixième de millimètre.',
        highlights: [
          'Écran partagé Mani-Pédi avec synchronisation instantanée',
          'Réglage doigt par doigt : forme, longueur, ombré & French en V',
          'Export PNG HD de la Fiche Technique Salon complète',
        ],
        actionLabel: 'Ouvrir Studio Ongles',
      },
      jewelry: {
        id: 'jewelry',
        num: '02.',
        privacyZone: 'Zones Main, Cou & Oreille',
        title: 'Essayage Bijoux 18K & Ear Stack',
        desc: 'Réutilisez la photo de votre main pour tester bagues et bracelets avec votre manucure, ou recadrez cou et oreille pour superposer colliers (35–55 cm) et boucles.',
        highlights: [
          'Bascule en 1 clic : Or Jaune 18K, Or Blanc & Or Rose',
          'Longueurs de colliers calibrées : Ras-de-cou 35 cm, 45 cm, 55 cm',
          'Contrôles précis : échelle, rotation, position X/Y & tailles',
        ],
        actionLabel: 'Ouvrir Studio Bijoux',
      },
      hair: {
        id: 'hair',
        num: '03.',
        privacyZone: 'Arrière & Profil Cheveux Uniquement',
        title: 'Coloration, Balayage & Retouche Racines',
        desc: 'Importez une photo de dos ou de profil (sans visage) ou choisissez votre texture pour tester couleur unie, balayage, ombré et racines avec curseur Avant / Après.',
        highlights: [
          'Blond cendré, Caramel, Cuivré, Bordeaux, Chocolat & Noir bleuté',
          'Curseurs de température chaud/froid et intensité brillance',
          'Génère une Fiche Coloriste + rappel de retouche racines',
        ],
        actionLabel: 'Ouvrir Studio Cheveux',
      },
      lips: {
        id: 'lips',
        num: '04.',
        privacyZone: 'Zone Lèvres Recadrée',
        title: 'Lèvres Couture & Accord Manucure',
        desc: 'Cadrez uniquement vos lèvres ou utilisez nos modèles calibrés pour comparer fini Mat velours, Satin, Gloss et Crayon contour—ou harmonisez avec votre vernis.',
        highlights: [
          'Bouton « Accorder à la teinte d’ongles » en un clic',
          'Réglage de l’intensité du crayon contour et code hex libre',
          'Formes Classique, Pulpeuse et Arc de Cupidon selon carnation',
        ],
        actionLabel: 'Ouvrir Studio Lèvres',
      },
      eyes: {
        id: 'eyes',
        num: '05.',
        privacyZone: 'Œil Seul ou Pont Sourcilier',
        title: 'Lentilles Naturelles & Solaires de Luxe',
        desc: 'Testez des lentilles Noisette Miel, Gris Brume, Olive ou Bleu Naturel sur un gros plan d’œil, ou essayez 6 montures solaires ajustables sur votre pont nasal.',
        highlights: [
          '6 montures : Œil-de-chat, Oversize, Aviateur, Rectangle, Rond, Wayfarer',
          'Finitions Écaille, Acétate Noir, Fil d’Or et Argent',
          'Double guide repère pour alignement exact iris ou lunettes',
        ],
        actionLabel: 'Ouvrir Yeux & Solaires',
      },
    },
    capabilitiesHeading: 'Recadrage confidentiel guidé par repères de précision.',
    capabilitiesLead:
      'Chaque photo recadrée s’aligne sur un guide visuel dédié : zoomez, réduisez et inclinez votre cliché sans jamais montrer votre visage complet.',
    capabilities: [
      {
        num: '01.',
        title: 'Import Recadré avec Guides d’Alignement',
        desc: 'Photographiez uniquement la zone souhaitée (main, cheveux de dos, lèvres, œil, cou ou oreille), puis ajustez échelle et angle sur le gabarit pointillé.',
        actionLabel: 'Ouvrir le Guide Photo',
        toolId: 'basic_studio',
      },
      {
        num: '02.',
        title: 'Passage Fluide de la Manucure aux Bijoux',
        desc: 'Votre photo de main est automatiquement partagée avec le Studio Bijoux pour harmoniser ongles amande, bagues et bracelets sur une même image.',
        actionLabel: 'Essayer les Bijoux',
        domain: 'jewelry',
      },
      {
        num: '03.',
        title: 'Comparateur Avant / Après & Fiche Coloriste',
        desc: 'Faites glisser le curseur entre votre base et des nuances caramel, cuivré ou chocolat, ajustez reflets et brillance, et gardez la formule pour votre coiffeur.',
        actionLabel: 'Ouvrir Studio Cheveux',
        domain: 'hair',
      },
      {
        num: '04.',
        title: 'Lèvres, Lentilles, Solaires & Fiches Salon HD',
        desc: 'Associez rouge à lèvres et vernis, testez lentilles et lunettes sur zone ciblée, puis exportez vos fiches techniques HD pour chaque rendez-vous.',
        actionLabel: 'Explorer Lèvres & Yeux',
        domain: 'eyes',
      },
    ],
    photoHowToTitle: 'Cadrage privé en 3 étapes',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Capturez une zone ciblée',
        detail: 'Photographiez uniquement votre main nue, dos de chevelure, lèvres, œil, cou ou oreille à la lumière du jour—jamais le visage entier.',
      },
      {
        num: '02',
        title: 'Ajustez sur le repère pointillé',
        detail: 'Zoomez, réduisez (0.25x–2.6x) et pivotez la photo dans la fenêtre d’import pour la superposer exactement au guide du studio.',
      },
      {
        num: '03',
        title: 'Essayez & sauvegardez au privé',
        detail: 'Testez instantanément teintes, métaux, finitions et montures, et conservez vos créations dans votre coffre Beauty Vault.',
      },
    ],
    ritualBand: {
      eyebrow: 'Rituels Sensoriels & Littéraires',
      heading: 'Révélez votre parfum signature et votre prochain coup de cœur littéraire.',
      lead: 'Deux salons d’art de vivre conçus pour les femmes—reliant sillages et lectures à votre manucure et votre planning.',
      perfumeTitle: 'Assistant Choix de Parfum par Quiz',
      perfumeDesc: 'Répondez à 5 indices d’atmosphère, saison et sillage pour dévoiler votre pyramide olfactive—et appliquer vernis, lèvres et or assortis en un clic.',
      perfumeHighlights: ['Quiz Olfactif en 5 Étapes & Pyramide', 'Accord Beauté Instantané Ongles & Lèvres'],
      perfumeCta: 'Faire le Quiz Parfum',
      booksTitle: 'Salon Littéraire & Suggestions Livres',
      booksDesc: 'Filtrez des romans adorés par humeur ou temps libre, chacun accompagné d’un accord vernis, parfum et boisson cocooning.',
      booksHighlights: ['Ma Pile à Lire & Suggestion Surprise', 'Planifier un Moment Lecture en 1 Clic'],
      booksCta: 'Découvrir les Livres',
    },
    vaultEyebrow: 'Mon Beauty Vault & Planning',
    vaultHeading: 'Un espace privé pour vos looks complets, mesures et rendez-vous.',
    vaultLead:
      'Enregistrez des looks multi-studios par occasion, gardez vos tailles exactes et recevez une alerte 24h avant chaque séance.',
    vaultPillars: [
      {
        num: '01.',
        tab: 'lookbook',
        title: 'Lookbook Multi-Studios',
        detail: 'Réunissez Ongles + Bijoux + Cheveux + Lèvres + Yeux dans une fiche complète classée par occasion (Quotidien, Travail, Mariage, Soirée).',
        actionLabel: 'Ouvrir le Lookbook',
      },
      {
        num: '02.',
        tab: 'beautyId',
        title: 'Ma Beauty ID Personnelle',
        detail: 'Conservez vos 10 mesures Press-On en mm, sous-ton de peau, tailles bague et poignet, métal favori et base cheveux/yeux.',
        actionLabel: 'Voir ma Beauty ID',
      },
      {
        num: '03.',
        tab: 'planner',
        title: 'Planning Mensuel & Alertes 24h',
        detail: 'Programmez remplissages, colorations ou mises en beauté liés à un look avec alerte urgente à J-1, export .ics et notifications navigateur.',
        actionLabel: 'Ouvrir le Planning',
      },
    ],
    workflowHeading: 'Trois étapes calmes avant chaque rendez-vous beauté',
    steps: [
      {
        num: '01.',
        title: 'Cadrez une zone ou un modèle studio',
        body: 'Préservez votre vie privée grâce aux photos recadrées guidées par repères ou choisissez un modèle calibré.',
      },
      {
        num: '02.',
        title: 'Harmonisez les cinq univers',
        body: 'Accordez vernis, métaux précieux 18K, nuances capillaires, lèvres satinées et montures solaires.',
      },
      {
        num: '03.',
        title: 'Planifiez & exportez votre fiche',
        body: 'Sauvegardez dans Beauty Vault, ajoutez l’alerte 24h au calendrier et montrez la fiche PNG HD à votre experte.',
      },
    ],
    testimonials: [
      {
        quote:
          'Avec la fiche NailCraft et le Lookbook associé, nous validons en deux minutes la teinte d’ongles, la chaleur du balayage et la forme souhaitée sans mauvaise surprise.',
        author: 'Camille Laurent',
        role: 'Directrice Artistique · Atelier Marais, Paris',
      },
      {
        quote:
          'Accorder mon vernis bois de rose avec mes bagues en or 18K et mon rouge à lèvres avant mon mariage—avec le rappel 24h pour la retouche—m’a fait gagner un temps précieux.',
        author: 'Chloé Bernard',
        role: 'Cliente Mariage · Lyon',
      },
    ],
    ctaBandEyebrow: 'Abonnement Transparent',
    ctaBandTitle: 'Les cinq studios beauté pour moins d’un tiers d’une séance en institut.',
    ctaBandSubtitle:
      'Testez chaque studio gratuitement, conservez jusqu’à 2 looks et 2 rendez-vous, puis passez à Pro pour un Lookbook illimité et l’export HD.',
    ctaFreeTitle: 'Accès Gratuit',
    ctaFreeItems: [
      'Essai interactif complet dans les 5 studios (Ongles, Bijoux, Cheveux, Lèvres, Yeux)',
      'Import photo recadrée avec repères d’alignement & modèles calibrés',
      'Jusqu’à 2 looks sauvegardés et 2 séances actives planifiées',
    ],
    ctaProTitle: 'Studio Pro Illimité',
    ctaProItems: [
      'Lookbook multi-studios illimité & collections par occasion',
      'Export PNG HD des Fiches Techniques Salon & Coloriste',
      'Planning mensuel illimité, récurrence auto & Beauty ID complète',
    ],
    ctaEnterStudioBtn: 'Commencer Gratuitement',
    ctaUpgradeBtn: 'Passer à Pro',
    footerTagline: 'Suite beauté confidentielle d’harmonie et de planification.',
    footerCopyright: '© 2026 NailCraft Studio. Tous droits réservés.',
  },
  de: {
    navHome: 'Übersicht',
    heroKicker: 'Berlin · München · Paris · Mailand · Madrid',
    heroTitle: 'Fünf Luxus-Beauty-Studios. Ganz ohne Vollgesichtsfoto.',
    heroSubtitle:
      'Stimmen Sie Nägel, 18K-Schmuck, Haarfarbe, Lippenstift-Finish, Kontaktlinsen und Sonnenbrillen auf zugeschnittenen Teilbereichen oder Studiomodellen ab—inklusive Monatsplaner mit 24h-Erinnerung.',
    heroPrimaryCta: 'Studio-Suite öffnen',
    heroSecondaryCta: 'Beauty Vault ansehen',
    heroQuickTryLabel: 'Direkt mit einer Signature-Nuance im Studio starten:',
    heroCardCaption: 'Malaga Wine · 18K Gold · Rosewood Satin · Havanna',
    heroHarmonyTag: '5-in-1 Beauty Harmonie',
    kpis: [
      { value: '5', label: 'Interaktive Studios', detail: 'Nägel · Schmuck · Haar · Lippen · Augen' },
      { value: '0', label: 'Vollgesichtsfotos', detail: 'Zugeschnittene Zonen mit Führung' },
      { value: '0.1 mm', label: 'Maßstab-Präzision', detail: 'Press-On & Ringgrößen' },
      { value: '24h', label: 'Smarte Erinnerungen', detail: 'Monatsplaner & .ics Kalender' },
    ],
    studiosHeading: 'Fünf koordinierte Ateliers in einer ruhigen Oberfläche.',
    studiosLead:
      'Wechseln Sie nahtlos zwischen den Studios, übernehmen Sie Ihr Handfoto direkt für Ringe und stimmen Sie Lippenstift per Klick auf Ihre Maniküre ab.',
    studioSpotlights: {
      nails: {
        id: 'nails',
        num: '01.',
        privacyZone: 'Hand- & Fußbereich',
        title: 'Präzisions-Nagel & Mani-Pedi Studio',
        desc: 'Testen Sie echte OPI-, DND-, Gelish- und CND-Nuancen auf Ihrer unlackierten Hand, kombinieren Sie Mirror-Chrome oder Micro-French und messen Sie alle 10 Press-Ons auf 0,1 mm genau.',
        highlights: [
          'Geteilte Mani-Pedi-Ansicht mit 1-Klick-Farbabgleich',
          'Individuelle Form, Länge, Ombré & Deep-V-French je Finger',
          'Hochauflösende PNG Salon-Spezifikationskarte für Ihr Studio',
        ],
        actionLabel: 'Nagel-Studio öffnen',
      },
      jewelry: {
        id: 'jewelry',
        num: '02.',
        privacyZone: 'Hand, Hals & Ohr',
        title: '18K Schmuck & Ear-Stack Anprobe',
        desc: 'Nutzen Sie Ihr Handfoto nahtlos für Ringe und Armbänder passend zur Maniküre—oder laden Sie Hals- und Ohr-Ausschnitte für Kettenlängen und Ear-Stacks.',
        highlights: [
          'Sofortwechsel zwischen 18K Gelbgold, Weißgold & Roségold',
          'Kalibrierte Kettenlängen: 35 cm, 45 cm und 55 cm',
          'Skalierung, Drehung, Positionierung & Größenspeicher',
        ],
        actionLabel: 'Schmuck-Studio öffnen',
      },
      hair: {
        id: 'hair',
        num: '03.',
        privacyZone: 'Nur Rück- & Seitenansicht',
        title: 'Haarfarbe, Balayage & Ansatz-Planer',
        desc: 'Laden Sie ein Rück- oder Seitenfoto Ihres Haares (ohne Gesicht) hoch und testen Sie Vollton, Balayage, Ombré und Ansatzpflege mit Vorher/Nachher-Regler.',
        highlights: [
          'Aschblond, Karamell, Kupfer, Burgund, Schokolade & Blauschwarz',
          'Stufenlose Warm/Kalt-Balance und Glanz-Intensität',
          'Erstellt eine Stylisten-Formelkarte inkl. Ansatz-Erinnerung',
        ],
        actionLabel: 'Haar-Studio öffnen',
      },
      lips: {
        id: 'lips',
        num: '04.',
        privacyZone: 'Zugeschnittener Lippenbereich',
        title: 'Couture-Lippen & Nagellack-Match',
        desc: 'Rahmen Sie nur die Lippen ein oder wählen Sie kalibrierte Hauttöne, um Matte, Satin, Gloss und Lipliner zu vergleichen—oder exakt an Ihren Nagellack anzupassen.',
        highlights: [
          'Direktes „Mit Nagelfarbe abstimmen“ auf Knopfdruck',
          'Feinabgleich von Konturstift-Tiefe & freiem Hex-Farbton',
          'Lippenformen Klassisch, Voll & Amorbogen je Hautton',
        ],
        actionLabel: 'Lippen-Studio öffnen',
      },
      eyes: {
        id: 'eyes',
        num: '05.',
        privacyZone: 'Einzelauge oder Brauensteg',
        title: 'Kontaktlinsen & Sonnenbrillen-Studio',
        desc: 'Testen Sie natürliche Farblinsen auf einer Nahaufnahme des Auges oder probieren Sie 6 Brillenformen auf Ihrem Brauensteg mit Zoom und Neigung.',
        highlights: [
          '6 Formen: Cat-Eye, Oversized, Aviator, Rechteckig, Rund, Wayfarer',
          'Rahmen in Havanna, Schwarz-Acetat, Gold- und Silberdraht',
          'Umschaltbare Führungslinien für Iris oder Nasensteg',
        ],
        actionLabel: 'Augen & Brillen öffnen',
      },
    },
    capabilitiesHeading: 'Datenschutzfreundlicher Zuschnitt mit exakten Führungslinien.',
    capabilitiesLead:
      'Jeder Bildausschnitt lässt sich dank gestrichelter Studio-Hilfslinien exakt vergrößern, verkleinern und neigen—ohne jemals ein komplettes Porträt hochzuladen.',
    capabilities: [
      {
        num: '01.',
        title: 'Ausschnitt-Upload mit Studio-Hilfslinien',
        desc: 'Fotografieren Sie nur Hand, Hinterkopf-Haar, Lippen, Auge, Hals oder Ohr und passen Sie Größe und Neigung präzise in den gestrichelten Rahmen ein.',
        actionLabel: 'Foto-Guide öffnen',
        toolId: 'basic_studio',
      },
      {
        num: '02.',
        title: 'Nahtlose Hand-zu-Schmuck Synchronisation',
        desc: 'Ihr Nagelstudio-Handfoto steht sofort im Schmuckstudio bereit, damit Sie Mandelnägel, 18K-Ringe und Armbänder gemeinsam beurteilen können.',
        actionLabel: 'Schmuck anprobieren',
        domain: 'jewelry',
      },
      {
        num: '03.',
        title: 'Vorher/Nachher Balayage & Stylisten-Karte',
        desc: 'Vergleichen Sie Naturton und Karamell-, Kupfer- oder Espressonuancen stufenlos per Slider und nehmen Sie klare Mischhinweise mit in den Salon.',
        actionLabel: 'Haar-Studio öffnen',
        domain: 'hair',
      },
      {
        num: '04.',
        title: 'Lippen, Linsen, Brillen & Salon-Export',
        desc: 'Stimmen Sie Lippen-Finishes auf Ihre Maniküre ab, prüfen Sie Brillen auf Ausschnitten und exportieren Sie gestochen scharfe PNG-Karten.',
        actionLabel: 'Lippen & Augen öffnen',
        domain: 'eyes',
      },
    ],
    photoHowToTitle: 'Privater Zuschnitt in 3 Schritten',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Nur einen Teilbereich fotografieren',
        detail: 'Erfassen Sie bei Tageslicht lediglich Hand, Haar-Rückseite, Lippen, Auge, Hals oder Ohr—niemals Ihr ganzes Gesicht.',
      },
      {
        num: '02',
        title: 'Auf die Hilfslinie skalieren',
        detail: 'Verkleinern oder vergrößern (0.25x–2.6x) und neigen Sie das Foto im Modal, bis es exakt auf die gestrichelte Vorlage passt.',
      },
      {
        num: '03',
        title: 'Live testen & verschlüsselt speichern',
        detail: 'Wechseln Sie mühelos Farben, Metalle und Brillen und sichern Sie Kombinationen privat in Ihrem Beauty Vault.',
      },
    ],
    ritualBand: {
      eyebrow: 'Duft- & Literatur-Rituale',
      heading: 'Finden Sie Ihren Signaturduft und Ihr nächstes Lieblingsbuch.',
      lead: 'Zwei inspirierende Lifestyle-Salons—direkt abgestimmt auf Maniküre, Lippen-Finish und Ihren Wochenplaner.',
      perfumeTitle: 'Parfum-Berater per Quiz',
      perfumeDesc: 'Beantworten Sie 5 sinnliche Fragen zu Stimmung, Jahreszeit und Sillage für Ihre Duftpyramide—inklusive 1-Klick Beauty-Abgleich.',
      perfumeHighlights: ['5-Schritte Duftpyramide & Aura-Score', 'Direkter Nagellack- & Lippen-Abgleich'],
      perfumeCta: 'Duft-Quiz starten',
      booksTitle: 'Literatur-Salon & Buch-Kurator',
      booksDesc: 'Entdecken Sie kuratierte Lieblingsbücher nach Stimmung und Lesetempo—mit passender Maniküre-, Duft- und Getränkeempfehlung.',
      booksHighlights: ['Persönliches Bücherregal & Zufallstipp', 'Lesezeit mit 24h-Erinnerung planen'],
      booksCta: 'Buch-Salon öffnen',
    },
    vaultEyebrow: 'Mein Beauty Vault & Planer',
    vaultHeading: 'Ein privates Archiv für jeden Look, jedes Maß und jeden Termin.',
    vaultLead:
      'Speichern Sie komplette Multi-Studio-Looks nach Anlass, hinterlegen Sie Press-On- sowie Ringgrößen und erhalten Sie 24h-Erinnerungen vor jedem Termin.',
    vaultPillars: [
      {
        num: '01.',
        tab: 'lookbook',
        title: 'Multi-Studio Lookbook',
        detail: 'Kombinieren Sie Nägel, Schmuck, Haarfarbe, Lippen und Brillen zu kompletten Karten für Alltag, Business, Hochzeit oder Abend.',
        actionLabel: 'Lookbook öffnen',
      },
      {
        num: '02.',
        tab: 'beautyId',
        title: 'Persönliche Beauty ID',
        detail: 'Sichern Sie alle 10 Press-On-Breiten (mm), Hautunterton, Ring- und Handgelenksmaße, Lieblingsmetall sowie Haar- und Augenbasis.',
        actionLabel: 'Beauty ID öffnen',
      },
      {
        num: '03.',
        tab: 'planner',
        title: 'Monatsplaner & 24h-Erinnerungen',
        detail: 'Planen Sie wiederkehrende Termine mit verknüpftem Lookbook-Design—inklusive 24h-Warnbanner, .ics-Kalenderdatei & Browser-Mitteilung.',
        actionLabel: 'Monatsplaner öffnen',
      },
    ],
    workflowHeading: 'Drei ruhige Schritte bis zum perfekten Termin',
    steps: [
      {
        num: '01.',
        title: 'Bereich zuschneiden oder Modell wählen',
        body: 'Volle Diskretion durch geführte Nahaufnahmen oder sofortiger Start mit kalibrierten Studiomodellen.',
      },
      {
        num: '02.',
        title: 'Alle fünf Ebenen abstimmen',
        body: 'Verbinden Sie Nagellack, 18K-Schmuck, Haarfarbe, Lippenstift und Sonnenbrille zu einem stimmigen Gesamtbild.',
      },
      {
        num: '03.',
        title: 'Planen & Karte exportieren',
        body: 'Sichern Sie den Look im Vault, aktivieren Sie die 24h-Erinnerung und zeigen Sie Ihrem Studio die HD-PNG-Karte.',
      },
    ],
    testimonials: [
      {
        quote:
          'Mit NailCraft-Karte und verknüpftem Lookbook klären wir Nagelfarbe, Balayage-Wärme und Lippen-Abstimmung in zwei Minuten—ohne Missverständnisse.',
        author: 'Hannah Becker',
        role: 'Studioleitung · München',
      },
      {
        quote:
          'Meine Rosenholz-Nägel mit 18K-Ringen und passendem Lippen-Satin gemeinsam zu testen—plus der 24h-Erinnerung—macht jede Eventplanung entspannt.',
        author: 'Lena Hoffmann',
        role: 'Kundin · Berlin',
      },
    ],
    ctaBandEyebrow: 'Transparente Mitgliedschaft',
    ctaBandTitle: 'Alle fünf Beauty-Studios für weniger als ein Drittel eines Salonbesuchs.',
    ctaBandSubtitle:
      'Testen Sie alle Studios kostenlos, speichern Sie bis zu 2 Looks und 2 Termine gratis und aktivieren Sie Pro jederzeit für unbegrenzte Lookbooks und HD-Exporte.',
    ctaFreeTitle: 'Kostenloser Zugang',
    ctaFreeItems: [
      'Volle Interaktion in allen 5 Studios (Nägel, Schmuck, Haar, Lippen, Augen)',
      'Ausschnitt-Upload mit Studio-Hilfslinien & kalibrierten Modellen',
      'Bis zu 2 Lookbook-Einträge & 2 aktive Termine im Planer',
    ],
    ctaProTitle: 'Pro Studio Mitgliedschaft',
    ctaProItems: [
      'Unbegrenztes Multi-Studio Lookbook & Anlass-Sammlungen',
      'HD-PNG Export für Salon- und Stylisten-Spezifikationskarten',
      'Unbegrenzter Monatsplaner mit Serien-Terminen & voller Beauty ID',
    ],
    ctaEnterStudioBtn: 'Kostenlos starten',
    ctaUpgradeBtn: 'Pro aktivieren',
    footerTagline: 'Datenschutzfreundliches Luxus-Beauty- & Routine-Studio.',
    footerCopyright: '© 2026 NailCraft Studio. Alle Rechte vorbehalten.',
  },
  it: {
    navHome: 'Panoramica',
    heroKicker: 'Milano · Parigi · Berlino · Madrid · Londra',
    heroTitle: 'Cinque studi beauty di lusso. Nessuna foto del viso richiesta.',
    heroSubtitle:
      'Coordina unghie, gioielli 18K, colore capelli, finish labbra, lenti a contatto e occhiali da sole su ritagli ravvicinati o modelli calibrati—con agenda mensile e avvisi 24h.',
    heroPrimaryCta: 'Apri i 5 Studi',
    heroSecondaryCta: 'Scopri Beauty Vault',
    heroQuickTryLabel: 'Prova subito una tonalità firma direttamente nello studio:',
    heroCardCaption: 'Bordeaux · Oro 18K · Legno di Rosa · Tartaruga',
    heroHarmonyTag: 'Armonia Beauty 5-in-1',
    kpis: [
      { value: '5', label: 'Studi Interattivi', detail: 'Unghie · Gioielli · Capelli · Labbra · Occhi' },
      { value: '0', label: 'Foto Viso Intero', detail: 'Zone ritagliate con guide' },
      { value: '0.1 mm', label: 'Precisione Misure', detail: 'Press-On & misura anelli' },
      { value: '24h', label: 'Avvisi Salone', detail: 'Agenda mensile & export .ics' },
    ],
    studiosHeading: 'Cinque atelier coordinati in un unico spazio sereno.',
    studiosLead:
      'Passa facilmente da uno studio all’altro, riutilizza la foto della tua mano per anelli e bracciali e abbina il rossetto allo smalto con un clic.',
    studioSpotlights: {
      nails: {
        id: 'nails',
        num: '01.',
        privacyZone: 'Zona Mano & Piede Nudi',
        title: 'Studio Unghie & Armonia Mani-Piedi',
        desc: 'Prova tonalità autentiche OPI, DND, Gelish e CND sulla tua mano senza smalto, applica effetto chrome o micro-French e misura tutte le 10 unghie al decimo di millimetro.',
        highlights: [
          'Vista divisa Mani-Piedi con sincronizzazione immediata',
          'Forma, lunghezza, sfumatura ombré e French a V per singolo dito',
          'Scheda tecnica Salone PNG HD con codici colore esatti',
        ],
        actionLabel: 'Apri Studio Unghie',
      },
      jewelry: {
        id: 'jewelry',
        num: '02.',
        privacyZone: 'Zone Mano, Collo & Orecchio',
        title: 'Prova Gioielli 18K & Ear Stack',
        desc: 'Riutilizza la foto della mano per provare anelli e bracciali insieme alla manicure, oppure inquadra collo o orecchio per collane stratificate e multi-piercing.',
        highlights: [
          'Cambio istantaneo: Oro Giallo 18K, Oro Bianco & Oro Rosa',
          'Lunghezze collane calibrate: 35 cm, 45 cm e 55 cm',
          'Controlli di scala, rotazione, posizione X/Y e misure salvate',
        ],
        actionLabel: 'Apri Studio Gioielli',
      },
      hair: {
        id: 'hair',
        num: '03.',
        privacyZone: 'Solo Retro & Lato Capelli',
        title: 'Colore Capelli, Balayage & Ricrescita',
        desc: 'Carica una foto di schiena o di lato (senza viso) o scegli la texture per provare tinta piena, balayage, ombré e ritocco radici con cursore Prima/Dopo.',
        highlights: [
          'Biondo Cenere, Caramello, Rame, Borgogna, Cioccolato & Nero Blu',
          'Regolazione tono caldo/freddo e brillantezza della fibra',
          'Genera la Scheda Colorista + promemoria ritocco radici',
        ],
        actionLabel: 'Apri Studio Capelli',
      },
      lips: {
        id: 'lips',
        num: '04.',
        privacyZone: 'Solo Zona Labbra Ritagliata',
        title: 'Labbra Couture & Abbina Smalto',
        desc: 'Inquadra solo le labbra o seleziona un modello per confrontare Matte vellutato, Satin, Gloss e matita labbra—oppure abbina automaticamente al colore delle unghie.',
        highlights: [
          'Pulsante immediato «Abbina allo smalto» in un clic',
          'Intensità matita contorno e selettore colore esadecimale',
          'Preset Classiche, Piene e Arco di Cupido per ogni sottotono',
        ],
        actionLabel: 'Apri Studio Labbra',
      },
      eyes: {
        id: 'eyes',
        num: '05.',
        privacyZone: 'Occhio Singolo o Ponte Sopracciglia',
        title: 'Lenti a Contatto & Occhiali da Sole',
        desc: 'Alterna lenti naturali Nocciola, Grigio Nebbia, Oliva o Blu su un dettaglio dell’occhio, oppure prova 6 montature iconiche regolando zoom e inclinazione.',
        highlights: [
          '6 montature: Cat-Eye, Oversize, Aviator, Rettangolare, Tondo, Wayfarer',
          'Finiture Tartaruga, Acetato Nero, Filo Oro e Argento',
          'Doppia guida tratteggiata per centrare iride o ponte nasale',
        ],
        actionLabel: 'Apri Occhi & Occhiali',
      },
    },
    capabilitiesHeading: 'Inquadrature private guidate da riferimenti di precisione.',
    capabilitiesLead:
      'Ogni foto ritagliata si allinea sulle guide tratteggiate dello studio per ingrandire, ridurre e ruotare il dettaglio senza mai mostrare il volto intero.',
    capabilities: [
      {
        num: '01.',
        title: 'Caricamento Ritagliato con Guide Studio',
        desc: 'Fotografa solo la zona desiderata (mano, nuca, labbra, occhio, collo o orecchio), quindi ridimensiona e inclina dentro la cornice guida per una resa fedele.',
        actionLabel: 'Apri Guida Foto',
        toolId: 'basic_studio',
      },
      {
        num: '02.',
        title: 'Sincronia Mano-Gioielli Senza Interruzioni',
        desc: 'La foto della tua mano passa subito dallo Studio Unghie allo Studio Gioielli per abbinare manicure, anelli e bracciali nella stessa vista.',
        actionLabel: 'Prova Gioielli',
        domain: 'jewelry',
      },
      {
        num: '03.',
        title: 'Confronto Balayage & Schede per il Parrucchiere',
        desc: 'Scorri tra il colore naturale e riflessi caramello, rame o cioccolato, regola calore e luce ed esporta note tecniche chiare per il tuo colorista.',
        actionLabel: 'Apri Studio Capelli',
        domain: 'hair',
      },
      {
        num: '04.',
        title: 'Labbra, Lenti, Occhiali & Schede Salone HD',
        desc: 'Coordina rossetto e smalto, prova lenti e montature su ritagli mirati ed esporta schede PNG ad alta definizione per ogni appuntamento.',
        actionLabel: 'Apri Labbra & Occhi',
        domain: 'eyes',
      },
    ],
    photoHowToTitle: 'Ritocco privato in 3 passaggi',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Scatta una sola zona ravvicinata',
        detail: 'Fotografa solo mano nuda, retro capelli, labbra, occhio, collo o orecchio alla luce naturale—mai il viso intero.',
      },
      {
        num: '02',
        title: 'Adatta alle guide tratteggiate',
        detail: 'Riduci, ingrandisci (0.25x–2.6x) e inclina l’immagine nella finestra fino a farla combaciare con il profilo guida.',
      },
      {
        num: '03',
        title: 'Prova dal vivo e salva al sicuro',
        detail: 'Cambia smalti, metalli, finish e montature istantaneamente e custodisci i look nel tuo Beauty Vault privato.',
      },
    ],
    ritualBand: {
      eyebrow: 'Rituali Sensoriali e Letterari',
      heading: 'Scopri il tuo profumo firma e il prossimo libro da amare.',
      lead: 'Due salotti lifestyle pensati per le donne—coordinati direttamente con smalto, rossetto e agenda personale.',
      perfumeTitle: 'Consulente Profumo con Quiz',
      perfumeDesc: 'Rispondi a 5 domande su atmosfera, stagione e scia per svelare la tua piramide olfattiva e applicare smalto e labbra abbinati in un clic.',
      perfumeHighlights: ['Quiz Olfattivo in 5 Passi & Piramide', 'Abbinamento Istantaneo Unghie & Labbra'],
      perfumeCta: 'Inizia Quiz Profumo',
      booksTitle: 'Salotto Letterario & Consigli Libri',
      booksDesc: 'Filtra letture amate per stato d’animo e tempo a disposizione, complete di rituale manicure, fragranza e bevanda.',
      booksHighlights: ['Libreria Personale & Scelta a Sorpresa', 'Pianifica Ora di Lettura in 1 Clic'],
      booksCta: 'Apri Salotto Libri',
    },
    vaultEyebrow: 'Il Mio Beauty Vault & Agenda',
    vaultHeading: 'Uno spazio personale per look completi, misure e appuntamenti.',
    vaultLead:
      'Salva look multi-studio per ogni occasione, archivia misure esatte e ricevi promemoria 24 ore prima di ogni seduta.',
    vaultPillars: [
      {
        num: '01.',
        tab: 'lookbook',
        title: 'Lookbook Multi-Studio',
        detail: 'Unisci Unghie + Gioielli + Capelli + Labbra + Occhi in una scheda completa per Quotidiano, Lavoro, Matrimonio o Sera.',
        actionLabel: 'Apri Lookbook',
      },
      {
        num: '02.',
        tab: 'beautyId',
        title: 'Beauty ID Personale',
        detail: 'Conserva le 10 misure Press-On in mm, sottotono pelle, misura anello e polso, metallo preferito e base naturale capelli/occhi.',
        actionLabel: 'Vedi Beauty ID',
      },
      {
        num: '03.',
        tab: 'planner',
        title: 'Agenda Mensile & Avvisi 24h',
        detail: 'Pianifica ritocchi e sedute collegandoli a un Look salvato—con banner urgente 24h, file calendario .ics e notifiche browser.',
        actionLabel: 'Apri Agenda',
      },
    ],
    workflowHeading: 'Tre passaggi sereni dall’idea al salone',
    steps: [
      {
        num: '01.',
        title: 'Inquadra una zona o scegli un modello',
        body: 'Massima privacy con ritagli guidati dai riferimenti oppure avvio immediato sui modelli calibrati.',
      },
      {
        num: '02.',
        title: 'Armonizza i cinque livelli beauty',
        body: 'Abbina smalto, metalli 18K, riflessi capelli, rossetto satinato e occhiali da sole.',
      },
      {
        num: '03.',
        title: 'Pianifica ed esporta la scheda',
        body: 'Salva nel Beauty Vault, attiva il promemoria 24h e porta la scheda PNG HD dal tuo specialista.',
      },
    ],
    testimonials: [
      {
        quote:
          'Con la scheda NailCraft e il Lookbook abbinato confermiamo codice smalto, calore del balayage e stile in due minuti esatti, senza incertezze.',
        author: 'Giulia Conti',
        role: 'Direttrice Salone · Studio Brera, Milano',
      },
      {
        quote:
          'Vedere smalto legno di rosa, anelli in oro 18K e rossetto coordinati nello stesso studio—oltre al promemoria 24h—ha reso tutto semplicissimo.',
        author: 'Sofia Ricci',
        role: 'Cliente · Roma',
      },
    ],
    ctaBandEyebrow: 'Abbonamento Trasparente',
    ctaBandTitle: 'Tutti e cinque gli studi beauty a meno di un terzo di una seduta.',
    ctaBandSubtitle:
      'Prova liberamente ogni studio, salva fino a 2 look e 2 appuntamenti gratis e passa a Pro quando vuoi per archivio illimitato ed export HD.',
    ctaFreeTitle: 'Accesso Gratuito',
    ctaFreeItems: [
      'Prova interattiva completa in tutti i 5 studi (Unghie, Gioielli, Capelli, Labbra, Occhi)',
      'Upload zona ritagliata con guide di allineamento & modelli studio',
      'Fino a 2 Look salvati nel Portfolio e 2 sessioni attive in agenda',
    ],
    ctaProTitle: 'Studio Pro Illimitato',
    ctaProItems: [
      'Lookbook Multi-Studio illimitato e raccolte per ogni occasione',
      'Esportazione PNG HD per Schede Salone e Colorista',
      'Agenda mensile illimitata con ricorrenze automatiche & Beauty ID completa',
    ],
    ctaEnterStudioBtn: 'Inizia Gratis',
    ctaUpgradeBtn: 'Attiva Pro',
    footerTagline: 'Suite beauty di lusso per armonia estetica e pianificazione privata.',
    footerCopyright: '© 2026 NailCraft Studio. Tutti i diritti riservati.',
  },
  es: {
    navHome: 'Inicio',
    heroKicker: 'Madrid · París · Milán · Berlín · Londres',
    heroTitle: 'Cinco estudios de belleza de lujo. Sin fotos de rostro completo.',
    heroSubtitle:
      'Coordina uñas, joyería 18K, coloración capilar, acabado labial, lentillas y gafas de sol sobre zonas recortadas privadas o modelos calibrados—con agenda mensual y alertas 24h.',
    heroPrimaryCta: 'Abrir los 5 Estudios',
    heroSecondaryCta: 'Explorar Beauty Vault',
    heroQuickTryLabel: 'Prueba un tono firma directamente sobre el lienzo:',
    heroCardCaption: 'Burdeos · Oro 18K · Palo de Rosa · Carey',
    heroHarmonyTag: 'Armonía Beauty 5-en-1',
    kpis: [
      { value: '5', label: 'Estudios Interactivos', detail: 'Uñas · Joyas · Pelo · Labios · Ojos' },
      { value: '0', label: 'Fotos de Cara Completa', detail: 'Zonas recortadas con guías' },
      { value: '0.1 mm', label: 'Escala de Precisión', detail: 'Press-On y talla de anillos' },
      { value: '24h', label: 'Alertas Inteligentes', detail: 'Agenda mensual y export .ics' },
    ],
    studiosHeading: 'Cinco talleres coordinados en un espacio sereno.',
    studiosLead:
      'Alterna libremente entre estudios, reutiliza la foto de tu mano para probar anillos y combina el labial con tu manicura en un clic.',
    studioSpotlights: {
      nails: {
        id: 'nails',
        num: '01.',
        privacyZone: 'Zona Mano y Pie al Natural',
        title: 'Estudio de Uñas y Armonía Mani-Pedi',
        desc: 'Prueba tonos reales OPI, DND, Gelish y CND sobre tu mano sin esmalte, aplica cromo espejo o micro-francesa y mide tus 10 uñas con precisión de 0,1 mm.',
        highlights: [
          'Lienzo dividido Mani-Pedi con sincronización en un toque',
          'Forma, largo, degradado ombré y francesa en V dedo a dedo',
          'Ficha Técnica de Salón en PNG HD lista para imprimir',
        ],
        actionLabel: 'Abrir Estudio Uñas',
      },
      jewelry: {
        id: 'jewelry',
        num: '02.',
        privacyZone: 'Zonas Mano, Cuello y Oreja',
        title: 'Probador de Joyería 18K y Ear Stack',
        desc: 'Reutiliza la foto de tu mano para combinar anillos y pulseras con tu manicura, o recorta cuello y oreja para collares por capas y múltiples pendientes.',
        highlights: [
          'Cambio en 1 clic: Oro Amarillo 18K, Oro Blanco y Oro Rosa',
          'Largos de collar calibrados: 35 cm, 45 cm y 55 cm',
          'Controles de escala, giro, posición X/Y y registro de tallas',
        ],
        actionLabel: 'Abrir Estudio Joyas',
      },
      hair: {
        id: 'hair',
        num: '03.',
        privacyZone: 'Solo Espalda o Lateral de Pelo',
        title: 'Color Capilar, Balayage y Retoque de Raíz',
        desc: 'Sube una foto de espaldas o perfil (sin rostro) o elige tu textura de rizo para probar tinte completo, balayage, ombré y raíces con deslizador Antes/Después.',
        highlights: [
          'Rubio Ceniza, Caramelo, Cobre, Burdeos, Chocolate y Negro Azulado',
          'Ajuste fino de temperatura cálida/fría e intensidad de brillo',
          'Genera Ficha Técnica de Colorista + aviso de retoque',
        ],
        actionLabel: 'Abrir Estudio Cabello',
      },
      lips: {
        id: 'lips',
        num: '04.',
        privacyZone: 'Solo Zona Recortada de Labios',
        title: 'Labios Couture y Tono a Juego',
        desc: 'Encuadra solo tus labios o usa plantillas calibradas para comparar Mate aterciopelado, Satinado, Gloss y perfilador—o armoniza automáticamente con tus uñas.',
        highlights: [
          'Botón directo «Combinar con el tono de uñas» en un clic',
          'Profundidad de perfilador y selector hexadecimal libre',
          'Formas Clásica, Volumen y Arco de Cupido según subtono',
        ],
        actionLabel: 'Abrir Estudio Labios',
      },
      eyes: {
        id: 'eyes',
        num: '05.',
        privacyZone: 'Ojo Único o Puente Nasal',
        title: 'Lentillas de Color y Gafas de Sol',
        desc: 'Prueba lentillas Avellana Miel, Gris Bruma, Oliva o Azul Natural sobre un primer plano de ojo, o ajusta 6 siluetas icónicas de gafas con zoom e inclinación.',
        highlights: [
          '6 monturas: Cat-Eye, Oversized, Aviador, Rectangular, Redonda, Wayfarer',
          'Acabados Carey, Acetato Negro, Oro y Plata',
          'Doble guía punteada para centrar iris o puente nasal con exactitud',
        ],
        actionLabel: 'Abrir Ojos y Gafas',
      },
    },
    capabilitiesHeading: 'Encuadre privado asistido por guías de precisión.',
    capabilitiesLead:
      'Cada foto recortada se ajusta sobre nuestras guías visuales para ampliar, reducir e inclinar el detalle sin mostrar jamás un retrato facial completo.',
    capabilities: [
      {
        num: '01.',
        title: 'Subida Recortada con Guías de Alineación',
        desc: 'Fotografía únicamente la zona necesaria (mano, nuca, labios, ojo, cuello u oreja) y encájala con zoom e inclinación dentro del marco punteado del estudio.',
        actionLabel: 'Abrir Guía de Foto',
        toolId: 'basic_studio',
      },
      {
        num: '02.',
        title: 'Sincronización Fluida de Manicura y Joyas',
        desc: 'Tu foto de mano pasa directamente del Estudio de Uñas al de Joyería para estilizar uñas almendra, anillos 18K y pulseras sobre el mismo lienzo.',
        actionLabel: 'Probar Joyería',
        domain: 'jewelry',
      },
      {
        num: '03.',
        title: 'Comparador Antes/Después y Ficha Capilar',
        desc: 'Desliza suavemente entre tu tono base y matices caramelo, cobrizo o espresso, ajusta el brillo y lleva notas técnicas exactas a tu peluquero.',
        actionLabel: 'Abrir Estudio Cabello',
        domain: 'hair',
      },
      {
        num: '04.',
        title: 'Labios, Lentillas, Gafas y Fichas de Salón HD',
        desc: 'Coordina labiales con tu manicura, prueba gafas y lentillas en recortes privados y descarga tarjetas PNG HD para cualquier cita estética.',
        actionLabel: 'Abrir Labios y Ojos',
        domain: 'eyes',
      },
    ],
    photoHowToTitle: 'Encuadre privado en 3 pasos',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Captura solo una zona cercana',
        detail: 'Haz una foto con luz natural únicamente a tu mano, parte trasera del cabello, labios, ojo, cuello u oreja—sin rostro completo.',
      },
      {
        num: '02',
        title: 'Ajusta el tamaño a la guía',
        detail: 'Reduce, amplía (0.25x–2.6x) e inclina dentro del modal hasta que tu zona coincida con el contorno punteado del estudio.',
      },
      {
        num: '03',
        title: 'Prueba en vivo y guarda en privado',
        detail: 'Cambia colores, metales, acabados y monturas al instante y guarda tus looks cifrados en tu Beauty Vault.',
      },
    ],
    ritualBand: {
      eyebrow: 'Rituales Sensoriales y Literarios',
      heading: 'Descubre tu perfume firma y tu próxima lectura favorita.',
      lead: 'Dos salones lifestyle diseñados para mujeres—conectando fragancias y libros con tu manicura y agenda.',
      perfumeTitle: 'Asistente de Perfume por Quiz',
      perfumeDesc: 'Responde 5 pistas sensoriales de clima, estela y notas para revelar tu pirámide olfativa y aplicar su look de uñas y labios en un clic.',
      perfumeHighlights: ['Quiz Olfativo en 5 Pasos y Pirámide', 'Combinación Directa con Uñas y Labios'],
      perfumeCta: 'Hacer Quiz de Perfume',
      booksTitle: 'Salón Literario y Sugerencias',
      booksDesc: 'Filtra novelas icónicas según tu estado de ánimo y ritmo de lectura, con ritual de manicura, perfume y bebida.',
      booksHighlights: ['Estantería Propia y Recomendación Sorpresa', 'Agenda tu Hora de Lectura en 1 Clic'],
      booksCta: 'Explorar Libros',
    },
    vaultEyebrow: 'Mi Beauty Vault y Agenda',
    vaultHeading: 'Un espacio personal para cada look, medida y cita mensual.',
    vaultLead:
      'Guarda combinaciones completas por ocasión, registra tus tallas exactas y recibe recordatorios 24 horas antes de cada sesión.',
    vaultPillars: [
      {
        num: '01.',
        tab: 'lookbook',
        title: 'Lookbook Multi-Estudio',
        detail: 'Une Uñas + Joyas + Pelo + Labios + Gafas en tarjetas completas organizadas para Diario, Trabajo, Boda o Noche.',
        actionLabel: 'Abrir Lookbook',
      },
      {
        num: '02.',
        tab: 'beautyId',
        title: 'Tu Beauty ID Personal',
        detail: 'Guarda tus 10 medidas Press-On (mm), subtono de piel, talla de anillo y muñeca, metal favorito y base de pelo y ojos.',
        actionLabel: 'Ver Beauty ID',
      },
      {
        num: '03.',
        tab: 'planner',
        title: 'Agenda Mensual y Alertas 24h',
        detail: 'Programa retoques y sesiones vinculadas a un Look guardado—con aviso urgente 24h, exportación .ics y notificaciones web.',
        actionLabel: 'Abrir Agenda',
      },
    ],
    workflowHeading: 'Tres pasos serenos de la idea a tu cita',
    steps: [
      {
        num: '01.',
        title: 'Encuadra una zona o elige modelo',
        body: 'Privacidad total con recortes guiados por marcadores o inicio inmediato con tonos calibrados.',
      },
      {
        num: '02.',
        title: 'Armoniza las cinco capas de belleza',
        body: 'Combina esmalte, metales 18K, color capilar, labial satinado a juego y monturas solares.',
      },
      {
        num: '03.',
        title: 'Agenda y exporta tu ficha técnica',
        body: 'Guarda en Beauty Vault, activa la alerta 24h en tu calendario y muestra el PNG HD en el salón.',
      },
    ],
    testimonials: [
      {
        quote:
          'Con la ficha de NailCraft y su Lookbook enlazado definimos código de esmalte, matiz de balayage y forma en dos minutos exactos.',
        author: 'Lucía Serrano',
        role: 'Directora · Salón Salamanca, Madrid',
      },
      {
        quote:
          'Probar mis uñas palo de rosa junto a anillos de oro 18K y labial a juego en un mismo estudio—con aviso 24h antes de la cita—es impecable.',
        author: 'Elena Navarro',
        role: 'Clienta · Barcelona',
      },
    ],
    ctaBandEyebrow: 'Suscripción Transparente',
    ctaBandTitle: 'Los cinco estudios de belleza por menos de un tercio de una cita.',
    ctaBandSubtitle:
      'Prueba libremente todos los estudios, guarda hasta 2 looks y 2 citas gratis y activa Pro cuando necesites Lookbook ilimitado y exportación HD.',
    ctaFreeTitle: 'Acceso Gratuito',
    ctaFreeItems: [
      'Prueba interactiva completa en los 5 estudios (Uñas, Joyas, Pelo, Labios, Ojos)',
      'Subida de zona recortada con guías de alineación y modelos calibrados',
      'Hasta 2 Looks guardados y 2 sesiones activas en la agenda',
    ],
    ctaProTitle: 'Estudio Pro Ilimitado',
    ctaProItems: [
      'Lookbook Multi-Estudio ilimitado y colecciones por ocasión',
      'Exportación PNG HD de Fichas Técnicas para Salón y Estilista',
      'Agenda mensual ilimitada con recurrencia automática y Beauty ID completa',
    ],
    ctaEnterStudioBtn: 'Empezar Gratis',
    ctaUpgradeBtn: 'Activar Pro',
    footerTagline: 'Suite de armonía estética y planificación privada de belleza.',
    footerCopyright: '© 2026 NailCraft Studio. Todos los derechos reservados.',
  },
  ar: {
    navHome: 'الرئيسية',
    heroKicker: 'باريس · ميلانو · برلين · مدريد · الرياض',
    heroTitle: 'خمس استوديوهات جمال فاخرة. بدون الحاجة لصورة وجه كاملة.',
    heroSubtitle:
      'نسّقي أظافرك، مجوهرات ذهب 18 قيراط، صبغة الشعر، أحمر الشفاه، العدسات والنظارات الشمسية على صور مناطق مقصوصة تحفظ خصوصيتك أو نماذج معايرة—مع مفكرة شهرية وتنبيه ذكي قبل 24 ساعة.',
    heroPrimaryCta: 'افتحي الاستوديوهات الخمسة',
    heroSecondaryCta: 'استكشفي خزانة جمالك',
    heroQuickTryLabel: 'جرّبي درجة لون مميزة مباشرة داخل الاستوديو:',
    heroCardCaption: 'عنابي لامع · ذهب 18K · خشب الورد · تورتويز',
    heroHarmonyTag: 'تناغم الجمال 5 في 1',
    kpis: [
      { value: '5', label: 'استوديوهات تفاعلية', detail: 'أظافر · مجوهرات · شعر · شفاه · عيون' },
      { value: '0', label: 'صور وجه كاملة', detail: 'مناطق مقصوصة بمعلَم توجيه' },
      { value: '0.1 mm', label: 'معايرة دقيقة', detail: 'مقاسات Press-On والخواتم' },
      { value: '24h', label: 'تنبيهات الصالون', detail: 'مفكرة شهرية وتصدير .ics' },
    ],
    studiosHeading: 'خمسة أتيليهات متناغمة في مساحة واحدة هادئة.',
    studiosLead:
      'انتقلي بسلاسة بين الاستوديوهات، وشاركي صورة يدك مباشرة بين الأظافر والمجوهرات، ونسّقي لون الشفاه مع طلاء أظافرك بلمسة واحدة.',
    studioSpotlights: {
      nails: {
        id: 'nails',
        num: '01.',
        privacyZone: 'منطقة اليد والقدم فقط',
        title: 'استوديو الأظافر وتناغم المانيكير والباديكير',
        desc: 'جرّبي درجات OPI وDND وGelish وCND الأصلية على يدك بدون طلاء أو درجات البشرة المعايرة، وأضيفي كروم أو فرنش دقيق مع قياس الأظافر العشرة بدقة 0.1 ملم.',
        highlights: [
          'شاشة مقسمة للمانيكير والباديكير مع مزامنة اللون بلمسة',
          'تخصيص الشكل والطول والأومبريه والفرنش لكل إصبع',
          'بطاقة مواصفات الصالون PNG عالية الدقة بالأكواد اللونية',
        ],
        actionLabel: 'افتحي استوديو الأظافر',
      },
      jewelry: {
        id: 'jewelry',
        num: '02.',
        privacyZone: 'مناطق اليد، العنق والأذن',
        title: 'قياس المجوهرات الراقية وتنسيق الأذن',
        desc: 'استخدمي صورة يدك نفسها لتجربة الخواتم والأساور مع طلاء أظافرك، أو صوّري منطقة العنق أو الأذن لتجربة السلاسل المتدرجة والأقراط المتعددة.',
        highlights: [
          'تبديل فوري: ذهب أصفر 18K، فضة/ذهب أبيض وذهب وردي',
          'أطوال عقود معايرة بدقة: 35 سم، 45 سم و55 سم',
          'تحكم مرن بالحجم والتدوير والموضع وحفظ مقاس الخاتم',
        ],
        actionLabel: 'افتحي استوديو المجوهرات',
      },
      hair: {
        id: 'hair',
        num: '03.',
        privacyZone: 'خلف أو جانب الشعر فقط',
        title: 'استوديو صبغة الشعر والبالياج وتغطية الجذور',
        desc: 'ارفعي صورة للشعر من الخلف أو الجانب (بدون وجه) أو اختاري طبيعة شعرك لتجربة الصبغة الكاملة والبالياج والأومبريه مع منزلق مقارنة قبل/بعد.',
        highlights: [
          'أشقر رمادي، كراميل، نحاسي، برغندي، شوكولاتة وأسود مزرق',
          'تعديل حرارة اللون الدافئة/الباردة ودرجة اللمعان',
          'بطاقة تقنية لخبيرة الشعر + اقتراح تذكير الجذور',
        ],
        actionLabel: 'افتحي استوديو الشعر',
      },
      lips: {
        id: 'lips',
        num: '04.',
        privacyZone: 'منطقة الشفاه المقصوصة فقط',
        title: 'استوديو الشفاه الفاخرة وتنسيقها مع الأظافر',
        desc: 'اطّري منطقة الشفاه فقط أو اختاري نموذج بشرة لمقارنة المات المخملي والساتان والغلوس ومحدد الشفاه—أو زامني اللون فوراً مع طلاء أظافرك.',
        highlights: [
          'زر «طابقي مع لون الأظافر» للتناغم الفوري',
          'ضبط عمق المحدد واللون المخصص بنقرة واحدة',
          'قوالب شفاه متنوعة تناسب كل درجات البشرة',
        ],
        actionLabel: 'افتحي استوديو الشفاه',
      },
      eyes: {
        id: 'eyes',
        num: '05.',
        privacyZone: 'عين واحدة أو جسر الحاجب',
        title: 'العدسات اللاصقة والنظارات الشمسية',
        desc: 'جرّبي عدسات طبيعية (عسلي، رمادي ضبابي، زيتوني، أزرق طبيعي) على لقطة مقربة للعين، أو اختبري 6 تصاميم نظارات شمسية مع ضبط الحجم والميلان.',
        highlights: [
          '6 إطارات: عين القطة، أوفرسايز، أفياتور، مستطيل، دائري ووايفارير',
          'خامات تورتويز، أسود أسيتات، ذهب وفضة',
          'معلم توجيه مزدوج لمطابقة القزحية أو جسر النظارة بدقة',
        ],
        actionLabel: 'افتحي العيون والنظارات',
      },
    },
    capabilitiesHeading: 'خصوصية تامة مع معلَم ضبط لتكبير وتصغير الصور.',
    capabilitiesLead:
      'تتطابق كل صورة مقصوصة مع دليل إرشادي داخل نافذة الرفع لتتمكني من تكبيرها أو تصغيرها وتدويرها بدقة دون إظهار وجهك الكامل أبداً.',
    capabilities: [
      {
        num: '01.',
        title: 'رفع المناطق المقصوصة مع معلَم التوجيه',
        desc: 'صوّري فقط الجزء المطلوب (اليد، خلف الشعر، الشفاه، العين، العنق أو الأذن)، ثم صغّري وكبّري الصورة ودوّريها لتتطابق مع المعلَم المنقّط بدقة.',
        actionLabel: 'جرّبي دليل الصورة',
        toolId: 'basic_studio',
      },
      {
        num: '02.',
        title: 'تكامل تلقائي بين اليد والمجوهرات',
        desc: 'تنتقل صورة يدك من استوديو الأظافر مباشرة إلى استوديو المجوهرات لتنسّقي الأظافر اللوزية مع خواتم وأساور الذهب 18K في لوحة واحدة.',
        actionLabel: 'جرّبي المجوهرات',
        domain: 'jewelry',
      },
      {
        num: '03.',
        title: 'مقارنة قبل/بعد للبالياج وبطاقة مصففة الشعر',
        desc: 'مرّري المنزلق بين لون شعرك الطبيعي ودرجات الكراميل أو النحاسي أو الشوكولاتة، واضبطي اللمعان مع بطاقة جاهزة للصالون.',
        actionLabel: 'افتحي استوديو الشعر',
        domain: 'hair',
      },
      {
        num: '04.',
        title: 'الشفاه والعدسات والنظارات وبطاقات الصالون',
        desc: 'طابقي أحمر الشفاه مع أظافرك، وجرّبي العدسات والنظارات على لقطات مقربة، وصدّري بطاقة PNG عالية الدقة لأي موعد تجميل.',
        actionLabel: 'افتحي الشفاه والعيون',
        domain: 'eyes',
      },
    ],
    photoHowToTitle: 'تأطير خاص في 3 خطوات',
    photoHowToSteps: [
      {
        num: '01',
        title: 'صوّري المنطقة المطلوبة فقط',
        detail: 'التقطي صورة بإضاءة طبيعية ليدك بدون طلاء، أو خلف الشعر، أو الشفاه، أو العين، أو العنق، أو الأذن—دون تصوير الوجه.',
      },
      {
        num: '02',
        title: 'طابقي الصورة مع المعلَم',
        detail: 'اسحبي وصغّري أو كبّري الصورة (0.25x–2.6x) واضبطي الميلان داخل نافذة الرفع حتى تتطابق تماماً مع المعلَم المتقطع.',
      },
      {
        num: '03',
        title: 'عايني كل الإطلالات واحفظيها بأمان',
        detail: 'بدّلي فوراً بين الدرجات والمعادن والإطارات واحفظي إطلالاتك مشفرة في خزانة جمالك.',
      },
    ],
    ritualBand: {
      eyebrow: 'طقوس العطور والقراءة الراقية',
      heading: 'اكتشفي عطرك المميز وكتابك المفضل القادم.',
      lead: 'صالونان أنيقان صُمما لذوق المرأة—يربطان اختيار العطر والكتاب بإطلالة أظافرك وروتينك المسائي.',
      perfumeTitle: 'مستشارة اختيار العطر بالاختبار',
      perfumeDesc: 'أجيبي عن 5 أسئلة حسية حول المزاج والفصل والفوحان لاكتشاف هرمك العطري، وطبّقي طلاء الأظافر والشفاه المتناغم بلمسة واحدة.',
      perfumeHighlights: ['اختبار عطري من 5 خطوات مع الهرم العطري', 'مزامنة فورية مع الأظافر والشفاه والمجوهرات'],
      perfumeCta: 'ابدئي اختبار العطر',
      booksTitle: 'الصالون الأدبي ومقترح الكتب',
      booksDesc: 'اختاري بين كتب عالمية تعشقها النساء حسب مزاجك ووقت فراغك—مع اقتراح الطلاء والعطر والمشروب المثالي لكل كتاب.',
      booksHighlights: ['رفّ القراءة الشخصي وزر اقتراح مفاجئ', 'جدولة ساعة قراءة هادئة في مفكرتك'],
      booksCta: 'تصفحي الكتب',
    },
    vaultEyebrow: 'خزانة جمالي والمفكرة الشهرية',
    vaultHeading: 'مساحتك الشخصية لكل إطلالة متكاملة، مقاس، وموعد صالون.',
    vaultLead:
      'احفظي إطلالات شاملة حسب المناسبة، وخزّني مقاساتك بالمليمتر، وتلقّي تنبيهاً ذكياً قبل أي جلسة تجميل بـ 24 ساعة.',
    vaultPillars: [
      {
        num: '01.',
        tab: 'lookbook',
        title: 'دفتر الإطلالات الشامل',
        detail: 'اجمعي الأظافر + المجوهرات + الشعر + الشفاه + العيون في بطاقة إطلالة متكاملة مصنفة لليومي، العمل، الزفاف أو السهرات.',
        actionLabel: 'افتحي دفتر الإطلالات',
      },
      {
        num: '02.',
        tab: 'beautyId',
        title: 'هوية الجمال الخاصة بك',
        detail: 'احفظي مقاسات الأظافر العشرة بالمليمتر، لون البشرة الأساسي، مقاس الخاتم والمعصم، المعدن المفضل ولون الشعر والعيون.',
        actionLabel: 'عرض هويتي الجمالية',
      },
      {
        num: '03.',
        tab: 'planner',
        title: 'المفكرة الشهرية وتنبيه 24 ساعة',
        detail: 'جدولي جلسات الرتوش أو الصبغة أو المكياج مع ربطها بإطلالة محفوظة—وتنبيه عاجل قبل 24 ساعة وتصدير للتقويم .ics.',
        actionLabel: 'افتحي المفكرة الشهرية',
      },
    ],
    workflowHeading: 'ثلاث خطوات هادئة من الإلهام إلى الصالون',
    steps: [
      {
        num: '01.',
        title: 'أطّري منطقة خاصة أو اختاري نموذجاً',
        body: 'حافظي على خصوصيتك الكاملة عبر الصور المقصوصة المطابقة للمعلم أو ابدئي بالنماذج المعايرة.',
      },
      {
        num: '02.',
        title: 'نسّقي الطبقات الجمالية الخمس',
        body: 'اجمعي طلاء الأظافر مع مجوهرات 18K وصبغة الشعر وأحمر الشفاه المتطابق والنظارات الشمسية.',
      },
      {
        num: '03.',
        title: 'جدولي الموعد وصدّري البطاقة',
        body: 'احفظي في خزانتك وفعّلي تنبيه 24 ساعة في التقويم وأظهري بطاقة PNG لخبيرة التجميل.',
      },
    ],
    testimonials: [
      {
        quote:
          'مع بطاقة NailCraft ودفتر الإطلالات المرتبط بها، نعتمد كود الطلاء ودرجة البالياج وتنسيق اللوك خلال دقيقتين بدقة مثالية.',
        author: 'سلمى المنصور',
        role: 'مديرة إبداعية · صالون لافندر',
      },
      {
        quote:
          'تجربة أظافر خشب الورد مع خواتم الذهب 18K ولون الشفاه المتناسق في مكان واحد—مع تنبيه الرتوش قبل 24 ساعة—أراحتني تماماً قبل مناسبتي.',
        author: 'نورة العتيبي',
        role: 'عميلة عرائس · باريس',
      },
    ],
    ctaBandEyebrow: 'عضوية واضحة وشفافة',
    ctaBandTitle: 'الاستوديوهات الخمسة بأقل من ثلث تكلفة زيارة واحدة للصالون.',
    ctaBandSubtitle:
      'جرّبي جميع الاستوديوهات مجاناً، واحفظي حتى إطلالتين وجلستين مجاناً، ورقّي إلى Pro لفتح الدفتر غير المحدود والبطاقات عالية الدقة.',
    ctaFreeTitle: 'الوصول المجاني',
    ctaFreeItems: [
      'تجربة تفاعلية كاملة في الاستوديوهات الخمسة (أظافر، مجوهرات، شعر، شفاه، عيون)',
      'رفع الصور المقصوصة مع معلَم الضبط ونماذج الاستوديو',
      'حفظ حتى إطلالتين في الدفتر وجدولة جلستين نشطتين',
    ],
    ctaProTitle: 'عضوية Studio Pro',
    ctaProItems: [
      'دفتر إطلالات متعدد الاستوديوهات ومجموعات مناسبات بلا حدود',
      'تصدير بطاقات الصالون ومصففة الشعر PNG عالية الدقة',
      'مفكرة شهرية غير محدودة بجداول متكررة وهوية جمالية متكاملة',
    ],
    ctaEnterStudioBtn: 'ابدئي التصميم مجاناً',
    ctaUpgradeBtn: 'ترقية إلى Pro',
    footerTagline: 'منصة جمالية فاخرة تحفظ خصوصيتك لتنسيق الإطلالة وتنظيم المواعيد.',
    footerCopyright: '© 2026 NailCraft Studio. جميع الحقوق محفوظة.',
  },
};
