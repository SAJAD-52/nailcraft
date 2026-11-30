import {
  BookMood,
  BookSetting,
  PerfumeMoodChoice,
  PerfumeNoteChoice,
  PerfumeOccasionChoice,
  PerfumeSeasonChoice,
  PerfumeTrailChoice,
} from '../data/ritualCatalogs';
import { LanguageCode } from '../types/studio';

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

const EN_RITUAL: RitualCopy = {
  perfume: {
    title: 'Parfum Choice Assistant',
    subtitle: 'Answer 5 tactile sensory cues to uncover your signature olfactory match—paired directly with your nails, lips, and 18K jewelry.',
    quizTab: 'Olfactory Quiz',
    wardrobeTab: 'All 8 Scents',
    stepOf: 'Step',
    prevStep: 'Previous',
    resetQuiz: 'Retake Quiz',
    skipToResults: 'See Match Now',
    matchScoreLabel: 'Olfactory Harmony',
    pyramidTitle: 'Olfactory Pyramid',
    topLabel: 'Top Notes',
    heartLabel: 'Heart Notes',
    baseLabel: 'Base Notes',
    metricsTitle: 'Aura Profile',
    longevityLabel: 'Longevity',
    sillageLabel: 'Sillage Trail',
    warmthLabel: 'Warmth',
    harmonyTitle: 'Matched Beauty Harmony',
    harmonySubtitle: 'One tap sets this fragrance’s coordinated nail polish, lip finish, and 18K metal across your studios.',
    applyHarmonyBtn: 'Apply Scent Pairing to Studios',
    appliedHarmonyNotice: 'Nails, Lips & Jewelry synced to scent aura',
    layeringTitle: 'Atelier Layering Ritual',
    runnersUpTitle: 'Also Closely Aligned With Your Answers',
    saveSignatureBtn: 'Save as My Signature Scent',
    savedSignatureTag: 'Signature Scent Saved',
    exportCardBtn: 'Export Scent Card PNG',
    questions: {
      mood: {
        prompt: 'Which atmosphere feels most magnetic on you today?',
        options: {
          clean_linen: { label: 'Sunlit Linen & Skin', hint: 'Crisp cotton, iris powder, soft morning air' },
          velvet_rose: { label: 'Velvet Rose & Silk', hint: 'Romantic petals, blush satin, Parisian poise' },
          warm_amber: { label: 'Amber & Vanilla Glow', hint: 'Golden skin warmth, toasted tonka, candlelight' },
          spiced_woods: { label: 'Cashmere & Quiet Woods', hint: 'Creamy sandalwood, suede, understated luxury' },
          riviera_citrus: { label: 'Riviera Fig & Breeze', hint: 'Sun-warmed fig leaf, neroli blossom, sea mist' },
        },
      },
      occasion: {
        prompt: 'Where will this fragrance accompany you most often?',
        options: {
          daily: { label: 'Effortless Daily Signature', hint: 'From morning espresso to afternoon errands' },
          work: { label: 'Atelier & Quiet Luxury', hint: 'Refined, polished, balanced presence' },
          evening: { label: 'Dinner & Candlelight', hint: 'Magnetic warmth after dusk' },
          bridal: { label: 'Wedding & Milestone', hint: 'Luminous memory-making trail' },
          cozy: { label: 'Slow Weekend & Reading', hint: 'Soft cashmere knit comfort' },
        },
      },
      season: {
        prompt: 'Which seasonal light brings out your favorite mood?',
        options: {
          spring: { label: 'Spring Blossom', hint: 'Dewy mornings and fresh florals' },
          summer: { label: 'High Summer Sun', hint: 'Mediterranean warmth & airy citrus' },
          autumn: { label: 'Golden Autumn', hint: 'Crisp leaves, amber, and soft spice' },
          winter: { label: 'Velvet Winter', hint: 'Deep woods, vanilla, and fireside silk' },
        },
      },
      trail: {
        prompt: 'How should your scent introduce itself in a room?',
        options: {
          skin_close: { label: 'Skin-Close Whisper', hint: 'Noticeable only in an embrace' },
          soft_aura: { label: 'Graceful Soft Aura', hint: 'Lingering elegance within arm’s reach' },
          statement: { label: 'Unforgettable Signature', hint: 'Turns heads cleanly down the hallway' },
        },
      },
      note: {
        prompt: 'Choose the single raw ingredient you never tire of:',
        options: {
          white_floral: { label: 'Neroli, Jasmine & Iris', hint: 'Luminous botanical elegance' },
          vanilla_tonka: { label: 'Madagascar Vanilla & Tonka', hint: 'Creamy, golden skin sweetness' },
          tea_bergamot: { label: 'Bergamot & White Tea', hint: 'Sparkling clarity & serene calm' },
          rose_lychee: { label: 'Damask Rose & Lychee', hint: 'Dewy modern femininity' },
          oud_sandalwood: { label: 'Creamy Sandalwood & Oud', hint: 'Resinous, grounded depth' },
        },
      },
    },
    catalog: {
      velvet_rose_oud: {
        name: 'Velour de Rose & Oud',
        familyLabel: 'Velvet Floral Woody',
        tagline: 'Lush Damask rose draped over smoked silk, saffron, and creamy oud.',
        topNotes: 'Lychee Spark · Pink Pepper · Saffron Thread',
        heartNotes: 'Damask Rose · Red Peony · Geranium Leaf',
        baseNotes: 'Smooth Oud · Cashmeran · Benzoin Resin',
        layeringTip: 'Mist once behind each ear and dab unscented almond balm on wrists before spraying.',
      },
      sunlit_neroli_tea: {
        name: 'Néroli & Thé Blanc',
        familyLabel: 'Luminous Citrus Musk',
        tagline: 'Morning sunlight across Mediterranean orange blossom and serene white tea.',
        topNotes: 'Calabrian Bergamot · Mandarin Zest · Petitgrain',
        heartNotes: 'Tunisian Neroli · White Tea Leaf · Jasmine Petals',
        baseNotes: 'Ambrette Seed · Sheer White Musk · Blonde Cedar',
        layeringTip: 'Spray lightly onto brushed hair ends and linen collar for an airy, lasting halo.',
      },
      madagascar_vanilla_silk: {
        name: 'Vanille Cachemire',
        familyLabel: 'Gourmand Amber Silk',
        tagline: 'Whipped bourbon vanilla bean melted into roasted tonka and warm skin musk.',
        topNotes: 'Almond Milk · Cardamom Mist · Pear Skin',
        heartNotes: 'Orchid Blossom · Heliotrope · Iris Butter',
        baseNotes: 'Madagascar Vanilla · Roasted Tonka · Warm Ambergris',
        layeringTip: 'Pair over a light vanilla body oil on collarbones to double evening warmth.',
      },
      fig_cedar_riviera: {
        name: 'Figuier de la Riviera',
        familyLabel: 'Mediterranean Green Wood',
        tagline: 'Sun-ripened wild fig and crushed green leaves anchored by dry coastal cedar.',
        topNotes: 'Crushed Fig Leaf · Green Mandarin · Sea Salt',
        heartNotes: 'Milky Fig Pulp · Neroli Bud · Cypress',
        baseNotes: 'Virginia Cedarwood · Vetiver · Mineral Musk',
        layeringTip: 'Layer with neroli hand cream so every hand gesture releases fresh coastal fig.',
      },
      cashmere_sandalwood: {
        name: 'Santal Épure',
        familyLabel: 'Quiet Luxury Woody',
        tagline: 'Creamy Mysore sandalwood, soft suede, and spiced white cardamom.',
        topNotes: 'White Cardamom · Violet Leaf · Bergamot Peel',
        heartNotes: 'Orris Root · Warm Suede · Milky Rice Steam',
        baseNotes: 'Creamy Sandalwood · Skin Musk · Tonka Bean',
        layeringTip: 'Apply to inner elbows and scarf lining for a subtle, comforting library aura.',
      },
      peony_lychee_spark: {
        name: 'Pivoine Rosée',
        familyLabel: 'Radiant Fruity Floral',
        tagline: 'Freshly cut pink peony bouquets brightened by chilled lychee and rosewater.',
        topNotes: 'Chilled Lychee · Red Currant · Bergamot',
        heartNotes: 'Pink Peony · Centifolia Rose · Magnolia',
        baseNotes: 'Silk Musk · White Cedar · Blonde Amber',
        layeringTip: 'Spritz onto damp skin after showering and lock in with rosewater mist.',
      },
      iris_suede_minimal: {
        name: 'Iris Poudré & Daïm',
        familyLabel: 'Powdery Minimalist Musk',
        tagline: 'Tailored Florentine iris powder softened by supple blush suede and clean musk.',
        topNotes: 'Aldehydes · Angelica Seed · Pear Blossom',
        heartNotes: 'Florentine Iris · Violet Petals · Rosewater',
        baseNotes: 'Blush Suede · Clean Skin Musk · White Tonka',
        layeringTip: 'Ideal office layering: one spray under a crisp shirt plus a dab on wrist pulse.',
      },
      amber_saffron_soiree: {
        name: 'Ambre Safran Nocturne',
        familyLabel: 'Opulent Spiced Amber',
        tagline: 'Golden saffron spun through dark praline, jasmine sambac, and glowing amber.',
        topNotes: 'Red Saffron · Blood Orange · Cinnamon Bark',
        heartNotes: 'Jasmine Sambac · Labdanum · Spiced Rose',
        baseNotes: 'Golden Amber · Dark Praline · Aged Patchouli',
        layeringTip: 'Apply two sprays to waist and back of knees so warmth rises gently all evening.',
      },
    },
  },
  books: {
    title: 'Literary Salon & Book Suggester',
    subtitle: 'Curated books women adore—filtered by mood and reading rhythm, each paired with a signature manicure, scent aura, and cozy beverage.',
    allMoods: 'All Moods',
    allSettings: 'Any Rhythm',
    surpriseMeBtn: 'Surprise Recommendation',
    savedShelfBtn: 'My Reading Shelf',
    allCatalogBtn: 'Browse Full Salon',
    saveToShelfBtn: 'Save to Shelf',
    savedOnShelfTag: 'On Your Shelf',
    scheduleReadingBtn: 'Schedule Cozy Reading Hour',
    applyBookBeautyBtn: 'Apply Aesthetic Nails & Lips',
    appliedBookBeautyNotice: 'Book aesthetic applied to Nail & Lip studios',
    whyLoveLabel: 'Why Women Adore It',
    ritualLabel: 'Aesthetic Reading Ritual',
    drinkLabel: 'Beverage Pairing',
    pagesLabel: 'pages',
    emptyShelf: 'Your reading shelf is empty. Save any curated book below to build your weekend stack.',
    moods: {
      elegance: 'Parisian Poise',
      calm: 'Slow Living & Calm',
      ambition: 'Creative Ambition',
      romance: 'Warmth & Love',
      fiction: 'Cinematic Fiction',
    },
    settings: {
      cafe_15: 'Café Espresso Read',
      weekend: 'Weekend Immersion',
      bedtime: 'Nightstand Ritual',
    },
    catalog: {
      parisian_chic: {
        vibeTag: 'Effortless Charm & Wit',
        whyWomenLoveIt: 'Playful, candid wisdom on embracing imperfection, timeless wardrobe essentials, and romanticizing quiet daily routines.',
        ritualPairing: 'Pair with classic Rouge or Bordeaux nails, minimal iris scent, and an open balcony window.',
        drinkPairing: 'Single-origin espresso & warm croissant',
      },
      evelyn_hugo: {
        vibeTag: 'Old-Hollywood Glamour',
        whyWomenLoveIt: 'Sweeping storytelling about ambition, hidden love, and an unforgettable icon recounting her seven marriages on her own terms.',
        ritualPairing: 'Best read with velvet saffron amber scent, 18K gold rings, and glossy crimson nails.',
        drinkPairing: 'Spiced hibiscus iced tea or sparkling rosé',
      },
      before_coffee: {
        vibeTag: 'Bittersweet Time-Travel Café',
        whyWomenLoveIt: 'Four tender stories set in a tiny Tokyo cellar café where guests revisit one precious conversation before their coffee cools.',
        ritualPairing: 'Pair with cashmere sandalwood perfume, caramel almond nails, and wool socks.',
        drinkPairing: 'Pour-over roasted coffee or hojicha latte',
      },
      everything_love: {
        vibeTag: 'Modern Sisterhood & Honesty',
        whyWomenLoveIt: 'Witty, deeply relatable reflections on friendship, heartbreaks, career chaos, and discovering that platonic love saves us.',
        ritualPairing: 'Sparkling peony lychee mist, petal blush lip gloss, and Sunday linen sheets.',
        drinkPairing: 'Oat flat white & lemon poppyseed slice',
      },
      circe: {
        vibeTag: 'Mythic Feminist Power',
        whyWomenLoveIt: 'Luminous prose following an overlooked goddess who discovers her own craft, solitude, and quiet unbreakable strength.',
        ritualPairing: 'Espresso nails, sculpted 18K hoops, and smoky damask rose resin.',
        drinkPairing: 'Chamomile honey infusion with fresh thyme',
      },
      lessons_chemistry: {
        vibeTag: 'Sharp Wit & Quiet Rebellion',
        whyWomenLoveIt: 'Unapologetically brilliant heroine turning 1960s television cooking into a quiet revolution of science and self-respect.',
        ritualPairing: 'Crisp sunlit neroli scent, rosewood mauve polish, and white gold studs.',
        drinkPairing: 'Darjeeling first flush tea',
      },
      artists_way: {
        vibeTag: 'Morning Pages & Clarity',
        whyWomenLoveIt: 'A beloved twelve-week ritual for unblocking creativity, trusting intuition, and carving guilt-free artist dates.',
        ritualPairing: 'Fresh Mediterranean fig scent, neutral satin nails, and a fountain pen.',
        drinkPairing: 'Matcha whisked warm with almond milk',
      },
      elegance_hedgehog: {
        vibeTag: 'Philosophical Parisian Gem',
        whyWomenLoveIt: 'An unexpected bond between a secret intellectual concierge and a razor-sharp girl in a quiet Parisian courtyard.',
        ritualPairing: 'Deep burgundy wine manicure, rose & oud scent, and classical piano softly playing.',
        drinkPairing: 'Earl Grey with a slice of dark chocolate',
      },
      pride_prejudice: {
        vibeTag: 'Timeless Romantic Spark',
        whyWomenLoveIt: 'Sparkling dialogue, slow-burn tension, and a fiercely independent heroine who refuses to settle without mutual respect.',
        ritualPairing: 'Sheer pearl manicure, rosewater peony fragrance, and silk pillowcases.',
        drinkPairing: 'Rosebud & vanilla white tea',
      },
      braiding_sweetgrass: {
        vibeTag: 'Botanical Gratitude & Peace',
        whyWomenLoveIt: 'Poetic essays weaving Indigenous wisdom and botany that gently slow your heartbeat after busy weeks.',
        ritualPairing: 'Green fig & cedar aura, minimalist neutral polish, and sunlit indoor plants.',
        drinkPairing: 'Fresh mint & ginger herbal tea',
      },
      tomorrow_tomorrow: {
        vibeTag: 'Art, Friendship & Resilience',
        whyWomenLoveIt: 'An immersive portrait of two creative partners building worlds together across decades of love, ego, and forgiveness.',
        ritualPairing: 'Powdery iris scent, rosewood velvet lip tint, and rain outside.',
        drinkPairing: 'Cardamom spiced chai latte',
      },
      letters_young_poet: {
        vibeTag: '15-Minute Soul Reset',
        whyWomenLoveIt: 'Ten luminous letters on patience, solitude, and living inside the questions—perfect to open between salon coats.',
        ritualPairing: 'Warm Madagascar vanilla cashmere scent and creamy ivory satin nails.',
        drinkPairing: 'Steamed vanilla rooibos before bed',
      },
    },
  },
};

export const RITUAL_TRANSLATIONS: Record<LanguageCode, RitualCopy> = {
  en: EN_RITUAL,
  fr: {
    perfume: {
      ...EN_RITUAL.perfume,
      title: 'Assistant Choix de Parfum',
      subtitle: 'Répondez à 5 questions sensorielles pour révéler votre signature olfactive—et l’accorder en un clic avec vos ongles, lèvres et bijoux.',
      quizTab: 'Quiz Olfactif',
      wardrobeTab: 'Les 8 Parfums',
      stepOf: 'Étape',
      prevStep: 'Précédent',
      resetQuiz: 'Refaire le Quiz',
      skipToResults: 'Voir le Résultat',
      matchScoreLabel: 'Affinité Olfactive',
      pyramidTitle: 'Pyramide Olfactive',
      topLabel: 'Notes de Tête',
      heartLabel: 'Notes de Cœur',
      baseLabel: 'Notes de Fond',
      metricsTitle: 'Profil de Sillage',
      longevityLabel: 'Tenue',
      sillageLabel: 'Sillage',
      warmthLabel: 'Chaleur',
      harmonyTitle: 'Accord Beauté Associé',
      harmonySubtitle: 'Un clic applique le vernis, la teinte lèvres et le métal 18K assortis dans vos studios.',
      applyHarmonyBtn: 'Appliquer l’Accord aux Studios',
      appliedHarmonyNotice: 'Ongles, Lèvres & Bijoux accordés à votre parfum',
      layeringTitle: 'Rituel de Superposition (Layering)',
      runnersUpTitle: 'Également proches de votre profil',
      saveSignatureBtn: 'Définir comme Parfum Signature',
      savedSignatureTag: 'Parfum Signature Enregistré',
      exportCardBtn: 'Exporter Fiche Parfum PNG',
      questions: {
        mood: {
          prompt: 'Quelle atmosphère vous attire le plus aujourd’hui ?',
          options: {
            clean_linen: { label: 'Lin Frais & Peau Nue', hint: 'Coton propre, iris poudré, air du matin' },
            velvet_rose: { label: 'Rose Velours & Soie', hint: 'Pétales romantiques, satin rose, élégance parisienne' },
            warm_amber: { label: 'Ambre Doré & Vanille', hint: 'Chaleur de peau, fève tonka, lueur de bougie' },
            spiced_woods: { label: 'Cachemire & Bois Calmes', hint: 'Santal crémeux, daim souple, luxe discret' },
            riviera_citrus: { label: 'Figue & Brise Riviera', hint: 'Feuille de figuier, fleur d’oranger, air marin' },
          },
        },
        occasion: {
          prompt: 'Où ce sillage vous accompagnera-t-il le plus souvent ?',
          options: {
            daily: { label: 'Signature Quotidienne', hint: 'Du café du matin jusqu’au soir' },
            work: { label: 'Bureau & Luxe Discret', hint: 'Présence soignée, pure et équilibrée' },
            evening: { label: 'Dîner & Soirée', hint: 'Sillage magnétique à la nuit tombée' },
            bridal: { label: 'Mariage & Cérémonie', hint: 'Souvenir lumineux et inoubliable' },
            cozy: { label: 'Week-end & Lecture', hint: 'Douceur cocooning en maille cachemire' },
          },
        },
        season: {
          prompt: 'Quelle lumière saisonnière vous ressemble le plus ?',
          options: {
            spring: { label: 'Printemps Fleuri', hint: 'Matins frais et pétales de rosée' },
            summer: { label: 'Soleil d’Été', hint: 'Chaleur méditerranéenne & agrumes aériens' },
            autumn: { label: 'Automne Doré', hint: 'Épices douces, figue et ambre chaud' },
            winter: { label: 'Hiver Velouté', hint: 'Bois profonds, vanille et soie d’intérieur' },
          },
        },
        trail: {
          prompt: 'Comment souhaitez-vous que votre parfum se révèle ?',
          options: {
            skin_close: { label: 'Murmure de Peau', hint: 'Intime, perceptible dans une étreinte' },
            soft_aura: { label: 'Aura Délicate', hint: 'Élégance flottante à portée de main' },
            statement: { label: 'Sillage Affirmé', hint: 'Laisse une empreinte mémorable' },
          },
        },
        note: {
          prompt: 'Choisissez la note brute dont vous ne vous lassez jamais :',
          options: {
            white_floral: { label: 'Néroli, Jasmin & Iris', hint: 'Fleur blanche lumineuse' },
            vanilla_tonka: { label: 'Vanille Bourbon & Tonka', hint: 'Douceur crémeuse et dorée' },
            tea_bergamot: { label: 'Bergamote & Thé Blanc', hint: 'Clarté sereine et fraîche' },
            rose_lychee: { label: 'Rose de Damas & Litchi', hint: 'Féminité moderne et rosée' },
            oud_sandalwood: { label: 'Santal Crémeux & Oud', hint: 'Profondeur boisée enveloppante' },
          },
        },
      },
      catalog: {
        velvet_rose_oud: {
          ...EN_RITUAL.perfume.catalog.velvet_rose_oud,
          familyLabel: 'Floral Boisé Velours',
          tagline: 'Une rose de Damas charnelle drapée de soie fumée, safran et oud crémeux.',
          topNotes: 'Éclat de Litchi · Baie Rose · Safran',
          heartNotes: 'Rose de Damas · Pivoine Rouge · Géranium',
          baseNotes: 'Oud Soyeux · Cashmeran · Benjoin',
          layeringTip: 'Vaporisez derrière chaque oreille après une touche de baume d’amande neutre sur les poignets.',
        },
        sunlit_neroli_tea: {
          ...EN_RITUAL.perfume.catalog.sunlit_neroli_tea,
          familyLabel: 'Musc Hespéridé Lumineux',
          tagline: 'Un rayon de soleil matinal sur la fleur d’oranger et un thé blanc apaisant.',
          topNotes: 'Bergamote de Calabre · Mandarine · Petitgrain',
          heartNotes: 'Néroli de Tunisie · Thé Blanc · Pétales de Jasmin',
          baseNotes: 'Graine d’Ambrette · Musc Blanc · Cèdre Blond',
          layeringTip: 'Brumisez légèrement sur les longueurs et le col en lin pour un sillage aérien.',
        },
        madagascar_vanilla_silk: {
          ...EN_RITUAL.perfume.catalog.madagascar_vanilla_silk,
          familyLabel: 'Ambré Gourmand Soyeux',
          tagline: 'Gousse de vanille fouettée fondue dans la fève tonka torréfiée et l’ambre chaud.',
          topNotes: 'Lait d’Amande · Cardamome · Poire',
          heartNotes: 'Orchidée Vanille · Héliotrope · Beurre d’Iris',
          baseNotes: 'Vanille de Madagascar · Tonka Torréfiée · Ambre Gris',
          layeringTip: 'Appliquez sur une huile corporelle neutre aux clavicules pour prolonger la tenue.',
        },
        fig_cedar_riviera: {
          ...EN_RITUAL.perfume.catalog.fig_cedar_riviera,
          familyLabel: 'Boisé Vert Méditerranéen',
          tagline: 'Figue sauvage mûrie au soleil et feuilles froissées sur un cèdre côtier sec.',
          topNotes: 'Feuille de Figuier · Mandarine Verte · Sel Marin',
          heartNotes: 'Pulpe de Figue · Bourgeon de Néroli · Cyprès',
          baseNotes: 'Cèdre de Virginie · Vétiver · Musc Minéral',
          layeringTip: 'Associez à une crème mains au néroli pour diffuser la fraîcheur à chaque geste.',
        },
        cashmere_sandalwood: {
          ...EN_RITUAL.perfume.catalog.cashmere_sandalwood,
          familyLabel: 'Boisé Luxe Discret',
          tagline: 'Santal lacté, daim souple et cardamome blanche épicée.',
          topNotes: 'Cardamome Blanche · Feuille de Violette · Bergamote',
          heartNotes: 'Racine d’Iris · Daim Chaud · Vapeur de Riz',
          baseNotes: 'Santal Crémeux · Musc de Peau · Fève Tonka',
          layeringTip: 'Vaporisez au creux des coudes et sur l’écharpe pour une aura feutrée.',
        },
        peony_lychee_spark: {
          ...EN_RITUAL.perfume.catalog.peony_lychee_spark,
          familyLabel: 'Floral Fruité Éclatant',
          tagline: 'Bouquet de pivoines roses fraîches illuminé de litchi glacé et d’eau de rose.',
          topNotes: 'Litchi Glacé · Groseille Rouge · Bergamote',
          heartNotes: 'Pivoine Rose · Rose Centifolia · Magnolia',
          baseNotes: 'Musc Soyeux · Cèdre Blanc · Ambre Blond',
          layeringTip: 'Vaporisez sur peau encore fraîche après la douche pour fixer l’éclat floral.',
        },
        iris_suede_minimal: {
          ...EN_RITUAL.perfume.catalog.iris_suede_minimal,
          familyLabel: 'Musc Poudré Minimaliste',
          tagline: 'Poudre d’iris de Florence adoucie par un daim rose poudré et un musc pur.',
          topNotes: 'Aldéhydes · Graine d’Angélique · Fleur de Poirier',
          heartNotes: 'Iris de Florence · Violette · Eau de Rose',
          baseNotes: 'Daim Poudré · Musc Propre · Tonka Blanche',
          layeringTip: 'Parfait au bureau : une brume sous une chemise blanche et une touche au poignet.',
        },
        amber_saffron_soiree: {
          ...EN_RITUAL.perfume.catalog.amber_saffron_soiree,
          familyLabel: 'Ambre Épicé Opulent',
          tagline: 'Safran rouge tissé sur praline noire, jasmin sambac et ambre flamboyant.',
          topNotes: 'Safran Rouge · Orange Sanguine · Cannelle',
          heartNotes: 'Jasmin Sambac · Labdanum · Rose Épicée',
          baseNotes: 'Ambre Doré · Praline Noire · Patchouli Vieilli',
          layeringTip: 'Appliquez deux touches sur la taille et les poignets pour un rayonnement du soir.',
        },
      },
    },
    books: {
      ...EN_RITUAL.books,
      title: 'Salon Littéraire & Suggestions Livres',
      subtitle: 'Des lectures adorées des femmes, filtrées selon votre humeur, avec un rituel beauté complet (manucure, parfum et boisson).',
      allMoods: 'Toutes les Humeurs',
      allSettings: 'Tout Rythme',
      surpriseMeBtn: 'Suggestion Surprise',
      savedShelfBtn: 'Ma Pile à Lire',
      allCatalogBtn: 'Tout le Salon',
      saveToShelfBtn: 'Ajouter à ma Pile',
      savedOnShelfTag: 'Dans votre Pile',
      scheduleReadingBtn: 'Planifier un Moment Lecture',
      applyBookBeautyBtn: 'Appliquer ce Look Beauté',
      appliedBookBeautyNotice: 'Look ongles & lèvres appliqué depuis le livre',
      whyLoveLabel: 'Pourquoi on l’adore',
      ritualLabel: 'Rituel Lecture & Beauté',
      drinkLabel: 'Accord Boisson',
      pagesLabel: 'pages',
      emptyShelf: 'Votre pile à lire est vide. Ajoutez vos coups de cœur pour les retrouver ici.',
      moods: {
        elegance: 'Allure Parisienne',
        calm: 'Slow Life & Calme',
        ambition: 'Élan Créatif',
        romance: 'Amour & Tendresse',
        fiction: 'Cinéma Littéraire',
      },
      settings: {
        cafe_15: 'Pause Café',
        weekend: 'Week-end Cocooning',
        bedtime: 'Rituel du Soir',
      },
      catalog: {
        parisian_chic: {
          vibeTag: 'Charme & Esprit Libre',
          whyWomenLoveIt: 'Un regard pétillant et complice sur l’élégance imparfaite, les essentiels du vestiaire et l’art d’embellir le quotidien.',
          ritualPairing: 'Vernis Rouge Couture, parfum Iris Poudré et fenêtre ouverte le matin.',
          drinkPairing: 'Expresso serré & croissant tiède',
        },
        evelyn_hugo: {
          vibeTag: 'Glamour Hollywoodien',
          whyWomenLoveIt: 'Une fresque captivante sur l’ambition, l’amour secret et une icône fascinante qui raconte ses sept mariages sans filtre.',
          ritualPairing: 'Ambre Safran, bagues en or 18K et ongles rouge laqué brillant.',
          drinkPairing: 'Thé glacé à l’hibiscus ou pétillant rosé',
        },
        before_coffee: {
          vibeTag: 'Café Hors du Temps',
          whyWomenLoveIt: 'Quatre histoires touchantes dans un petit café de Tokyo où l’on revit un dialogue précieux avant que la tasse ne refroidisse.',
          ritualPairing: 'Santal Épure, vernis caramel amande et pull doux.',
          drinkPairing: 'Café filtre doux ou hojicha latte',
        },
        everything_love: {
          vibeTag: 'Sororité & Sincérité',
          whyWomenLoveIt: 'Un récit drôle et bouleversant sur les grandes amitiés féminines, la vingtaine et l’amour sous toutes ses formes.',
          ritualPairing: 'Pivoine Rosée, gloss pétale et draps en lin le dimanche matin.',
          drinkPairing: 'Flat white avoine & cake au citron',
        },
        circe: {
          vibeTag: 'Puissance Mythologique',
          whyWomenLoveIt: 'Une prose envoûtante qui suit une déesse solitaire apprivoisant sa magie, sa liberté et sa force tranquille.',
          ritualPairing: 'Vernis espresso profond, créoles en or 18K et rose fumée.',
          drinkPairing: 'Infusion camomille, miel & thym frais',
        },
        lessons_chemistry: {
          vibeTag: 'Esprit Vif & Indépendance',
          whyWomenLoveIt: 'Une héroïne brillante et irrésistible qui transforme une émission culinaire des années 60 en manifeste de liberté.',
          ritualPairing: 'Néroli lumineux, vernis bois de rose et puces en or blanc.',
          drinkPairing: 'Thé Darjeeling première récolte',
        },
        artists_way: {
          vibeTag: 'Clarté & Créativité',
          whyWomenLoveIt: 'La méthode culte des pages du matin pour réveiller votre créativité et vous offrir du temps rien qu’à vous.',
          ritualPairing: 'Figuier Riviera, ongles nude satinés et stylo plume.',
          drinkPairing: 'Matcha fouetté au lait d’amande',
        },
        elegance_hedgehog: {
          vibeTag: 'Pépite Parisienne',
          whyWomenLoveIt: 'La rencontre inattendue entre une concierge secrètement érudite et une jeune fille brillante dans un immeuble parisien.',
          ritualPairing: 'Manucure bordeaux profond, parfum Rose & Oud et piano classique.',
          drinkPairing: 'Earl Grey & carré de chocolat noir',
        },
        pride_prejudice: {
          vibeTag: 'Romance Classique Éternelle',
          whyWomenLoveIt: 'Des réparties étincelantes et une héroïne fière qui refuse tout compromis sans respect ni passion véritable.',
          ritualPairing: 'Nacre nacrée sur les ongles, parfum Pivoine et taie en soie.',
          drinkPairing: 'Thé blanc aux boutons de rose',
        },
        braiding_sweetgrass: {
          vibeTag: 'Sérénité Végétale',
          whyWomenLoveIt: 'Des essais poétiques mêlant botanique et sagesse ancestrale pour ralentir le rythme après une semaine intense.',
          ritualPairing: 'Figuier & cèdre, manucure naturelle et plantes baignées de lumière.',
          drinkPairing: 'Infusion menthe fraîche & gingembre',
        },
        tomorrow_tomorrow: {
          vibeTag: 'Art, Amitié & Temps',
          whyWomenLoveIt: 'Le portrait vibrant de deux âmes créatives qui traversent décennies, succès et blessures entre amitié et création.',
          ritualPairing: 'Iris minimaliste, lèvres bois de rose et pluie douce à la fenêtre.',
          drinkPairing: 'Chai latte à la cardamome',
        },
        letters_young_poet: {
          vibeTag: 'Pause Spirituelle 15 min',
          whyWomenLoveIt: 'Dix lettres lumineuses sur la patience et la beauté intérieure—idéales à lire pendant que votre vernis sèche.',
          ritualPairing: 'Vanille Cachemire et ongles ivoire satiné.',
          drinkPairing: 'Rooibos à la vanille avant de dormir',
        },
      },
    },
  },
  es: {
    ...EN_RITUAL,
    perfume: {
      ...EN_RITUAL.perfume,
      title: 'Asistente de Perfume por Quiz',
      subtitle: 'Responde 5 preguntas sensoriales para descubrir tu firma olfativa—combinada en un toque con tus uñas, labios y joyería 18K.',
      quizTab: 'Quiz Olfativo',
      wardrobeTab: 'Los 8 Perfumes',
      stepOf: 'Paso',
      prevStep: 'Anterior',
      resetQuiz: 'Repetir Quiz',
      skipToResults: 'Ver Resultado',
      matchScoreLabel: 'Afinidad Olfativa',
      pyramidTitle: 'Pirámide Olfativa',
      topLabel: 'Salida',
      heartLabel: 'Corazón',
      baseLabel: 'Fondo',
      metricsTitle: 'Perfil de Estela',
      longevityLabel: 'Duración',
      sillageLabel: 'Estela',
      warmthLabel: 'Calidez',
      harmonyTitle: 'Armonía de Belleza Combinada',
      harmonySubtitle: 'Un toque sincroniza el esmalte, labial y metal 18K ideales en tus estudios.',
      applyHarmonyBtn: 'Aplicar Combinación al Estudio',
      appliedHarmonyNotice: 'Uñas, Labios y Joyas sincronizados con tu aroma',
      layeringTitle: 'Ritual de Superposición (Layering)',
      runnersUpTitle: 'También muy afines a tus respuestas',
      saveSignatureBtn: 'Guardar como Perfume Firma',
      savedSignatureTag: 'Perfume Firma Guardado',
      exportCardBtn: 'Exportar Ficha Aroma PNG',
    },
    books: {
      ...EN_RITUAL.books,
      title: 'Salón Literario y Sugerencias',
      subtitle: 'Libros icónicos elegidos por mujeres según su estado de ánimo, cada uno con su ritual de manicura, perfume y bebida.',
      allMoods: 'Todos los Ánimos',
      allSettings: 'Cualquier Ritmo',
      surpriseMeBtn: 'Sorpréndeme',
      savedShelfBtn: 'Mi Estantería',
      allCatalogBtn: 'Ver Todos',
      saveToShelfBtn: 'Guardar Libro',
      savedOnShelfTag: 'En tu Estantería',
      scheduleReadingBtn: 'Agendar Hora de Lectura',
      applyBookBeautyBtn: 'Aplicar Look del Libro',
      appliedBookBeautyNotice: 'Uñas y labios armonizados con el libro',
      whyLoveLabel: 'Por qué enamora',
      ritualLabel: 'Ritual Estético de Lectura',
      drinkLabel: 'Bebida Ideal',
      pagesLabel: 'páginas',
      moods: {
        elegance: 'Estilo y Encanto',
        calm: 'Calma y Slow Living',
        ambition: 'Impulso Creativo',
        romance: 'Amor y Ternura',
        fiction: 'Ficción Cinematográfica',
      },
      settings: {
        cafe_15: 'Pausa Café',
        weekend: 'Fin de Semana',
        bedtime: 'Ritual Nocturno',
      },
    },
  },
  de: {
    ...EN_RITUAL,
    perfume: {
      ...EN_RITUAL.perfume,
      title: 'Parfum-Berater per Quiz',
      subtitle: 'Beantworten Sie 5 sinnliche Fragen für Ihren Signaturduft—inklusive passendem Nagellack, Lippenstift und 18K-Schmuck.',
      quizTab: 'Duft-Quiz',
      wardrobeTab: 'Alle 8 Düfte',
      stepOf: 'Schritt',
      prevStep: 'Zurück',
      resetQuiz: 'Quiz neu starten',
      skipToResults: 'Ergebnis zeigen',
      matchScoreLabel: 'Duft-Harmonie',
      pyramidTitle: 'Duftpyramide',
      topLabel: 'Kopfnote',
      heartLabel: 'Herznote',
      baseLabel: 'Basisnote',
      metricsTitle: 'Aura-Profil',
      longevityLabel: 'Haltbarkeit',
      sillageLabel: 'Sillage',
      warmthLabel: 'Wärme',
      harmonyTitle: 'Abgestimmtes Beauty-Pairing',
      harmonySubtitle: 'Ein Klick überträgt Nagelfarbe, Lippen-Finish und 18K-Metall in Ihre Studios.',
      applyHarmonyBtn: 'Duft-Look in Studios anwenden',
      appliedHarmonyNotice: 'Nägel, Lippen & Schmuck auf Ihren Duft abgestimmt',
      layeringTitle: 'Atelier Layering-Ritual',
      runnersUpTitle: 'Ebenfalls sehr passend für Sie',
      saveSignatureBtn: 'Als Signaturduft speichern',
      savedSignatureTag: 'Signaturduft gespeichert',
      exportCardBtn: 'Duft-Karte als PNG',
    },
    books: {
      ...EN_RITUAL.books,
      title: 'Literatur-Salon & Buch-Kurator',
      subtitle: 'Kuratierte Lieblingsbücher nach Stimmung und Leserythmus—inklusive Maniküre-, Duft- und Getränkeempfehlung.',
      allMoods: 'Alle Stimmungen',
      allSettings: 'Jedes Tempo',
      surpriseMeBtn: 'Überraschungs-Tipp',
      savedShelfBtn: 'Mein Bücherregal',
      allCatalogBtn: 'Alle Bücher',
      saveToShelfBtn: 'Merken',
      savedOnShelfTag: 'Im Regal',
      scheduleReadingBtn: 'Lesezeit im Planer eintragen',
      applyBookBeautyBtn: 'Buch-Ästhetik anwenden',
      appliedBookBeautyNotice: 'Nägel & Lippen passend zum Buch gewählt',
      whyLoveLabel: 'Warum Frauen es lieben',
      ritualLabel: 'Schönheits- & Leseritual',
      drinkLabel: 'Getränke-Tipp',
      pagesLabel: 'Seiten',
      moods: {
        elegance: 'Pariser Stil',
        calm: 'Slow Living & Ruhe',
        ambition: 'Kreative Stärke',
        romance: 'Liebe & Wärme',
        fiction: 'Großes Kopfkino',
      },
      settings: {
        cafe_15: 'Café-Auszeit',
        weekend: 'Wochenend-Lektüre',
        bedtime: 'Abendritual',
      },
    },
  },
  it: {
    ...EN_RITUAL,
    perfume: {
      ...EN_RITUAL.perfume,
      title: 'Consulente Profumo con Quiz',
      subtitle: 'Rispondi a 5 domande sensoriali per scoprire la tua firma olfattiva—abbinata con un clic a smalto, labbra e gioielli 18K.',
      quizTab: 'Quiz Olfattivo',
      wardrobeTab: 'Tutti gli 8 Profumi',
      stepOf: 'Passo',
      prevStep: 'Indietro',
      resetQuiz: 'Ripeti Quiz',
      skipToResults: 'Vedi Risultato',
      matchScoreLabel: 'Armonia Olfattiva',
      pyramidTitle: 'Piramide Olfattiva',
      topLabel: 'Note di Testa',
      heartLabel: 'Note di Cuore',
      baseLabel: 'Note di Fondo',
      metricsTitle: 'Profilo Scia',
      longevityLabel: 'Persistenza',
      sillageLabel: 'Scia',
      warmthLabel: 'Calore',
      harmonyTitle: 'Abbinamento Beauty Coordinato',
      harmonySubtitle: 'Un tocco applica smalto, rossetto e metallo 18K ideali nei tuoi studi.',
      applyHarmonyBtn: 'Applica Abbinamento agli Studi',
      appliedHarmonyNotice: 'Unghie, Labbra & Gioielli sincronizzati con il profumo',
      layeringTitle: 'Rituale Layering Atelier',
      runnersUpTitle: 'Molto affini alle tue scelte',
      saveSignatureBtn: 'Salva come Profumo Firma',
      savedSignatureTag: 'Profumo Firma Salvato',
      exportCardBtn: 'Esporta Scheda Profumo PNG',
    },
    books: {
      ...EN_RITUAL.books,
      title: 'Salotto Letterario & Consigli Libri',
      subtitle: 'Letture amate dalle donne filtrate per stato d’animo, ciascuna con il suo rituale di manicure, profumo e bevanda.',
      allMoods: 'Tutti gli Umori',
      allSettings: 'Ogni Ritmo',
      surpriseMeBtn: 'Consiglio a Sorpresa',
      savedShelfBtn: 'I Miei Libri',
      allCatalogBtn: 'Tutto il Salotto',
      saveToShelfBtn: 'Salva in Libreria',
      savedOnShelfTag: 'In Libreria',
      scheduleReadingBtn: 'Pianifica Ora di Lettura',
      applyBookBeautyBtn: 'Applica Look del Libro',
      appliedBookBeautyNotice: 'Unghie & labbra abbinate al libro',
      whyLoveLabel: 'Perché conquista',
      ritualLabel: 'Rituale Lettura & Beauty',
      drinkLabel: 'Abbinamento Tazza',
      pagesLabel: 'pagine',
      moods: {
        elegance: 'Eleganza Parigina',
        calm: 'Slow Living & Calma',
        ambition: 'Slancio Creativo',
        romance: 'Amore & Tenerezza',
        fiction: 'Narrativa Intensa',
      },
      settings: {
        cafe_15: 'Pausa Caffè',
        weekend: 'Weekend Rilassante',
        bedtime: 'Rituale Serale',
      },
    },
  },
  ar: {
    perfume: {
      title: 'مستشارة اختيار العطر بالاختبار',
      subtitle: 'أجيبي عن 5 أسئلة حسية لاكتشاف عطرك المثالي—مع تنسيقه بلمسة واحدة مع طلاء الأظافر وأحمر الشفاه ومجوهرات 18K.',
      quizTab: 'اختبار العطر',
      wardrobeTab: 'العطور الثمانية',
      stepOf: 'الخطوة',
      prevStep: 'السابق',
      resetQuiz: 'إعادة الاختبار',
      skipToResults: 'عرض النتيجة الآن',
      matchScoreLabel: 'نسبة التوافق العطري',
      pyramidTitle: 'الهرم العطري',
      topLabel: 'افتتاحية العطر',
      heartLabel: 'قلب العطر',
      baseLabel: 'قاعدة العطر',
      metricsTitle: 'بصمة الفوحان',
      longevityLabel: 'الثبات',
      sillageLabel: 'الفوحان',
      warmthLabel: 'الدفء',
      harmonyTitle: 'التناغم الجمالي المقترح',
      harmonySubtitle: 'لمسة واحدة تطبّق طلاء الأظافر والشفاه والمعدن الملائم لعطرك داخل الاستوديوهات.',
      applyHarmonyBtn: 'تطبيق تنسيق العطر على الاستوديوهات',
      appliedHarmonyNotice: 'تمت مزامنة الأظافر والشفاه والمجوهرات مع عطرك',
      layeringTitle: 'سرّ التطيب وطبقات العطر (Layering)',
      runnersUpTitle: 'خيارات عطرية قريبة من ذوقك أيضاً',
      saveSignatureBtn: 'حفظ كعطري المميز',
      savedSignatureTag: 'تم حفظ عطرك المميز',
      exportCardBtn: 'تصدير بطاقة العطر PNG',
      questions: {
        mood: {
          prompt: 'أي أجواء تشعرين أنها تعكس جاذبيتك اليوم؟',
          options: {
            clean_linen: { label: 'كتان مشمس ونقاء البشرة', hint: 'قطن ناعم، سوسن بودري وهواء الصباح' },
            velvet_rose: { label: 'ورد مخملي وحرير', hint: 'بتلات رومانسية، ساتان وأناقة باريسية' },
            warm_amber: { label: 'عنبر دافئ وفانيليا', hint: 'دفء ذهبي، تونكا محمصة وإضاءة هادئة' },
            spiced_woods: { label: 'كشمير وأخشاب هادئة', hint: 'خشب صندل كريمي وفخامة متزنة' },
            riviera_citrus: { label: 'تين الريفييرا ونسيم البحر', hint: 'ورق تين طازج، زهر برتقال وانتعاش' },
          },
        },
        occasion: {
          prompt: 'أين سيرافقك هذا العطر غالباً؟',
          options: {
            daily: { label: 'بصمة يومية أنيقة', hint: 'من قهوة الصباح حتى نهاية اليوم' },
            work: { label: 'العمل والفخامة الهادئة', hint: 'حضور راقٍ ومتوازن يترك أثراً لطيفاً' },
            evening: { label: 'عشاء وسهرات المساء', hint: 'دفء ساحر وجاذبية بعد الغروب' },
            bridal: { label: 'زفاف ومناسبات خاصة', hint: 'هالة مضيئة تصنع الذكريات' },
            cozy: { label: 'عطلة هادئة ووقت قراءة', hint: 'نعومة مريحة تشبه الكشمير' },
          },
        },
        season: {
          prompt: 'أي فصل يعبر عن مزاجك الأجمل؟',
          options: {
            spring: { label: 'ربيع مزهر', hint: 'صباح ندي وأزهار متفتحة' },
            summer: { label: 'صيف مشرق', hint: 'دفء متوسطي وحمضيات منعشة' },
            autumn: { label: 'خريف ذهبي', hint: 'عنبر ناعم وتوابل دافئة' },
            winter: { label: 'شتاء مخملي', hint: 'أخشاب عميقة وفانيليا فاخرة' },
          },
        },
        trail: {
          prompt: 'كيف تحبين أن يترك عطركِ أثره؟',
          options: {
            skin_close: { label: 'همسة قريبة من البشرة', hint: 'ناعم وخاص يلاحظ عن قرب' },
            soft_aura: { label: 'هالة ناعمة وأنيقة', hint: 'تنساب برقة من حولك' },
            statement: { label: 'حضور لافت لا يُنسى', hint: 'فوحان واثق يملأ المكان بأناقة' },
          },
        },
        note: {
          prompt: 'اختاري النوتة العطرية التي لا تملّين منها أبداً:',
          options: {
            white_floral: { label: 'النيرولي والياسمين والسوسن', hint: 'أناقة زهرية مشرقة' },
            vanilla_tonka: { label: 'فانيليا مدغشقر والتونكا', hint: 'حلاوة كريمية دافئة' },
            tea_bergamot: { label: 'البرغموت والشاي الأبيض', hint: 'نقاء هادئ وإشراقة' },
            rose_lychee: { label: 'الورد الدمشقي والليتشي', hint: 'أنوثة عصرية ندية' },
            oud_sandalwood: { label: 'خشب الصندل والعود الناعم', hint: 'عمق خشبي ثابت' },
          },
        },
      },
      catalog: {
        velvet_rose_oud: {
          name: 'مخمل الورد والعود',
          familyLabel: 'زهري خشبي مخملي',
          tagline: 'ورد دمشقي غني منسوج فوق الحرير المدخن والزعفران والعود الكريمي.',
          topNotes: 'ليتشي متلألئ · فلفل وردي · زعفران',
          heartNotes: 'ورد دمشقي · فاونيا حمراء · إبرة الراعي',
          baseNotes: 'عود ناعم · كشميران · راتنج الجاوي',
          layeringTip: 'رشّة خلف الأذن مع لمسة مرطب لوز غير معطر على المعصمين لتعزيز الثبات.',
        },
        sunlit_neroli_tea: {
          name: 'نيرولي وشاي أبيض',
          familyLabel: 'حمضي مسكي مشرق',
          tagline: 'أشعة شمس صباحية فوق زهر البرتقال المتوسطي وأوراق الشاي الأبيض الهادئ.',
          topNotes: 'برغموت كالابريا · يوسفي · بيتيت غرين',
          heartNotes: 'نيرولي تونسي · شاي أبيض · بتلات الياسمين',
          baseNotes: 'بذور الأمبريت · مسك أبيض صافي · أرز أشقر',
          layeringTip: 'رشّة خفيفة على أطراف الشعر وياقة الكتان لهالة منعشة طوال اليوم.',
        },
        madagascar_vanilla_silk: {
          name: 'فانيليا الكشمير',
          familyLabel: 'عنبر فانيليا حريري',
          tagline: 'فانيليا مدغشقر الدافئة ممزوجة بالتونكا المحمصة ومسك البشرة الناعم.',
          topNotes: 'حليب اللوز · هيل ناعم · كمثرى',
          heartNotes: 'زهرة الأوركيد · هليوتروب · زبدة السوسن',
          baseNotes: 'فانيليا مدغشقر · تونكا محمصة · عنبر دافئ',
          layeringTip: 'ضعيه فوق قطرة زيت فانيليا خفيف على عظمة الترقوة لمضاعفة الدفء المسائي.',
        },
        fig_cedar_riviera: {
          name: 'تين الريفييرا والأرز',
          familyLabel: 'أخضر متوسطي خشبي',
          tagline: 'تين بري ناضج وأوراق خضراء طازجة تستند إلى خشب الأرز الساحلي الجاف.',
          topNotes: 'ورق التين · يوسفي أخضر · نسيم البحر',
          heartNotes: 'لب التين · برعم النيرولي · سرو',
          baseNotes: 'خشب الأرز · نجيل الهند · مسك معدني',
          layeringTip: 'نسّقيه مع كريم يدين بزهر البرتقال لينتشر العبير مع كل حركة يد.',
        },
        cashmere_sandalwood: {
          name: 'صندل إيبور',
          familyLabel: 'خشبي فاخر وهادئ',
          tagline: 'خشب صندل كريمي ناعم وجلد سويدي رقيق مع هيل أبيض.',
          topNotes: 'هيل أبيض · ورق البنفسج · قشر البرغموت',
          heartNotes: 'جذور السوسن · سويد دافئ · بخار الأرز',
          baseNotes: 'صندل كريمي · مسك البشرة · حبوب التونكا',
          layeringTip: 'مثالي على المرفقين ووشاح الكشمير لهالة راقية وهادئة.',
        },
        peony_lychee_spark: {
          name: 'فاونيا وماء الورد',
          familyLabel: 'زهري فاكهي مشرق',
          tagline: 'باقة فاونيا وردية ندية تضيئها نفحات الليتشي المثلج وماء الورد.',
          topNotes: 'ليتشي بارد · عنب أحمر · برغموت',
          heartNotes: 'فاونيا وردية · ورد سنتيفوليا · ماغنوليا',
          baseNotes: 'مسك حريري · أرز أبيض · عنبر ناعم',
          layeringTip: 'رشّيه بعد الاستحمام مباشرة فوق البشرة الرطبة لتثبيت إشراقته الزهرية.',
        },
        iris_suede_minimal: {
          name: 'سوسن بودري وسويد',
          familyLabel: 'مسك بودري ناعم',
          tagline: 'بودرة السوسن الفلورنسي الأنيق تلتقي بجلد السويد الناعم والمسك النظيف.',
          topNotes: 'ألدهيدات ناعمة · حشيشة الملاك · زهر الكمثرى',
          heartNotes: 'سوسن فلورنسي · بنفسج · ماء الورد',
          baseNotes: 'سويد وردي · مسك نقي · تونكا بيضاء',
          layeringTip: 'اختيار مثالي للعمل: رشّة تحت القميص وأخرى خفيفة على المعصم.',
        },
        amber_saffron_soiree: {
          name: 'عنبر وزعفران المساء',
          familyLabel: 'عنبر متبل فاخر',
          tagline: 'خيوط الزعفران الأحمر الذهبية فوق البرالين الداكن والياسمين والعنبر الساحر.',
          topNotes: 'زعفران أحمر · برتقال دموي · قرفة',
          heartNotes: 'ياسمين سامباك · لابدانوم · ورد متبل',
          baseNotes: 'عنبر ذهبي · برالين داكن · باتشولي معتق',
          layeringTip: 'تطبيق رشّتين على الخصر والمعصمين يرفع الدفء العطري طوال الأمسية.',
        },
      },
    },
    books: {
      title: 'الصالون الأدبي ومقترح الكتب',
      subtitle: 'مختارات كتب عالمية تحبها النساء حسب المزاج ووقت القراءة—مع تنسيق طلاء الأظافر والعطر والمشروب المثالي مع كل كتاب.',
      allMoods: 'كل الأمزجة',
      allSettings: 'كل الأوقات',
      surpriseMeBtn: 'اقترحي لي كتاباً',
      savedShelfBtn: 'رفّ القراءة الخاص بي',
      allCatalogBtn: 'تصفح كل الكتب',
      saveToShelfBtn: 'حفظ في الرفّ',
      savedOnShelfTag: 'في رفّكِ',
      scheduleReadingBtn: 'جدولة ساعة قراءة هادئة',
      applyBookBeautyBtn: 'تطبيق إطلالة الكتاب',
      appliedBookBeautyNotice: 'تم تنسيق الأظافر والشفاه مع أجواء الكتاب',
      whyLoveLabel: 'لماذا تعشقه القارئات',
      ritualLabel: 'طقس القراءة والجمال',
      drinkLabel: 'المشروب المرافق',
      pagesLabel: 'صفحة',
      emptyShelf: 'رفّ القراءة فارغ حالياً. احفظي أي كتاب من القائمة لتجهيز قراءات عطلة الأسبوع.',
      moods: {
        elegance: 'أناقة باريسية',
        calm: 'هدوء وتأمل',
        ambition: 'شغف وإلهام',
        romance: 'دفء وحب',
        fiction: 'روايات ساحرة',
      },
      settings: {
        cafe_15: 'جلسة قهوة سريعة',
        weekend: 'قراءة عطلة الأسبوع',
        bedtime: 'طقس ما قبل النوم',
      },
      catalog: {
        parisian_chic: {
          vibeTag: 'جاذبية وذكاء أنثوي',
          whyWomenLoveIt: 'نظرة ذكية وممتعة عن الأناقة غير المتكلفة وتفاصيل الخزانة الخالدة والاحتفاء بالروتين اليومي البسيط.',
          ritualPairing: 'نسّقيه مع طلاء أحمر كلاسيكي وعطر السوسن البودري.',
          drinkPairing: 'إسبريسو طازج وكرواسون دافئ',
        },
        evelyn_hugo: {
          vibeTag: 'سحر هوليوود الكلاسيكي',
          whyWomenLoveIt: 'رواية آسرة عن الطموح والحب السري ونجمة خالدة تروي قصة زيجاتها السبع بشجاعة وصدق.',
          ritualPairing: 'عطر العنبر والزعفران، خواتم ذهب 18K وطلاء قرمزي لامع.',
          drinkPairing: 'شاي الكركديه المثلج أو مشروب ورد فوار',
        },
        before_coffee: {
          vibeTag: 'مقهى السفر عبر الزمن',
          whyWomenLoveIt: 'أربع حكايات دافئة في مقهى صغير بطوكيو يمنح زواره فرصة للقاء أخير قبل أن تبرد القهوة.',
          ritualPairing: 'عطر خشب الصندل، طلاء كراميل لوزي وسترة دافئة.',
          drinkPairing: 'قهوة مقطرة أو هوجيتشا لاتيه',
        },
        everything_love: {
          vibeTag: 'صداقة النساء وصدق المشاعر',
          whyWomenLoveIt: 'مذكرات دافئة وطريفة عن الصداقة النسائية والنضج وكيف ينقذنا الحب الصادق بين الصديقات.',
          ritualPairing: 'رذاذ الفاونيا والليتشي، غلوس وردي ناعم وملاءات كتان.',
          drinkPairing: 'فلات وايت بالشوفان وكيكة الليمون',
        },
        circe: {
          vibeTag: 'قوة أسطورية أنثوية',
          whyWomenLoveIt: 'سرد أدبي شاعري يتتبع بطلة تجد صوتها الخاص وحريتها وقدرتها على البناء في عزلتها الهادئة.',
          ritualPairing: 'طلاء إسبريسو داكن، أقراط ذهب 18K وورد دمشقي مدخن.',
          drinkPairing: 'منقوع البابونج بالعسل والزعتر',
        },
        lessons_chemistry: {
          vibeTag: 'ذكاء لامع واستقلالية',
          whyWomenLoveIt: 'بطلة استثنائية تحوّل برنامج طبخ في الستينيات إلى ثورة هادئة في العلم والثقة بالنفس.',
          ritualPairing: 'نيرولي مشرق، طلاء خشب الورد وأقراط ذهب أبيض.',
          drinkPairing: 'شاي دارجيلنغ خفيف',
        },
        artists_way: {
          vibeTag: 'صفحات الصباح والإبداع',
          whyWomenLoveIt: 'الكتاب الأشهر لاستعادة الإلهام الإبداعي وتخصيص وقت ممتع لذاتكِ بعيداً عن ضغوط اليوم.',
          ritualPairing: 'عطر التين المنعش، أظافر نيود ساتان وقلم حبر أنيق.',
          drinkPairing: 'ماتشا دافئة بحليب اللوز',
        },
        elegance_hedgehog: {
          vibeTag: 'جوهرة أدبية باريسية',
          whyWomenLoveIt: 'صداقة عميقة غير متوقعة بين بوابة مبنى باريسي مثقفة بالسر وفتاة شديدة الذكاء.',
          ritualPairing: 'طلاء عنابي عميق وعطر الورد والعود على أنغام بيانو هادئ.',
          drinkPairing: 'شاي إيرل غراي مع قطعة شوكولاتة داكنة',
        },
        pride_prejudice: {
          vibeTag: 'رومانسية كلاسيكية خالدة',
          whyWomenLoveIt: 'حوارات ذكية وجاذبية متصاعدة لبطلة واثقة ترفض التنازل عن الاحترام المتبادل والحب الحقيقي.',
          ritualPairing: 'أظافر لؤلؤية ناعمة وعطر الفاونيا مع وسائد حريرية.',
          drinkPairing: 'شاي أبيض ببراعم الورد والفانيليا',
        },
        braiding_sweetgrass: {
          vibeTag: 'سكينة الطبيعة والامتنان',
          whyWomenLoveIt: 'تأملات نباتية وإنسانية شاعرية تبطئ إيقاع القلب وتمنحكِ سلاماً عميقاً في نهاية الأسبوع.',
          ritualPairing: 'عطر التين والأرز وأظافر ناعمة بجانب نباتات المنزل.',
          drinkPairing: 'شاي النعناع الطازج والزنجبيل',
        },
        tomorrow_tomorrow: {
          vibeTag: 'الفن والصداقة والزمن',
          whyWomenLoveIt: 'رحلة إبداعية وإنسانية عميقة عبر عقود من الطموح والمنافسة والغفران بين شريكين مبدعين.',
          ritualPairing: 'عطر السوسن، أحمر شفاه خشب الورد وأجواء ماطرة.',
          drinkPairing: 'شاي تشاي بالهيل والتوابل',
        },
        letters_young_poet: {
          vibeTag: 'استراحة روحية في 15 دقيقة',
          whyWomenLoveIt: 'عشر رسائل مضيئة عن الصبر والتأمل—مثالية لتفتحينها بينما يجف طلاء أظافرك.',
          ritualPairing: 'فانيليا الكشمير وطلاء عاجي ناعم.',
          drinkPairing: 'شاي رويبوس بالفانيليا قبل النوم',
        },
      },
    },
  },
};
