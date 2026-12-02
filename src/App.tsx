import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BellRing,
  BookOpen,
  BookmarkCheck,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clock,
  Crown,
  Droplets,
  Eye,
  Footprints,
  Gem,
  Globe,
  Layers,
  LayoutGrid,
  Menu,
  Palette,
  Receipt,
  RefreshCw,
  Ruler,
  Scissors,
  ShieldCheck,
  Smile,
  Sparkles,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { ConsentBanner } from './components/ConsentBanner';
import type { LegalSlug } from './components/LegalPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StudioSkeleton } from './components/StudioSkeleton';
import {
  DEFAULT_BEAUTY_PROFILE,
  INITIAL_EYE_STATE,
  INITIAL_HAIR_STATE,
  INITIAL_JEWELRY_STATE,
  INITIAL_LIPS_STATE,
  SKIN_UNDERTONE_TO_TONE_ID,
} from './data/beautyCatalogs';
import { DEFAULT_NAIL } from './data/catalog';
import { loadLocaleBundle, LocaleBundle } from './i18n';
import { LANGUAGE_META } from './i18n/translations';
import { ADMIN_EMAIL, isAdminAccount, PublicSiteSettings } from './services/adminService';
import { Analytics } from './services/analytics';
import { ConsentPreferences, ConsentService, needsConsentBanner } from './services/consentService';
import {
  BeautyVaultService,
  FREE_LOOKBOOK_LIMIT,
  FREE_SESSIONS_LIMIT,
  getSessionsWithin24Hours,
} from './services/beautyVaultService';
import { StripeService } from './services/stripeService';
import { DEFAULT_PRESSON_PROFILE, SupabaseService, VerifiedTestimonial } from './services/supabaseService';
import { track } from './services/track';
import { FeatureUsageMap, getFeatureLimit, UsageTracker } from './services/usageTracker';
import {
  BeautyProfile,
  BeautySessionItem,
  BrandShade,
  CroppedZoneKey,
  CurrencyCode,
  EyeState,
  FingerId,
  FinishType,
  HairState,
  JewelryMetal,
  JewelryState,
  LanguageCode,
  LipFinish,
  LipsState,
  LookbookItem,
  LookOccasion,
  MoodboardPreset,
  NailDesign,
  NailEventItem,
  NailLength,
  NailShape,
  PressOnProfile,
  ProFeatureKey,
  SavedDesign,
  StudioDomainId,
  StudioState,
  StudioToolId,
  ToeId,
  UserCustomCanvases,
  UserSession,
} from './types/studio';
import { CURRENCIES } from './utils/currency';
import { triggerTactile } from './utils/haptics';

const LandingPage = lazy(() => import('./components/LandingPage').then((m) => ({ default: m.LandingPage })));
const LegalPage = lazy(() => import('./components/LegalPage').then((m) => ({ default: m.LegalPage })));
const BeautyVaultHub = lazy(() => import('./components/BeautyVaultHub').then((m) => ({ default: m.BeautyVaultHub })));
const NailCanvas = lazy(() => import('./components/NailCanvas').then((m) => ({ default: m.NailCanvas })));
const JewelryStudio = lazy(() => import('./components/studios/JewelryStudio').then((m) => ({ default: m.JewelryStudio })));
const HairStudio = lazy(() => import('./components/studios/HairStudio').then((m) => ({ default: m.HairStudio })));
const LipsStudio = lazy(() => import('./components/studios/LipsStudio').then((m) => ({ default: m.LipsStudio })));
const EyeStudio = lazy(() => import('./components/studios/EyeStudio').then((m) => ({ default: m.EyeStudio })));
const PerfumeStudio = lazy(() => import('./components/studios/PerfumeStudio').then((m) => ({ default: m.PerfumeStudio })));
const BookStudio = lazy(() => import('./components/studios/BookStudio').then((m) => ({ default: m.BookStudio })));
const AccountModal = lazy(() => import('./components/AccountModal').then((m) => ({ default: m.AccountModal })));
const AdminDashboardModal = lazy(() =>
  import('./components/AdminDashboardModal').then((m) => ({ default: m.AdminDashboardModal }))
);
const UpgradeModal = lazy(() => import('./components/UpgradeModal').then((m) => ({ default: m.UpgradeModal })));
const CustomPhotoModal = lazy(() =>
  import('./components/CustomPhotoModal').then((m) => ({ default: m.CustomPhotoModal }))
);
const CroppedPhotoModal = lazy(() =>
  import('./components/studios/CroppedPhotoModal').then((m) => ({ default: m.CroppedPhotoModal }))
);
const BasicStudioPanel = lazy(() =>
  import('./components/panels/BasicAndTimerPanels').then((m) => ({ default: m.BasicStudioPanel }))
);
const CareTimerPanel = lazy(() =>
  import('./components/panels/BasicAndTimerPanels').then((m) => ({ default: m.CareTimerPanel }))
);
const FinishMixerPanel = lazy(() =>
  import('./components/panels/FinishAndBrandPanels').then((m) => ({ default: m.FinishMixerPanel }))
);
const BrandShadesPanel = lazy(() =>
  import('./components/panels/FinishAndBrandPanels').then((m) => ({ default: m.BrandShadesPanel }))
);
const MoodboardPanel = lazy(() =>
  import('./components/panels/MoodboardAndTechCardPanels').then((m) => ({ default: m.MoodboardPanel }))
);
const TechCardPanel = lazy(() =>
  import('./components/panels/MoodboardAndTechCardPanels').then((m) => ({ default: m.TechCardPanel }))
);
const ManiPediPanel = lazy(() =>
  import('./components/panels/ManiPediAndPressOnPanels').then((m) => ({ default: m.ManiPediPanel }))
);
const PressOnSizerPanel = lazy(() =>
  import('./components/panels/ManiPediAndPressOnPanels').then((m) => ({ default: m.PressOnSizerPanel }))
);
const EstimatorPanel = lazy(() =>
  import('./components/panels/EstimatorAndWardrobePanels').then((m) => ({ default: m.EstimatorPanel }))
);
const WardrobeCountdownPanel = lazy(() =>
  import('./components/panels/EstimatorAndWardrobePanels').then((m) => ({ default: m.WardrobeCountdownPanel }))
);

const PAYWALL_SHOWN_SESSION_KEY = 'nailcraft_paywall_shown_session_v1';

const LEGAL_PATHS: Record<LegalSlug, string> = {
  privacy: '/privacy',
  terms: '/terms',
  refunds: '/refunds',
  cookies: '/cookies',
};

function parseLegalSlugFromPath(pathname: string): LegalSlug | null {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/privacy') return 'privacy';
  if (clean === '/terms') return 'terms';
  if (clean === '/refunds') return 'refunds';
  if (clean === '/cookies') return 'cookies';
  return null;
}

function parseStudioDomainParam(raw: string | null): StudioDomainId | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === 'nail' || v === 'nails') return 'nails';
  if (v === 'hair') return 'hair';
  if (v === 'lips' || v === 'lip') return 'lips';
  if (v === 'eyes' || v === 'eye') return 'eyes';
  if (v === 'jewelry') return 'jewelry';
  if (v === 'perfume' || v === 'parfum') return 'perfume';
  if (v === 'book' || v === 'books') return 'books';
  return null;
}

const FINGER_IDS: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const TOE_IDS: ToeId[] = ['big', 'second', 'middle', 'fourth', 'pinky'];

function createInitialStudioState(): StudioState {
  return {
    brandName: 'Ime Beauty',
    skinToneId: 'ivory',
    shape: 'almond',
    length: 'medium',
    activeCanvas: 'hand',
    canvasBackgroundMode: 'studio',
    selectedFinger: 'all',
    selectedToe: 'all',
    nails: {
      thumb: { ...DEFAULT_NAIL },
      index: { ...DEFAULT_NAIL },
      middle: { ...DEFAULT_NAIL },
      ring: { ...DEFAULT_NAIL },
      pinky: { ...DEFAULT_NAIL },
    },
    toes: {
      big: { ...DEFAULT_NAIL },
      second: { ...DEFAULT_NAIL },
      middle: { ...DEFAULT_NAIL },
      fourth: { ...DEFAULT_NAIL },
      pinky: { ...DEFAULT_NAIL },
    },
  };
}

interface ToolNavItem {
  id: StudioToolId;
  isPro: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

const TOOL_ITEMS: ToolNavItem[] = [
  { id: 'basic_studio', isPro: false, icon: Palette },
  { id: 'care_timer', isPro: false, icon: Clock },
  { id: 'finish_mixer', isPro: true, icon: Layers },
  { id: 'brand_shades', isPro: true, icon: Wand2 },
  { id: 'moodboards', isPro: true, icon: LayoutGrid },
  { id: 'tech_card', isPro: true, icon: Receipt },
  { id: 'mani_pedi', isPro: true, icon: Footprints },
  { id: 'press_on_sizer', isPro: true, icon: Ruler },
  { id: 'price_estimator', isPro: true, icon: Sparkles },
  { id: 'wardrobe_countdown', isPro: true, icon: CalendarClock },
];

const DOMAIN_ITEMS: Array<{
  id: StudioDomainId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'nails', icon: Palette },
  { id: 'jewelry', icon: Gem },
  { id: 'hair', icon: Scissors },
  { id: 'lips', icon: Smile },
  { id: 'eyes', icon: Eye },
  { id: 'perfume', icon: Droplets },
  { id: 'books', icon: BookOpen },
];

interface AppProps {
  initialLanguage: LanguageCode;
  initialCurrency: CurrencyCode;
  initialLocaleBundle: LocaleBundle;
}

export default function App({
  initialLanguage,
  initialCurrency,
  initialLocaleBundle,
}: AppProps) {
  const [language, setLanguage] = useState<LanguageCode>(initialLanguage);
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [localeBundle, setLocaleBundle] = useState<LocaleBundle>(initialLocaleBundle);
  const [trialDays, setTrialDays] = useState<number>(0);
  const [paywallNotice, setPaywallNotice] = useState<string | null>(null);

  const initialAdStudio = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const q = new URLSearchParams(window.location.search);
    return parseStudioDomainParam(q.get('studio'));
  }, []);

  const [adLandingMode, setAdLandingMode] = useState<boolean>(() => Boolean(initialAdStudio));

  const [legalSlug, setLegalSlug] = useState<LegalSlug>(() => {
    if (typeof window === 'undefined') return 'privacy';
    return parseLegalSlugFromPath(window.location.pathname) || 'privacy';
  });

  const [view, setView] = useState<'landing' | 'studio' | 'vault' | 'legal'>(() => {
    if (typeof window === 'undefined') return 'landing';
    if (parseLegalSlugFromPath(window.location.pathname)) return 'legal';
    const q = new URLSearchParams(window.location.search);
    if (q.get('vault') === '1') return 'vault';
    if (parseStudioDomainParam(q.get('studio')) || q.get('checkout') === 'success' || q.get('studio') === '1' || q.get('tool')) {
      return 'studio';
    }
    return 'landing';
  });

  const [activeDomain, setActiveDomain] = useState<StudioDomainId>(() => initialAdStudio || 'nails');
  const [vaultInitialTab, setVaultInitialTab] = useState<'lookbook' | 'beautyId' | 'planner'>('lookbook');
  const [vaultPrefillSessionTitle, setVaultPrefillSessionTitle] = useState<string>('');

  const [studio, setStudio] = useState<StudioState>(() => createInitialStudioState());
  const [jewelryState, setJewelryState] = useState<JewelryState>(() => ({ ...INITIAL_JEWELRY_STATE }));
  const [hairState, setHairState] = useState<HairState>(() => ({ ...INITIAL_HAIR_STATE }));
  const [lipsState, setLipsState] = useState<LipsState>(() => ({ ...INITIAL_LIPS_STATE }));
  const [eyeState, setEyeState] = useState<EyeState>(() => ({ ...INITIAL_EYE_STATE }));

  const [activeTool, setActiveTool] = useState<StudioToolId>('basic_studio');
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const [usage, setUsage] = useState<FeatureUsageMap>(() => UsageTracker.loadLocal());
  const [session, setSession] = useState<UserSession | null>(null);
  const [isPro, setIsPro] = useState<boolean>(false);
  const [activatingPlan, setActivatingPlan] = useState<boolean>(false);
  const [checkoutBusy, setCheckoutBusy] = useState<boolean>(false);
  const [pendingCheckoutSession, setPendingCheckoutSession] = useState<{ url: string; sessionId: string } | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState<boolean>(false);
  const [triggeredFeature, setTriggeredFeature] = useState<ProFeatureKey | null>(null);
  const [customTriggerLabel, setCustomTriggerLabel] = useState<string | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [adminModalOpen, setAdminModalOpen] = useState<boolean>(false);
  const [promoBanner, setPromoBanner] = useState<{ enabled: boolean; text: string }>({
    enabled: false,
    text: '',
  });

  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [events, setEvents] = useState<NailEventItem[]>([]);
  const [pressOnProfile, setPressOnProfile] = useState<PressOnProfile>(DEFAULT_PRESSON_PROFILE);
  const [customCanvases, setCustomCanvases] = useState<UserCustomCanvases>({});
  const [beautyProfile, setBeautyProfile] = useState<BeautyProfile>(() => ({
    ...DEFAULT_BEAUTY_PROFILE,
    croppedPhotos: {},
  }));
  const [lookbook, setLookbook] = useState<LookbookItem[]>([]);
  const [beautySessions, setBeautySessions] = useState<BeautySessionItem[]>([]);
  const [dismissed24hBanner, setDismissed24hBanner] = useState<boolean>(false);
  const [dismissedTrialBanner, setDismissedTrialBanner] = useState<boolean>(false);
  const [portalBusy, setPortalBusy] = useState<boolean>(false);
  const [portalUrl, setPortalUrl] = useState<string | null>(null);
  const [portalError, setPortalError] = useState<string | null>(null);

  const [savedSignaturePerfume, setSavedSignaturePerfume] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem('nailcraft_signature_perfume_v1');
    } catch {
      return null;
    }
  });
  const [savedBookIds, setSavedBookIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem('nailcraft_reading_shelf_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [photoModalOpen, setPhotoModalOpen] = useState<boolean>(false);
  const [photoModalKind, setPhotoModalKind] = useState<'hand' | 'foot'>('hand');
  const [croppedModalZone, setCroppedModalZone] = useState<CroppedZoneKey | null>(null);
  const [techCardSourceId, setTechCardSourceId] = useState<string>('live');
  const [consentPrefs, setConsentPrefs] = useState<ConsentPreferences | null>(() => ConsentService.read());
  const [consentBannerVisible, setConsentBannerVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !ConsentService.read() && needsConsentBanner();
  });
  const [consentManageOpen, setConsentManageOpen] = useState<boolean>(false);
  const [verifiedTestimonials, setVerifiedTestimonials] = useState<VerifiedTestimonial[]>([]);

  const sheetDragStartY = useRef<number | null>(null);
  const notified24hIdsRef = useRef<Set<string>>(new Set());
  const adStudioTrackedRef = useRef<boolean>(false);
  const isAdminUser = isAdminAccount(session?.email);

  const t = localeBundle.ui;
  const beautyCopy = localeBundle.beauty;
  const landingCopy = localeBundle.landing;
  const ritualCopy = localeBundle.ritual;
  const dir = LANGUAGE_META[language].dir;

  // Dynamic locale bundle & conditional Arabic self-hosted font loading
  useEffect(() => {
    let active = true;
    void loadLocaleBundle(language).then((bundle) => {
      if (active) setLocaleBundle(bundle);
    });
    if (language === 'ar') {
      void Promise.all([
        import('@fontsource/el-messiri/500.css'),
        import('@fontsource/el-messiri/600.css'),
        import('@fontsource/el-messiri/700.css'),
        import('@fontsource/ibm-plex-sans-arabic/400.css'),
        import('@fontsource/ibm-plex-sans-arabic/500.css'),
        import('@fontsource/ibm-plex-sans-arabic/600.css'),
        import('@fontsource/ibm-plex-sans-arabic/700.css'),
      ]);
    }
    return () => {
      active = false;
    };
  }, [language]);

  // Track initial StudioOpened in Ad Landing Mode
  useEffect(() => {
    if (initialAdStudio && !adStudioTrackedRef.current) {
      adStudioTrackedRef.current = true;
      track('StudioOpened', { studio: initialAdStudio });
    }
  }, [initialAdStudio]);

  // Sync HTML dir & lang attributes for Arabic RTL / LTR
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [dir, language]);

  // Sync browser Back/Forward navigation for /privacy, /terms, /refunds, /cookies
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      const slug = parseLegalSlugFromPath(window.location.pathname);
      if (slug) {
        setLegalSlug(slug);
        setView('legal');
      } else {
        setView('landing');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateLegal = useCallback((slug: LegalSlug) => {
    setLegalSlug(slug);
    setView('legal');
    if (typeof window !== 'undefined') {
      const targetPath = LEGAL_PATHS[slug];
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateLanding = useCallback(() => {
    setView('landing');
    if (typeof window !== 'undefined') {
      if (parseLegalSlugFromPath(window.location.pathname)) {
        window.history.pushState({}, '', '/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Bootstrap session, cloud data, and Stripe return status
  useEffect(() => {
    let mounted = true;

    async function init() {
      const [publicConfig, restored, remoteTestimonials] = await Promise.all([
        Analytics.init(),
        SupabaseService.restoreSession(),
        SupabaseService.loadVerifiedTestimonials(),
      ]);
      const { session: currSession, paidPro } = restored;

      if (!mounted) return;
      setVerifiedTestimonials(remoteTestimonials);

      if (publicConfig) {
        if (typeof publicConfig.trialDays === 'number') {
          setTrialDays(publicConfig.trialDays);
        }
        if (publicConfig.promoBannerEnabled && publicConfig.promoBannerText) {
          setPromoBanner({ enabled: true, text: publicConfig.promoBannerText });
        }
        if (
          publicConfig.defaultBrandName &&
          publicConfig.defaultBrandName !== 'NailCraft Studio' &&
          publicConfig.defaultBrandName !== 'ImeBeauty' &&
          publicConfig.defaultBrandName !== 'Ime Beauty'
        ) {
          setStudio((s) => (s.brandName === 'Ime Beauty' ? { ...s, brandName: publicConfig.defaultBrandName! } : s));
        }
      }

      if (currSession) {
        setSession(currSession);
        setIsPro(currSession.isPro || paidPro);
      } else {
        setSession(null);
        setIsPro(paidPro);
      }

      const urlParams = new URLSearchParams(window.location.search);
      const wantsAdmin = urlParams.get('admin') === '1' || window.location.hash === '#admin';
      if (wantsAdmin) {
        if (isAdminAccount(currSession?.email)) {
          setAdminModalOpen(true);
        } else if (!currSession) {
          setAccountModalOpen(true);
        }
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get('checkout') === 'success') {
        const sid = params.get('session_id');
        window.history.replaceState({}, '', window.location.pathname);

        let shouldPollProfile = !currSession?.isPro;
        if (sid && shouldPollProfile) {
          const check = await StripeService.verifyCheckoutSession(sid);
          if (
            check.subscriptionStatus === 'canceled' ||
            check.subscriptionStatus === 'unpaid' ||
            check.subscriptionStatus === 'incomplete_expired'
          ) {
            shouldPollProfile = false;
          }
        }

        if (shouldPollProfile && mounted) {
          setActivatingPlan(true);
          const deadline = Date.now() + 20_000;
          let unlocked = false;

          while (mounted && Date.now() < deadline) {
            await new Promise((r) => window.setTimeout(r, 2000));
            if (!mounted) break;
            const polled = await SupabaseService.restoreSession();
            if (polled.session) {
              setSession(polled.session);
            }
            if (polled.session?.isPro || polled.paidPro) {
              setIsPro(true);
              triggerTactile(16);
              unlocked = true;
              break;
            }
          }

          if (mounted) {
            const refreshed = await SupabaseService.restoreSession();
            if (refreshed.session) {
              setSession(refreshed.session);
              setIsPro(Boolean(refreshed.session.isPro));
            } else if (!unlocked) {
              setIsPro(false);
            }
            setActivatingPlan(false);
          }
        }
      } else if (params.get('portal') === '1' || params.get('open_portal') === '1') {
        window.history.replaceState({}, '', window.location.pathname);
        if (currSession) {
          const portalRes = await StripeService.createPortalSession();
          if (mounted) {
            if (portalRes.url) {
              let inIframe = false;
              try {
                inIframe = window.self !== window.top;
              } catch {
                inIframe = true;
              }
              if (inIframe) {
                setPortalUrl(portalRes.url);
                setAccountModalOpen(true);
              } else {
                window.location.assign(portalRes.url);
              }
            } else {
              setPortalError(portalRes.error || 'Unable to open billing portal.');
              setAccountModalOpen(true);
            }
          }
        } else {
          setAccountModalOpen(true);
        }
      }

      const uid = currSession?.id;
      const [designs, evs, pressOn, remoteUsage, loadedCanvases, loadedProfile, loadedLookbook, loadedSessions] =
        await Promise.all([
          SupabaseService.loadSavedDesigns(uid),
          SupabaseService.loadEvents(uid),
          SupabaseService.loadPressOnProfile(uid),
          SupabaseService.loadRemoteUsage(uid),
          SupabaseService.loadCustomCanvases(uid),
          BeautyVaultService.loadBeautyProfile(uid),
          BeautyVaultService.loadLookbook(uid),
          BeautyVaultService.loadBeautySessions(uid),
        ]);

      if (!mounted) return;
      setSavedDesigns(designs);
      setEvents(evs);
      setPressOnProfile(pressOn);
      setCustomCanvases(loadedCanvases);
      setBeautyProfile(loadedProfile);
      setLookbook(loadedLookbook);
      setBeautySessions(loadedSessions);
      if (loadedProfile.updatedAt) {
        setStudio((prev) => ({
          ...prev,
          skinToneId: SKIN_UNDERTONE_TO_TONE_ID[loadedProfile.skinUndertone] || prev.skinToneId,
        }));
        setJewelryState((prev) => ({
          ...prev,
          metal: loadedProfile.preferredMetal,
          ringSizeEu: loadedProfile.ringSizeEu,
          wristCm: loadedProfile.wristCm,
        }));
        setHairState((prev) => ({ ...prev, texture: loadedProfile.hairTexture }));
      }
      if (remoteUsage) {
        setUsage((prev) => {
          const merged = { ...prev, ...remoteUsage };
          UsageTracker.saveLocal(merged);
          return merged;
        });
      }
    }

    init();
    const unsubscribeAuth = SupabaseService.subscribeAuthChanges(() => {
      void init();
    });
    return () => {
      mounted = false;
      unsubscribeAuth();
    };
  }, []);

  // Urgent sessions within the next 24 hours + smart browser notification
  const urgent24hSessions = useMemo(() => getSessionsWithin24Hours(beautySessions), [beautySessions]);

  useEffect(() => {
    if (urgent24hSessions.length === 0) return;
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    for (const item of urgent24hSessions) {
      if (!notified24hIdsRef.current.has(item.id)) {
        notified24hIdsRef.current.add(item.id);
        try {
          new Notification(beautyCopy.vault.planner.urgentBannerTitle, {
            body: `${item.title} · ${new Date(item.sessionDatetime).toLocaleString()}`,
          });
        } catch {
          // Ignore browser Notification runtime restrictions
        }
        break;
      }
    }
  }, [urgent24hSessions, beautyCopy.vault.planner.urgentBannerTitle]);

  // Active nail design reference based on selected finger
  const activeDesign: NailDesign = useMemo(() => {
    if (studio.selectedFinger === 'all') return studio.nails.index;
    return studio.nails[studio.selectedFinger];
  }, [studio.nails, studio.selectedFinger]);

  // Helper to update either selected finger or all fingers
  const updateHandNails = useCallback((patch: Partial<NailDesign>) => {
    Analytics.trackCustomize();
    if (patch.color) {
      track('FirstColorApplied', { studio: 'nails' });
    }
    setStudio((prev) => {
      const nextNails = { ...prev.nails };
      if (prev.selectedFinger === 'all') {
        for (const fid of FINGER_IDS) {
          nextNails[fid] = { ...nextNails[fid], ...patch };
        }
      } else {
        const fid = prev.selectedFinger;
        nextNails[fid] = { ...nextNails[fid], ...patch };
      }
      return { ...prev, nails: nextNails };
    });
  }, []);

  const handleJewelryChange = useCallback(
    (next: JewelryState) => {
      if (next.metal !== jewelryState.metal) {
        track('FirstColorApplied', { studio: 'jewelry' });
      }
      setJewelryState(next);
    },
    [jewelryState.metal]
  );

  const handleHairChange = useCallback(
    (next: HairState) => {
      if (next.shadeHex !== hairState.shadeHex || next.warmCoolShift !== hairState.warmCoolShift) {
        track('FirstColorApplied', { studio: 'hair' });
      }
      setHairState(next);
    },
    [hairState.shadeHex, hairState.warmCoolShift]
  );

  const handleLipsChange = useCallback(
    (next: LipsState) => {
      if (next.shadeHex !== lipsState.shadeHex || next.linerHex !== lipsState.linerHex) {
        track('FirstColorApplied', { studio: 'lips' });
      }
      setLipsState(next);
    },
    [lipsState.shadeHex, lipsState.linerHex]
  );

  const handleEyeChange = useCallback(
    (next: EyeState) => {
      if (next.lensHex !== eyeState.lensHex || next.sunglassesTint !== eyeState.sunglassesTint) {
        track('FirstColorApplied', { studio: 'eyes' });
      }
      setEyeState(next);
    },
    [eyeState.lensHex, eyeState.sunglassesTint]
  );

  // Paywall trigger shown at most once per browser session for automatic Save / Export / Schedule gates
  const openPaywallOnce = useCallback(
    (feature: ProFeatureKey | null, reason?: string | null) => {
      const alreadyShown =
        typeof window !== 'undefined' && window.sessionStorage.getItem(PAYWALL_SHOWN_SESSION_KEY) === '1';
      if (alreadyShown) {
        setPaywallNotice(reason || 'Pro limit reached for this action. Upgrade anytime from Pricing.');
        window.setTimeout(() => setPaywallNotice(null), 5000);
        return;
      }
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(PAYWALL_SHOWN_SESSION_KEY, '1');
        } catch {
          // ignore storage quota errors
        }
      }
      const trackFeature = feature || 'save_export_schedule';
      Analytics.trackPaywallView(trackFeature);
      track('PaywallViewed', { feature: trackFeature });
      setTriggeredFeature(feature);
      setCustomTriggerLabel(reason || null);
      setUpgradeModalOpen(true);
    },
    []
  );

  const openPricingModal = useCallback(() => {
    Analytics.trackPaywallView('pricing');
    track('PaywallViewed', { feature: 'pricing' });
    setTriggeredFeature(null);
    setCustomTriggerLabel(null);
    setUpgradeModalOpen(true);
  }, []);

  // Gatekeeper strictly for Export actions (never blocks design editing)
  const consumeExportGate = useCallback((): boolean => {
    if (isPro) return true;
    openPaywallOnce('tech_card', 'Clean HD exports without watermark require Ime Beauty Pro.');
    return false;
  }, [isPro, openPaywallOnce]);

  // Tool switching never blocks editing
  const handleSelectTool = (toolId: StudioToolId, expandMobile = true) => {
    triggerTactile(6);
    setView('studio');
    setActiveDomain('nails');
    setActiveTool(toolId);
    if (toolId === 'mani_pedi') {
      setStudio((prev) => ({ ...prev, activeCanvas: 'split' }));
    }
    if (expandMobile) {
      setMobileSheetOpen(true);
      if (typeof window !== 'undefined' && window.innerWidth < 1024 && window.scrollY > 30) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleSelectDomain = (domain: StudioDomainId) => {
    triggerTactile(6);
    track('StudioOpened', { studio: domain });
    setActiveDomain(domain);
    setView('studio');
    setMobileSheetOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenVault = (tab: 'lookbook' | 'beautyId' | 'planner' = 'lookbook', prefillTitle = '') => {
    triggerTactile(6);
    setVaultInitialTab(tab);
    setVaultPrefillSessionTitle(prefillTitle);
    setView('vault');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openProGateReason = (reason: string) => {
    openPaywallOnce(null, reason);
  };

  const handleEnterStudioFromLanding = (
    tool: StudioToolId = 'basic_studio',
    presetColor?: { color: string; label: string }
  ) => {
    track('StudioOpened', { studio: 'nails' });
    if (presetColor) {
      updateHandNails({ color: presetColor.color, brandLabel: presetColor.label });
    }
    handleSelectTool(tool, false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openTechCardFor = (sourceId = 'live') => {
    setTechCardSourceId(sourceId);
    handleSelectTool('tech_card', typeof window !== 'undefined' && window.innerWidth < 1024);
  };

  // Smooth design editing handlers (never block while designing)
  const handleApplyFinishMix = (patch: Partial<NailDesign>) => {
    updateHandNails(patch);
  };

  const handleApplyBrandShade = (shade: BrandShade) => {
    updateHandNails({
      color: shade.hex,
      brandLabel: `${shade.brand} · ${shade.code} ${shade.name}`,
      finish: shade.finish,
    });
  };

  const handleApplyMoodboard = (preset: MoodboardPreset) => {
    track('FirstColorApplied', { studio: 'nails' });
    setStudio((prev) => {
      const nextNails = { ...prev.nails };
      for (const fid of FINGER_IDS) {
        nextNails[fid] = fid === preset.accentFinger ? { ...preset.accent } : { ...preset.primary };
      }
      const nextToes = { ...prev.toes };
      for (const tid of TOE_IDS) {
        nextToes[tid] = { ...preset.toe };
      }
      return {
        ...prev,
        shape: preset.shape,
        length: preset.length,
        nails: nextNails,
        toes: nextToes,
      };
    });
  };

  const handleSyncPedicure = () => {
    track('FirstColorApplied', { studio: 'nails' });
    setStudio((prev) => {
      const source = prev.selectedFinger === 'all' ? prev.nails.index : prev.nails[prev.selectedFinger];
      const nextToes = { ...prev.toes };
      for (const tid of TOE_IDS) {
        nextToes[tid] = { ...source };
      }
      return { ...prev, activeCanvas: 'split', toes: nextToes };
    });
  };

  const handleUpdatePedicure = (color: string, finish: FinishType) => {
    track('FirstColorApplied', { studio: 'nails' });
    setStudio((prev) => {
      const nextToes = { ...prev.toes };
      if (prev.selectedToe === 'all') {
        for (const tid of TOE_IDS) {
          nextToes[tid] = { ...nextToes[tid], color, finish, brandLabel: 'Pedicure Shade' };
        }
      } else {
        const tid = prev.selectedToe;
        nextToes[tid] = { ...nextToes[tid], color, finish, brandLabel: 'Pedicure Shade' };
      }
      return { ...prev, toes: nextToes };
    });
  };

  const handleSavePressOnProfile = (profile: PressOnProfile): boolean => {
    setPressOnProfile(profile);
    void SupabaseService.savePressOnProfile(profile, session?.id);
    return true;
  };

  const createUuid = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  const handleSaveDesign = async (title: string, occasion: string) => {
    if (!isPro && savedDesigns.length >= FREE_LOOKBOOK_LIMIT) {
      openPaywallOnce('wardrobe_countdown', beautyCopy.vault.lookbook.freeQuotaNote);
      return;
    }
    const item: SavedDesign = {
      id: createUuid(),
      title,
      occasion,
      createdAt: new Date().toISOString(),
      state: studio,
    };
    const next = await SupabaseService.saveDesign(item, session?.id);
    setSavedDesigns(next);
    track('LookSaved', { count: next.length });
  };

  const handleDeleteDesign = async (id: string) => {
    const next = await SupabaseService.deleteDesign(id, session?.id);
    setSavedDesigns(next);
  };

  const handleAddEvent = async (title: string, eventDate: string) => {
    if (!isPro && events.length >= FREE_SESSIONS_LIMIT) {
      openPaywallOnce('wardrobe_countdown', beautyCopy.vault.planner.freeSessionQuotaNote);
      return;
    }
    const item: NailEventItem = {
      id: createUuid(),
      title,
      eventDate,
      occasion: 'Event',
      refillIntervalDays: 21,
    };
    const next = await SupabaseService.saveEvent(item, session?.id);
    setEvents(next);
  };

  const handleDeleteEvent = async (id: string) => {
    const next = await SupabaseService.deleteEvent(id, session?.id);
    setEvents(next);
  };

  // Stripe Checkout (requires signed-in user + verified webhook payment)
  const handleStartCheckout = async () => {
    if (!session) {
      setCheckoutError('Please sign in before starting your Pro subscription.');
      setUpgradeModalOpen(false);
      setAccountModalOpen(true);
      return;
    }

    setCheckoutBusy(true);
    setCheckoutError(null);
    setPendingCheckoutSession(null);
    const cfg = CURRENCIES[currency] || CURRENCIES.USD;
    const value = cfg.proNumeric;
    Analytics.trackInitiateCheckout(currency);
    track('InitiateCheckout', { currency, value });

    const res = await StripeService.startProCheckout({
      currency,
      locale: language,
      email: session?.email,
      userId: session?.id,
      attribution: Analytics.getAttribution(),
      marketingConsent: ConsentService.hasMarketingConsent(),
    });
    setCheckoutBusy(false);

    if (res.error || !res.url || !res.sessionId) {
      setCheckoutError(res.error || 'Unable to start Stripe Checkout right now.');
      return;
    }

    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch {
      inIframe = true;
    }

    if (inIframe) {
      // Inside AI Studio / embedded iframe, Stripe blocks framing; open safely via direct link + live polling
      setPendingCheckoutSession({ url: res.url, sessionId: res.sessionId });
    } else {
      window.location.assign(res.url);
    }
  };

  const handleVerifyCheckout = useCallback(async (sessionId: string): Promise<boolean> => {
    const verified = await StripeService.verifyCheckoutSession(sessionId);
    if (
      verified.subscriptionStatus === 'canceled' ||
      verified.subscriptionStatus === 'unpaid' ||
      verified.subscriptionStatus === 'incomplete_expired'
    ) {
      return false;
    }

    const restored = await SupabaseService.restoreSession();
    if (restored.session) {
      setSession(restored.session);
    }
    if (restored.session?.isPro || restored.paidPro) {
      triggerTactile(16);
      setIsPro(true);
      setPendingCheckoutSession(null);
      setUpgradeModalOpen(false);
      setTriggeredFeature(null);
      return true;
    }
    return false;
  }, []);

  const handleManageSubscription = useCallback(async () => {
    setPortalBusy(true);
    setPortalError(null);
    setPortalUrl(null);
    const res = await StripeService.createPortalSession();
    setPortalBusy(false);

    if (res.error || !res.url) {
      setPortalError(res.error || 'Unable to open billing portal right now.');
      setAccountModalOpen(true);
      return;
    }

    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch {
      inIframe = true;
    }

    if (inIframe) {
      setPortalUrl(res.url);
      setAccountModalOpen(true);
    } else {
      window.location.assign(res.url);
    }
  }, []);

  const syncUserSessionData = async (nextSession: UserSession) => {
    setSession(nextSession);
    setIsPro(nextSession.isPro);
    const [designs, evs, pressOn, loadedCanvases, loadedProfile, loadedLookbook, loadedSessions] =
      await Promise.all([
        SupabaseService.loadSavedDesigns(nextSession.id),
        SupabaseService.loadEvents(nextSession.id),
        SupabaseService.loadPressOnProfile(nextSession.id),
        SupabaseService.loadCustomCanvases(nextSession.id),
        BeautyVaultService.loadBeautyProfile(nextSession.id),
        BeautyVaultService.loadLookbook(nextSession.id),
        BeautyVaultService.loadBeautySessions(nextSession.id),
      ]);
    setSavedDesigns(designs);
    setEvents(evs);
    setPressOnProfile(pressOn);
    setCustomCanvases(loadedCanvases);
    setBeautyProfile(loadedProfile);
    setLookbook(loadedLookbook);
    setBeautySessions(loadedSessions);
    if (loadedProfile.updatedAt) {
      setStudio((prev) => ({
        ...prev,
        skinToneId: SKIN_UNDERTONE_TO_TONE_ID[loadedProfile.skinUndertone] || prev.skinToneId,
      }));
      setJewelryState((prev) => ({
        ...prev,
        metal: loadedProfile.preferredMetal,
        ringSizeEu: loadedProfile.ringSizeEu,
        wristCm: loadedProfile.wristCm,
      }));
      setHairState((prev) => ({ ...prev, texture: loadedProfile.hairTexture }));
    }
  };

  const handleRegister = async (displayName: string, email: string, password: string) => {
    const res = await SupabaseService.register(displayName, email, password);
    if (res.error) return { error: res.error };
    if (res.session) {
      Analytics.trackCompleteRegistration();
      track('CompleteRegistration');
      await syncUserSessionData(res.session);
    }
    return {};
  };

  const handleSignIn = async (email: string, password: string) => {
    const res = await SupabaseService.signIn(email, password);
    if (res.error) return { error: res.error };
    if (res.session) {
      await syncUserSessionData(res.session);
      const wantsAdmin =
        new URLSearchParams(window.location.search).get('admin') === '1' ||
        window.location.hash === '#admin';
      if (wantsAdmin && isAdminAccount(res.session.email)) {
        setAccountModalOpen(false);
        setAdminModalOpen(true);
      }
    }
    return {};
  };

  const handleSignOut = async () => {
    setSession(null);
    setIsPro(false);
    setAdminModalOpen(false);
    setBeautyProfile({ ...DEFAULT_BEAUTY_PROFILE, croppedPhotos: {} });
    setLookbook([]);
    setBeautySessions([]);
    setSavedDesigns([]);
    setEvents([]);
    setPressOnProfile(DEFAULT_PRESSON_PROFILE);
    setCustomCanvases({});
    await SupabaseService.signOut();
  };

  const handleDeleteAccount = async (): Promise<{ ok: boolean; error?: string }> => {
    const res = await SupabaseService.deleteAccount();
    if (!res.ok) return res;
    setSession(null);
    setIsPro(false);
    setAdminModalOpen(false);
    setBeautyProfile({ ...DEFAULT_BEAUTY_PROFILE, croppedPhotos: {} });
    setLookbook([]);
    setBeautySessions([]);
    setSavedDesigns([]);
    setEvents([]);
    setPressOnProfile(DEFAULT_PRESSON_PROFILE);
    setCustomCanvases({});
    setSavedSignaturePerfume(null);
    setSavedBookIds([]);
    setAccountModalOpen(false);
    return { ok: true };
  };

  // Beauty Vault & Cropped Photo Handlers
  const handleSaveBeautyProfile = async (next: BeautyProfile) => {
    const res = await BeautyVaultService.saveBeautyProfile(next, session?.id);
    setBeautyProfile(res.profile);
    setStudio((prev) => ({
      ...prev,
      skinToneId: SKIN_UNDERTONE_TO_TONE_ID[res.profile.skinUndertone] || prev.skinToneId,
    }));
    setJewelryState((prev) => ({
      ...prev,
      metal: res.profile.preferredMetal,
      ringSizeEu: res.profile.ringSizeEu,
      wristCm: res.profile.wristCm,
    }));
    setHairState((prev) => ({ ...prev, texture: res.profile.hairTexture }));
  };

  const handleSaveCroppedPhoto = async (zone: CroppedZoneKey, dataUrl: string) => {
    const next: BeautyProfile = {
      ...beautyProfile,
      croppedPhotos: { ...beautyProfile.croppedPhotos, [zone]: dataUrl },
    };
    const res = await BeautyVaultService.saveBeautyProfile(next, session?.id);
    setBeautyProfile(res.profile);
  };

  const handleRemoveCroppedPhoto = async (zone: CroppedZoneKey) => {
    const nextPhotos = { ...beautyProfile.croppedPhotos };
    delete nextPhotos[zone];
    const next: BeautyProfile = { ...beautyProfile, croppedPhotos: nextPhotos };
    const res = await BeautyVaultService.saveBeautyProfile(next, session?.id);
    setBeautyProfile(res.profile);
  };

  const handleSaveLookbookItem = async (params: {
    title: string;
    occasion: LookOccasion;
    scope: 'complete' | 'current';
  }) => {
    if (!isPro && lookbook.length >= FREE_LOOKBOOK_LIMIT) {
      openProGateReason(beautyCopy.vault.lookbook.freeQuotaNote);
      return;
    }
    const item: LookbookItem = {
      id: createUuid(),
      title: params.title,
      occasion: params.occasion,
      lookType: params.scope === 'complete' ? 'complete' : activeDomain,
      nailsPayload: params.scope === 'complete' || activeDomain === 'nails' ? studio : undefined,
      jewelryPayload: params.scope === 'complete' || activeDomain === 'jewelry' ? jewelryState : undefined,
      hairPayload: params.scope === 'complete' || activeDomain === 'hair' ? hairState : undefined,
      lipsPayload: params.scope === 'complete' || activeDomain === 'lips' ? lipsState : undefined,
      eyesPayload: params.scope === 'complete' || activeDomain === 'eyes' ? eyeState : undefined,
      notes: '',
      createdAt: new Date().toISOString(),
    };
    const next = await BeautyVaultService.saveLookbookItem(item, session?.id);
    setLookbook(next);
    track('LookSaved', { count: next.length });
  };

  const handleLoadLook = (look: LookbookItem) => {
    if (look.nailsPayload) setStudio(look.nailsPayload);
    if (look.jewelryPayload) setJewelryState(look.jewelryPayload);
    if (look.hairPayload) setHairState(look.hairPayload);
    if (look.lipsPayload) setLipsState(look.lipsPayload);
    if (look.eyesPayload) setEyeState(look.eyesPayload);
    setActiveDomain(look.lookType === 'complete' ? 'nails' : look.lookType);
    setView('studio');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeleteLookbookItem = async (id: string) => {
    const next = await BeautyVaultService.deleteLookbookItem(id, session?.id);
    setLookbook(next);
  };

  const handleAddBeautySession = async (item: Omit<BeautySessionItem, 'id' | 'createdAt'>) => {
    if (!isPro && beautySessions.length >= FREE_SESSIONS_LIMIT) {
      openProGateReason(beautyCopy.vault.planner.freeSessionQuotaNote);
      return;
    }
    if (!isPro && item.recurrence !== 'once') {
      openProGateReason(beautyCopy.vault.planner.proRecurrenceHint);
      return;
    }
    const full: BeautySessionItem = {
      ...item,
      id: createUuid(),
      createdAt: new Date().toISOString(),
    };
    const next = await BeautyVaultService.saveBeautySession(full, session?.id);
    setBeautySessions(next);
  };

  const handleDeleteBeautySession = async (id: string) => {
    const next = await BeautyVaultService.deleteBeautySession(id, session?.id);
    setBeautySessions(next);
  };

  const handleSaveSignaturePerfume = (perfumeId: string) => {
    setSavedSignaturePerfume(perfumeId);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('nailcraft_signature_perfume_v1', perfumeId);
      } catch {
        // ignore storage quota errors
      }
    }
  };

  const handleToggleSaveBook = (bookId: string) => {
    setSavedBookIds((prev) => {
      const next = prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [bookId, ...prev];
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('nailcraft_reading_shelf_v1', JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
      }
      return next;
    });
  };

  const handleApplyScentBeautyPairing = (pairing: {
    nailHex: string;
    nailBrandLabel: string;
    lipHex: string;
    lipName: string;
    lipFinish: LipFinish;
    metal: JewelryMetal;
  }) => {
    updateHandNails({ color: pairing.nailHex, brandLabel: pairing.nailBrandLabel });
    setLipsState((prev) => ({
      ...prev,
      shadeHex: pairing.lipHex,
      shadeName: pairing.lipName,
      finish: pairing.lipFinish,
      matchedWithNails: false,
    }));
    setJewelryState((prev) => ({ ...prev, metal: pairing.metal }));
  };

  const handleApplyBookAesthetic = (pairing: {
    nailHex: string;
    lipHex: string;
    metal: JewelryMetal;
    bookTitle: string;
  }) => {
    updateHandNails({ color: pairing.nailHex, brandLabel: pairing.bookTitle.slice(0, 26) });
    setLipsState((prev) => ({
      ...prev,
      shadeHex: pairing.lipHex,
      shadeName: pairing.bookTitle.slice(0, 24),
      matchedWithNails: true,
    }));
    setJewelryState((prev) => ({ ...prev, metal: pairing.metal }));
  };

  const handleAdminSettingsApplied = (next: PublicSiteSettings) => {
    Analytics.applyPublicConfig(next);
    setPromoBanner({
      enabled: Boolean(next.promoBannerEnabled && next.promoBannerText),
      text: next.promoBannerText || '',
    });
    if (next.defaultBrandName) {
      setStudio((s) => ({ ...s, brandName: next.defaultBrandName }));
    }
  };

  const applyConsentChoice = useCallback((prefs: Omit<ConsentPreferences, 'updatedAt'>) => {
    const saved = ConsentService.save(prefs);
    setConsentPrefs(saved);
    setConsentBannerVisible(false);
    setConsentManageOpen(false);
    Analytics.updateConsent(saved);
  }, []);

  const handleDoNotSell = useCallback(() => {
    const current = ConsentService.read();
    applyConsentChoice({
      analytics: current?.analytics ?? false,
      marketing: false,
      doNotSell: true,
    });
  }, [applyConsentChoice]);

  const renderActivePanel = () => {
    switch (activeTool) {
      case 'basic_studio':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <BasicStudioPanel
              state={studio}
              activeDesign={activeDesign}
              onChangeSkin={(skinToneId) => setStudio((s) => ({ ...s, skinToneId }))}
              onChangeShape={(shape: NailShape) => setStudio((s) => ({ ...s, shape }))}
              onChangeLength={(length: NailLength) => setStudio((s) => ({ ...s, length }))}
              onApplyColor={(color, brandLabel) => updateHandNails({ color, brandLabel })}
              onResetCanvas={() =>
                setStudio((s) => ({
                  ...createInitialStudioState(),
                  brandName: s.brandName,
                  canvasBackgroundMode: s.canvasBackgroundMode,
                }))
              }
              onOpenCustomPhotoModal={(kind) => {
                setPhotoModalKind(kind);
                setPhotoModalOpen(true);
              }}
              onOpenTechCard={() => openTechCardFor('live')}
              t={t}
            />
          </Suspense>
        );
      case 'care_timer':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <CareTimerPanel t={t} />
          </Suspense>
        );
      case 'finish_mixer':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <FinishMixerPanel
              activeDesign={activeDesign}
              remainingUses={UsageTracker.getRemainingUses(usage, 'finish_mixer', isPro)}
              isPro={isPro}
              onApplyFinishMix={handleApplyFinishMix}
              onOpenTechCard={() => openTechCardFor('live')}
              t={t}
            />
          </Suspense>
        );
      case 'brand_shades':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <BrandShadesPanel
              activeDesign={activeDesign}
              remainingUses={UsageTracker.getRemainingUses(usage, 'brand_shades', isPro)}
              isPro={isPro}
              onApplyShade={handleApplyBrandShade}
              onOpenTechCard={() => openTechCardFor('live')}
              t={t}
            />
          </Suspense>
        );
      case 'moodboards':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <MoodboardPanel
              remainingUses={UsageTracker.getRemainingUses(usage, 'moodboards', isPro)}
              isPro={isPro}
              onApplyPreset={handleApplyMoodboard}
              onOpenTechCard={(sourceId) => openTechCardFor(sourceId)}
              t={t}
            />
          </Suspense>
        );
      case 'tech_card':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <TechCardPanel
              state={studio}
              savedDesigns={savedDesigns}
              pressOnProfile={pressOnProfile}
              selectedSourceId={techCardSourceId}
              onChangeSourceId={setTechCardSourceId}
              remainingUses={UsageTracker.getRemainingUses(usage, 'tech_card', isPro)}
              isPro={isPro}
              onConsumeExport={consumeExportGate}
              t={t}
            />
          </Suspense>
        );
      case 'mani_pedi':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <ManiPediPanel
              state={studio}
              remainingUses={UsageTracker.getRemainingUses(usage, 'mani_pedi', isPro)}
              isPro={isPro}
              onChangeCanvasMode={(mode) => setStudio((s) => ({ ...s, activeCanvas: mode }))}
              onSyncPedicureFromHand={handleSyncPedicure}
              onUpdatePedicure={handleUpdatePedicure}
              onOpenTechCard={() => openTechCardFor('live')}
              t={t}
            />
          </Suspense>
        );
      case 'press_on_sizer':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <PressOnSizerPanel
              profile={pressOnProfile}
              remainingUses={UsageTracker.getRemainingUses(usage, 'press_on_sizer', isPro)}
              isPro={isPro}
              onSaveProfile={handleSavePressOnProfile}
              t={t}
            />
          </Suspense>
        );
      case 'price_estimator':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <EstimatorPanel
              state={studio}
              currency={currency}
              remainingUses={UsageTracker.getRemainingUses(usage, 'price_estimator', isPro)}
              isPro={isPro}
              onConsumeEstimate={() => true}
              t={t}
            />
          </Suspense>
        );
      case 'wardrobe_countdown':
        return (
          <Suspense fallback={<StudioSkeleton variant="panel" />}>
            <WardrobeCountdownPanel
              savedDesigns={savedDesigns}
              events={events}
              remainingUses={UsageTracker.getRemainingUses(usage, 'wardrobe_countdown', isPro)}
              isPro={isPro}
              onSaveDesign={handleSaveDesign}
              onLoadDesign={(d) => setStudio(d.state)}
              onDeleteDesign={handleDeleteDesign}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
              onOpenTechCard={(sourceId) => openTechCardFor(sourceId)}
              t={t}
            />
          </Suspense>
        );
    }
  };

  const priceFormatted = CURRENCIES[currency].proPriceFormatted;
  const isLoggedInPro = Boolean(session && isPro);
  const trialEligible = trialDays > 0 && !session?.trialUsed;
  const isTrialEndingIn24h = useMemo(() => {
    if (session?.subscriptionStatus !== 'trialing' || !session?.trialEnd) return false;
    const endMs = new Date(session.trialEnd).getTime();
    const diffMs = endMs - Date.now();
    return Number.isFinite(endMs) && diffMs > 0 && diffMs <= 24 * 60 * 60 * 1000;
  }, [session?.subscriptionStatus, session?.trialEnd]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#FAF8F7] text-[#1E1818]">
      <OfflineIndicator message={t.pwa.offlineBanner} />

      {!adLandingMode && (
        <>
          {/* Strict 3-Zone Luxury Atelier Top Navigation Bar */}
          <header className="sticky top-0 z-30 pt-safe w-full max-w-full bg-[#FAF8F7]/92 backdrop-blur-xl border-b border-[#E5DDDB]">
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C5A267]/45 to-transparent" />
            <div className="max-w-[1440px] w-full mx-auto px-2.5 sm:px-4 lg:px-8 h-14 lg:h-[72px] flex items-center justify-between gap-1.5 sm:gap-2 lg:gap-8">
              {/* Zone 1: Atelier Monogram & Wordmark */}
              <a
                href="#overview"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileNavOpen(false);
                  navigateLanding();
                }}
                className="group inline-flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink lg:shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B4D]/40 rounded-lg"
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 32 32"
                  fill="none"
                  aria-hidden="true"
                  className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 shrink-0 transition-transform duration-200 group-hover:scale-[1.04]"
                >
                  <rect
                    x="1"
                    y="1"
                    width="30"
                    height="30"
                    rx="9"
                    fill="#FFFFFF"
                    stroke="#DFD5D2"
                    strokeWidth="1"
                  />
                  <path
                    d="M16 5.5C13.1 5.5 10.7 9.4 10.7 15.9C10.7 21.5 12.8 26.2 16 26.2C19.2 26.2 21.3 21.5 21.3 15.9C21.3 9.4 18.9 5.5 16 5.5Z"
                    fill="#8C3B4D"
                  />
                  <path
                    d="M11.8 11C13 8.2 14.4 6.5 16 6.5C17.6 6.5 19 8.2 20.2 11C18.8 9.8 17.4 9.3 16 9.3C14.6 9.3 13.2 9.8 11.8 11Z"
                    fill="#D4B27A"
                  />
                  <path
                    d="M13 11.8C12.5 14.3 12.5 18.6 13.2 21.9"
                    stroke="#FAF8F7"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                </svg>
                <span className="font-display text-[15px] sm:text-xl lg:text-[26px] font-semibold tracking-[-0.015em] text-[#1E1818] truncate">
                  {studio.brandName === 'Ime Beauty' ? (
                    <>
                      <span>Ime</span>{' '}
                      <span className="text-[#8C3B4D] italic font-normal">Beauty</span>
                    </>
                  ) : (
                    studio.brandName
                  )}
                </span>
              </a>

              {/* Zone 2: Primary Atelier Navigation Menu */}
              <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-[0.02em] text-[#6B5E5B]">
                <button
                  type="button"
                  onClick={navigateLanding}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#8C3B4D] after:transition-transform after:duration-200 after:origin-center ${
                    view === 'landing' && !upgradeModalOpen && !accountModalOpen
                      ? 'text-[#1E1818] after:scale-x-100'
                      : 'hover:text-[#1E1818] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {landingCopy.navHome}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDomain(activeDomain)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#8C3B4D] after:transition-transform after:duration-200 after:origin-center ${
                    view === 'studio' && !upgradeModalOpen && !accountModalOpen
                      ? 'text-[#1E1818] after:scale-x-100'
                      : 'hover:text-[#1E1818] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {t.navStudio}
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenVault('lookbook')}
                  className={`relative py-2 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#8C3B4D] after:transition-transform after:duration-200 after:origin-center ${
                    view === 'vault' && !upgradeModalOpen && !accountModalOpen
                      ? 'text-[#1E1818] after:scale-x-100'
                      : 'hover:text-[#1E1818] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  <span>{beautyCopy.navVault}</span>
                  {urgent24hSessions.length > 0 && (
                    <span className="font-mono-num text-[10px] font-semibold text-[#8C3B4D]">
                      ({urgent24hSessions.length})
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (view === 'landing') {
                      document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      openPricingModal();
                    }
                  }}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#8C3B4D] after:transition-transform after:duration-200 after:origin-center ${
                    upgradeModalOpen
                      ? 'text-[#1E1818] after:scale-x-100'
                      : 'hover:text-[#1E1818] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {t.navPricing}
                </button>
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(true)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#8C3B4D] after:transition-transform after:duration-200 after:origin-center ${
                    accountModalOpen
                      ? 'text-[#1E1818] after:scale-x-100'
                      : 'hover:text-[#1E1818] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {t.navAccount}
                </button>
              </nav>

              {/* Zone 3: Sign In / Sign Up when logged out + Pro CTA + Mobile Menu Toggle */}
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                {!session && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      setAccountModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border border-[#DFD5D2] bg-white px-2 sm:px-3.5 lg:px-4 py-1.5 sm:py-2 text-[10.5px] sm:text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D]/50 hover:text-[#8C3B4D] transition-colors whitespace-nowrap shrink-0 min-h-[32px] sm:min-h-[40px] max-w-[92px] sm:max-w-none"
                  >
                    <User className="hidden min-[360px]:inline-block w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#8C3B4D] shrink-0" />
                    <span className="sm:hidden truncate">{t.accountModal.signInTab}</span>
                    <span className="hidden sm:inline">
                      {language === 'en' ? 'Sign In / Sign Up' : beautyCopy.vault.signInBtn}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    if (isLoggedInPro) {
                      setAccountModalOpen(true);
                    } else {
                      openPricingModal();
                    }
                  }}
                  className={`inline-flex items-center justify-center gap-1 sm:gap-2 rounded-full px-2 sm:px-3.5 lg:px-5 py-1.5 sm:py-2 text-[10.5px] sm:text-xs font-semibold tracking-[0.01em] transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[32px] sm:min-h-[40px] ${
                    isLoggedInPro
                      ? 'bg-[#1E1818] text-white ring-1 ring-[#C5A267]/40 hover:bg-[#2B2323]'
                      : 'bg-gradient-to-b from-[#964255] to-[#7B3041] text-white ring-1 ring-[#C5A267]/25 shadow-[0_4px_14px_rgba(140,59,77,0.20)] hover:shadow-[0_6px_18px_rgba(140,59,77,0.28)]'
                  }`}
                >
                  <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E3C58E] shrink-0" />
                  <span className="sm:hidden">
                    {isLoggedInPro ? (
                      t.proBadge
                    ) : (
                      <>
                        Pro<span className="hidden min-[380px]:inline"> · {priceFormatted}</span>
                      </>
                    )}
                  </span>
                  <span className="hidden sm:inline">
                    {isLoggedInPro ? t.proActive : `${t.goPro} · ${priceFormatted}`}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobileNavOpen}
                  onClick={() => setMobileNavOpen((prev) => !prev)}
                  className="lg:hidden inline-flex items-center justify-center rounded-full border border-[#DFD5D2] bg-white w-8 h-8 sm:w-10 sm:h-10 text-[#1E1818] hover:border-[#8C3B4D]/50 transition-colors shrink-0"
                >
                  {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Mobile & Tablet Navigation Drawer */}
            {mobileNavOpen && (
              <nav
                aria-label="Mobile navigation"
                className="lg:hidden border-t border-[#E5DDDB] bg-white/98 px-3 sm:px-4 py-3 space-y-1 max-h-[calc(100vh-4rem)] overflow-y-auto"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    navigateLanding();
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    view === 'landing' && !upgradeModalOpen && !accountModalOpen
                      ? 'bg-[#FAF3F5] text-[#8C3B4D] font-semibold'
                      : 'text-[#1E1818] hover:bg-[#FAF8F7]'
                  }`}
                >
                  <span>{landingCopy.navHome}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    handleSelectDomain(activeDomain);
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    view === 'studio' && !upgradeModalOpen && !accountModalOpen
                      ? 'bg-[#FAF3F5] text-[#8C3B4D] font-semibold'
                      : 'text-[#1E1818] hover:bg-[#FAF8F7]'
                  }`}
                >
                  <span>{t.navStudio}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    handleOpenVault('lookbook');
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    view === 'vault' && !upgradeModalOpen && !accountModalOpen
                      ? 'bg-[#FAF3F5] text-[#8C3B4D] font-semibold'
                      : 'text-[#1E1818] hover:bg-[#FAF8F7]'
                  }`}
                >
                  <span>{beautyCopy.navVault}</span>
                  {urgent24hSessions.length > 0 && (
                    <span className="font-mono-num text-xs font-semibold text-[#8C3B4D]">
                      {urgent24hSessions.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    if (view === 'landing') {
                      document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      openPricingModal();
                    }
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[#1E1818] hover:bg-[#FAF8F7] transition-colors"
                >
                  <span>{t.navPricing}</span>
                  <span className="font-mono-num text-xs text-[#8C3B4D]">{priceFormatted}/mo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setAccountModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[#1E1818] hover:bg-[#FAF8F7] transition-colors"
                >
                  <span>{t.navAccount}</span>
                  {!session && (
                    <span className="text-xs font-semibold text-[#8C3B4D]">
                      {language === 'en' ? 'Sign In / Sign Up' : beautyCopy.vault.signInBtn}
                    </span>
                  )}
                </button>
              </nav>
            )}

            {promoBanner.enabled && promoBanner.text && !isLoggedInPro && (
              <button
                type="button"
                onClick={openPricingModal}
                className="w-full bg-[#1E1818] text-[#FAF8F7] px-4 py-1.5 text-center text-[11px] font-medium hover:bg-[#2B2323] transition-colors"
              >
                {promoBanner.text} · <span className="text-[#E3C58E] font-semibold">{priceFormatted}</span>
              </button>
            )}

            {/* Last 24 Hours Free-Trial Pre-Charge Reminder Banner */}
            {isTrialEndingIn24h && !dismissedTrialBanner && (
              <div className="w-full bg-[#1E1818] text-[#FAF8F7] px-4 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs border-b border-[#322929]">
                <span>
                  Your trial ends tomorrow. You will be charged <strong className="text-[#E3C58E]">{priceFormatted}</strong>.
                </span>
                <button
                  type="button"
                  disabled={portalBusy}
                  onClick={() => void handleManageSubscription()}
                  className="underline font-semibold text-[#E3C58E] hover:text-white transition-colors"
                >
                  Manage subscription
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedTrialBanner(true)}
                  aria-label="Dismiss trial reminder"
                  className="p-0.5 text-white/70 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Global 24-Hour Urgent Session Reminder Bar */}
            {urgent24hSessions.length > 0 && !dismissed24hBanner && view !== 'vault' && (
              <div className="w-full bg-[#8C3B4D] text-white px-4 py-1.5 flex items-center justify-center gap-3 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleOpenVault('planner')}
                  className="inline-flex items-center gap-2 font-medium hover:underline"
                >
                  <BellRing className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {beautyCopy.vault.planner.urgentBannerTitle}: {urgent24hSessions[0].title} (
                    {new Date(urgent24hSessions[0].sessionDatetime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    )
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDismissed24hBanner(true)}
                  aria-label="Dismiss reminder"
                  className="p-0.5 text-white/80 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </header>

          {/* Utility Strip (Language, Currency, Install, Admin shortcut) */}
          <div className="max-w-[1440px] w-full mx-auto px-2.5 sm:px-4 lg:px-8 pt-2 sm:pt-2.5 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex items-center gap-2 text-xs text-[#6B5E5B] min-w-0">
              {view !== 'landing' ? (
                <button
                  type="button"
                  onClick={() => setView('landing')}
                  className="font-semibold text-[#8C3B4D] hover:underline whitespace-nowrap"
                >
                  ← {landingCopy.navHome}
                </button>
              ) : (
                <span className="sm:hidden text-[11px] font-medium text-[#6B5E5B] truncate">
                  {isLoggedInPro ? t.proActive : t.freePlan}
                </span>
              )}
              <span className="hidden sm:inline">
                {t.appTagline} · {isLoggedInPro ? t.proActive : t.freePlan}
              </span>
            </div>

            <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 ms-auto min-w-0">
              {isAdminUser && (
                <button
                  type="button"
                  onClick={() => setAdminModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2E0] bg-white px-2.5 sm:px-3 py-1 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] transition-colors whitespace-nowrap shrink-0 min-h-[32px] sm:min-h-[38px]"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8C3B4D]" />
                  <span>Admin</span>
                </button>
              )}
              <label className="inline-flex items-center gap-1 sm:gap-1.5 rounded-xl border border-[#E8E2E0] bg-white px-2 sm:px-2.5 py-1 text-xs text-[#1E1818] min-h-[32px] sm:min-h-[38px] max-w-full">
                <Globe className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0" />
                <select
                  aria-label="Language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="bg-transparent text-[11px] sm:text-xs font-medium focus:outline-none cursor-pointer max-w-[96px] sm:max-w-none truncate"
                >
                  {(['en', 'fr', 'es', 'de', 'it', 'ar'] as LanguageCode[]).map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_META[code].nativeLabel} · {LANGUAGE_META[code].label}
                    </option>
                  ))}
                </select>
              </label>

              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded-xl border border-[#E8E2E0] bg-white px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-mono-num font-medium text-[#1E1818] focus:outline-none cursor-pointer min-h-[32px] sm:min-h-[38px]"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>

              <PWAInstallButton t={t.pwa} />
            </div>
          </div>
        </>
      )}

      {activatingPlan && (
        <div className="max-w-[720px] w-full mx-auto px-4 pt-3">
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[#C5A267]/40 bg-[#FDFBF7] px-4 py-2.5 flex items-center justify-center gap-2.5 text-xs text-[#1E1818] font-medium"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#8C3B4D] animate-spin shrink-0" />
            <span>Activating your plan...</span>
          </div>
        </div>
      )}

      {paywallNotice && (
        <div className="max-w-[720px] w-full mx-auto px-4 pt-3">
          <div className="rounded-xl border border-[#8C3B4D]/30 bg-[#FAF3F5] px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#8C3B4D] font-medium">
            <span>{paywallNotice}</span>
            <button
              type="button"
              onClick={openPricingModal}
              className="underline font-semibold whitespace-nowrap"
            >
              Upgrade
            </button>
          </div>
        </div>
      )}

      {view === 'landing' ? (
        <Suspense fallback={<StudioSkeleton variant="page" />}>
          <LandingPage
            brandName={studio.brandName}
            language={language}
            currency={currency}
            trialDays={trialDays}
            trialEligible={trialEligible}
            isPro={isLoggedInPro}
            dir={dir}
            t={t}
            landingCopy={landingCopy}
            beautyCopy={beautyCopy}
            onEnterStudio={handleEnterStudioFromLanding}
            onSelectDomain={handleSelectDomain}
            onOpenVault={(tab) => handleOpenVault(tab || 'lookbook')}
            onOpenCustomPhoto={() => {
              setActiveDomain('nails');
              setView('studio');
              setPhotoModalKind('hand');
              setPhotoModalOpen(true);
            }}
            onOpenPricing={openPricingModal}
            onOpenAccount={() => setAccountModalOpen(true)}
            onOpenLegal={navigateLegal}
            onOpenCookieSettings={() => setConsentManageOpen(true)}
            onDoNotSell={handleDoNotSell}
            verifiedTestimonials={verifiedTestimonials}
          />
        </Suspense>
      ) : view === 'legal' ? (
        <Suspense fallback={<StudioSkeleton variant="page" />}>
          <LegalPage
            slug={legalSlug}
            brandName={studio.brandName}
            currency={currency}
            onNavigateLegal={navigateLegal}
            onBackHome={navigateLanding}
            onOpenCookieSettings={() => setConsentManageOpen(true)}
            onOpenAccount={() => setAccountModalOpen(true)}
          />
        </Suspense>
      ) : view === 'vault' ? (
        <main className="flex-1 min-w-0 pb-12">
          <Suspense fallback={<StudioSkeleton variant="studio" />}>
            <BeautyVaultHub
              key={`${vaultInitialTab}:${vaultPrefillSessionTitle}`}
              initialTab={vaultInitialTab}
              prefillSessionTitle={vaultPrefillSessionTitle}
              session={session}
              isPro={isLoggedInPro}
              activeDomain={activeDomain}
              nailState={studio}
              jewelryState={jewelryState}
              hairState={hairState}
              lipsState={lipsState}
              eyeState={eyeState}
              beautyProfile={beautyProfile}
              pressOnProfile={pressOnProfile}
              lookbook={lookbook}
              sessions={beautySessions}
              copy={beautyCopy}
              t={t}
              onOpenAccount={() => setAccountModalOpen(true)}
              onRequirePro={() => openProGateReason(beautyCopy.proExportHint)}
              onSaveBeautyProfile={handleSaveBeautyProfile}
              onSaveLook={handleSaveLookbookItem}
              onLoadLook={handleLoadLook}
              onDeleteLook={handleDeleteLookbookItem}
              onAddSession={handleAddBeautySession}
              onDeleteSession={handleDeleteBeautySession}
              onOpenPressOnSizer={() => handleSelectTool('press_on_sizer', true)}
            />
          </Suspense>
        </main>
      ) : (
      <>
      {/* Main Studio Workspace */}
      <main
        className={`flex-1 min-w-0 max-w-[1440px] w-full mx-auto px-2.5 sm:px-6 py-2.5 lg:py-5 flex flex-col gap-4 ${
          adLandingMode
            ? 'pb-24'
            : activeDomain === 'nails'
              ? mobileSheetOpen
                ? 'pb-[390px] lg:pb-8'
                : 'pb-28 lg:pb-8'
              : 'pb-24 lg:pb-10'
        }`}
      >
        {/* Unified Studio Switcher Strip (hidden in single-studio Ad Landing Mode) */}
        {!adLandingMode && (
          <div className="flex items-center justify-between gap-2 sm:gap-3 overflow-x-auto studio-scroll pb-1">
            <div className="inline-flex items-center gap-1 sm:gap-1.5 p-1 rounded-2xl border border-[#E5DDDB] bg-white shrink-0">
              {DOMAIN_ITEMS.map((dom) => {
                const Icon = dom.icon;
                const isActive = activeDomain === dom.id;
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => handleSelectDomain(dom.id)}
                    className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] sm:min-h-[40px] ${
                      isActive
                        ? 'bg-[#8C3B4D] text-white'
                        : 'text-[#5C504E] hover:text-[#1E1818] hover:bg-[#FAF8F7]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{beautyCopy.studioDomains[dom.id]}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleOpenVault('lookbook')}
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-[#E5DDDB] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] whitespace-nowrap min-h-[42px] shrink-0"
            >
              <BookmarkCheck className="w-3.5 h-3.5 text-[#8C3B4D]" />
              <span>{beautyCopy.navVault}</span>
              <span className="font-mono-num text-[11px] text-[#6B5E5B]">({lookbook.length})</span>
            </button>
          </div>
        )}

        {activeDomain === 'nails' ? (
        /* Desktop Split-Screen Layout / Mobile Canvas First (Nail Studio) */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_390px] gap-6 items-start">
          {/* Desktop Left Tool Rail */}
          <aside className="hidden lg:block rounded-3xl border border-[#E8E2E0] bg-white/85 backdrop-blur-md p-3 space-y-1">
            {TOOL_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTool === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTool(item.id, false)}
                  className={`w-full flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-3 text-start transition-colors min-h-[48px] ${
                    isActive
                      ? 'bg-[#8C3B4D] text-white'
                      : 'text-[#1E1818] hover:bg-[#FAF8F7]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#8C3B4D]'}`} />
                    <span className="text-xs font-medium truncate">{t.tools[item.id].title}</span>
                  </div>
                  <span
                    className={`font-mono-num text-[11px] shrink-0 ${
                      isActive ? 'text-white/85' : 'text-[#6B5E5B]'
                    }`}
                  >
                    {!item.isPro ? '∞' : item.id === 'tech_card' || item.id === 'wardrobe_countdown' ? t.proBadge : '∞'}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Center High-Resolution Interactive Canvas */}
          <section
            className={`rounded-2xl sm:rounded-3xl border border-[#E8E2E0] bg-white/90 backdrop-blur-md flex flex-col items-center justify-between transition-all ${
              mobileSheetOpen
                ? 'max-lg:sticky max-lg:top-[60px] max-lg:z-20 p-2.5 lg:p-6 min-h-0 lg:min-h-[600px]'
                : 'p-3 sm:p-6 min-h-[340px] sm:min-h-[420px] lg:min-h-[600px]'
            }`}
          >
            <Suspense fallback={<StudioSkeleton variant="studio" />}>
              <NailCanvas
                state={studio}
                customCanvases={customCanvases}
                compactPreview={mobileSheetOpen}
                onSelectFinger={(finger) => setStudio((s) => ({ ...s, selectedFinger: finger }))}
                onSelectToe={(toe) => setStudio((s) => ({ ...s, selectedToe: toe }))}
                onChangeCanvasMode={(mode) => setStudio((s) => ({ ...s, activeCanvas: mode }))}
                onChangeBackgroundMode={(canvasBackgroundMode) =>
                  setStudio((s) => ({ ...s, canvasBackgroundMode }))
                }
                onOpenCustomPhotoModal={(kind) => {
                  setPhotoModalKind(kind);
                  setPhotoModalOpen(true);
                }}
                t={t}
              />
            </Suspense>

            {/* Unboxed Live Spec Readout Bar */}
            <div
              className={`w-full mt-3 lg:mt-4 pt-2.5 lg:pt-3 border-t border-[#E8E2E0] items-center justify-between gap-2 text-xs text-[#6B5E5B] ${
                mobileSheetOpen ? 'hidden lg:flex' : 'flex flex-wrap'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: activeDesign.color }}
                />
                <span className="font-medium text-[#1E1818] truncate">
                  {activeDesign.brandLabel || activeDesign.color}
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{t.finishes[activeDesign.finish]}</span>
              </div>
              <div className="font-mono-num whitespace-nowrap">
                {t.shapes[studio.shape]} · {t.lengths[studio.length]}
              </div>
            </div>
          </section>

          {/* Desktop Right Inspector Panel */}
          <aside className="hidden lg:block rounded-3xl border border-[#E8E2E0] bg-white/90 backdrop-blur-md p-6">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E8E2E0]">
              <h2 className="font-display text-2xl font-semibold text-[#1E1818]">
                {t.tools[activeTool].title}
              </h2>
              {TOOL_ITEMS.find((i) => i.id === activeTool)?.isPro && (
                <span className="text-xs font-mono-num font-medium text-[#8C3B4D]">
                  {isLoggedInPro ? t.proActive : t.freePlan}
                </span>
              )}
            </div>
            {renderActivePanel()}
          </aside>
        </div>
        ) : activeDomain === 'jewelry' ? (
          <Suspense fallback={<StudioSkeleton variant="studio" />}>
            <JewelryStudio
              state={jewelryState}
              nailState={studio}
              customCanvases={customCanvases}
              croppedPhotos={beautyProfile.croppedPhotos}
              isPro={isLoggedInPro}
              copy={beautyCopy}
              t={t}
              onChange={handleJewelryChange}
              onOpenNailCustomPhoto={() => {
                setPhotoModalKind('hand');
                setPhotoModalOpen(true);
              }}
              onOpenCroppedPhoto={(zone) => setCroppedModalZone(zone)}
              onRemoveCroppedPhoto={(zone) => void handleRemoveCroppedPhoto(zone)}
              onGoToNailStudio={() => handleSelectDomain('nails')}
              onSaveLook={() => handleOpenVault('lookbook')}
              onRequirePro={() => openProGateReason(beautyCopy.proExportHint)}
            />
          </Suspense>
        ) : activeDomain === 'hair' ? (
          <Suspense fallback={<StudioSkeleton variant="studio" />}>
            <HairStudio
              state={hairState}
              brandName={studio.brandName}
              skinToneId={studio.skinToneId}
              croppedPhotos={beautyProfile.croppedPhotos}
              isPro={isLoggedInPro}
              copy={beautyCopy}
              onChange={handleHairChange}
              onOpenCroppedPhoto={(zone) => setCroppedModalZone(zone)}
              onRemoveCroppedPhoto={(zone) => void handleRemoveCroppedPhoto(zone)}
              onScheduleRootTouchUp={(shadeLabel) =>
                handleOpenVault('planner', `${beautyCopy.hair.modes.root_touchup} · ${shadeLabel}`)
              }
              onSaveLook={() => handleOpenVault('lookbook')}
              onRequirePro={() => openProGateReason(beautyCopy.proExportHint)}
            />
          </Suspense>
        ) : activeDomain === 'lips' ? (
          <Suspense fallback={<StudioSkeleton variant="studio" />}>
            <LipsStudio
              state={lipsState}
              brandName={studio.brandName}
              skinToneId={studio.skinToneId}
              activeNailColor={activeDesign.color}
              activeNailLabel={activeDesign.brandLabel}
              croppedPhotos={beautyProfile.croppedPhotos}
              isPro={isLoggedInPro}
              copy={beautyCopy}
              onChange={handleLipsChange}
              onOpenCroppedPhoto={(zone) => setCroppedModalZone(zone)}
              onRemoveCroppedPhoto={(zone) => void handleRemoveCroppedPhoto(zone)}
              onSaveLook={() => handleOpenVault('lookbook')}
              onRequirePro={() => openProGateReason(beautyCopy.proExportHint)}
            />
          </Suspense>
        ) : activeDomain === 'eyes' ? (
          <Suspense fallback={<StudioSkeleton variant="studio" />}>
            <EyeStudio
              state={eyeState}
              brandName={studio.brandName}
              skinToneId={studio.skinToneId}
              croppedPhotos={beautyProfile.croppedPhotos}
              isPro={isLoggedInPro}
              copy={beautyCopy}
              onChange={handleEyeChange}
              onOpenCroppedPhoto={(zone) => setCroppedModalZone(zone)}
              onRemoveCroppedPhoto={(zone) => void handleRemoveCroppedPhoto(zone)}
              onSaveLook={() => handleOpenVault('lookbook')}
              onRequirePro={() => openProGateReason(beautyCopy.proExportHint)}
            />
          </Suspense>
        ) : activeDomain === 'perfume' ? (
          <Suspense fallback={<StudioSkeleton variant="studio" />}>
            <PerfumeStudio
              brandName={studio.brandName}
              isPro={isLoggedInPro}
              dir={dir}
              beautyCopy={beautyCopy}
              ritualCopy={ritualCopy}
              savedSignatureId={savedSignaturePerfume}
              onSaveSignature={handleSaveSignaturePerfume}
              onApplyBeautyPairing={handleApplyScentBeautyPairing}
              onRequirePro={() => openProGateReason(beautyCopy.proExportHint)}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<StudioSkeleton variant="studio" />}>
            <BookStudio
              beautyCopy={beautyCopy}
              ritualCopy={ritualCopy}
              savedBookIds={savedBookIds}
              onToggleSaveBook={handleToggleSaveBook}
              onScheduleReadingSession={(bookTitle) => handleOpenVault('planner', bookTitle)}
              onApplyBookAesthetic={handleApplyBookAesthetic}
            />
          </Suspense>
        )}
      </main>

      {/* Single Sticky Ad Landing Mode CTA OR Regular Mobile Bottom Bar */}
      {adLandingMode ? (
        <div className="fixed bottom-0 inset-x-0 z-40 pb-safe border-t border-[#E5DDDB] bg-white/95 backdrop-blur-xl px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                setAdLandingMode(false);
                handleOpenVault('lookbook');
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#8C3B4D] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(140,59,77,0.28)] hover:bg-[#762E3E] transition-colors min-h-[48px]"
            >
              <BookmarkCheck className="w-4 h-4" />
              <span>Save my look — free</span>
            </button>
          </div>
        </div>
      ) : activeDomain === 'nails' ? (
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe">
        <div className="rounded-t-3xl border-t border-[#E8E2E0] bg-white/95 backdrop-blur-xl shadow-[0_-12px_32px_rgba(30,24,24,0.10)]">
          {/* Grab Handle & Toggle Row */}
          <div
            onTouchStart={(e) => {
              sheetDragStartY.current = e.touches[0].clientY;
            }}
            onTouchEnd={(e) => {
              if (sheetDragStartY.current === null) return;
              const delta = e.changedTouches[0].clientY - sheetDragStartY.current;
              if (delta < -25) setMobileSheetOpen(true);
              else if (delta > 25) setMobileSheetOpen(false);
              sheetDragStartY.current = null;
            }}
            className="px-4 pt-2 pb-1.5 flex items-center justify-between"
          >
            <button
              type="button"
              onClick={() => {
                triggerTactile(6);
                setMobileSheetOpen((v) => !v);
              }}
              aria-label="Toggle studio drawer"
              className="flex items-center gap-2 text-xs font-semibold text-[#1E1818] min-h-[34px]"
            >
              <span>{t.tools[activeTool].title}</span>
              {mobileSheetOpen ? <ChevronDown className="w-4 h-4 text-[#6B5E5B]" /> : <ChevronUp className="w-4 h-4 text-[#8C3B4D]" />}
            </button>

            <div className="w-10 h-1 rounded-full bg-[#D8D0CE] mx-auto" />

            <span className="font-mono-num text-[11px] text-[#6B5E5B]">
              {TOOL_ITEMS.find((i) => i.id === activeTool)?.isPro
                ? isPro
                  ? t.proBadge
                  : getFeatureLimit(activeTool as ProFeatureKey) === 0
                    ? t.proBadge
                    : `${UsageTracker.getRemainingUses(usage, activeTool as ProFeatureKey, isPro)}/${getFeatureLimit(activeTool as ProFeatureKey)}`
                : t.freePlan}
            </span>
          </div>

          {/* Expanded Tool Panel Content */}
          {mobileSheetOpen && (
            <div className="max-h-[34vh] overflow-y-auto studio-scroll px-4 pt-2 pb-4 border-t border-[#E8E2E0]/70">
              {renderActivePanel()}
            </div>
          )}

          {/* Horizontal Thumb-Zone Tool Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto studio-scroll px-3 py-2 border-t border-[#E8E2E0]">
            {TOOL_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTool === item.id;
              const remaining = item.isPro
                ? UsageTracker.getRemainingUses(usage, item.id as ProFeatureKey, isPro)
                : Infinity;
              const limit = item.isPro ? getFeatureLimit(item.id as ProFeatureKey) : Infinity;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTool(item.id, true)}
                  className={`flex flex-col items-center justify-center rounded-xl px-3 py-1.5 shrink-0 min-h-[46px] min-w-[74px] transition-colors ${
                    isActive
                      ? 'bg-[#8C3B4D] text-white'
                      : 'bg-[#FAF8F7] text-[#6B5E5B]'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <Icon className="w-3.5 h-3.5" />
                    {item.isPro && !isPro && (
                      <span className={`font-mono-num text-[10px] ${isActive ? 'text-white/90' : 'text-[#8C3B4D]'}`}>
                        {limit === 0 ? t.proBadge : `${remaining}/${limit}`}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap max-w-[82px] truncate">
                    {t.tools[item.id].title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      ) : (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe border-t border-[#E5DDDB] bg-white/95 backdrop-blur-xl">
          <div className="flex items-center gap-1 overflow-x-auto studio-scroll px-2 py-1.5">
            {DOMAIN_ITEMS.map((dom) => {
              const Icon = dom.icon;
              const isActive = activeDomain === dom.id;
              return (
                <button
                  key={dom.id}
                  type="button"
                  onClick={() => handleSelectDomain(dom.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold min-h-[44px] shrink-0 ${
                    isActive ? 'text-[#8C3B4D] bg-[#FAF3F5]' : 'text-[#6B5E5B]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="whitespace-nowrap">{beautyCopy.studioDomains[dom.id]}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleOpenVault('lookbook')}
              className="flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold text-[#6B5E5B] min-h-[44px] shrink-0"
            >
              <BookmarkCheck className="w-4 h-4 text-[#8C3B4D]" />
              <span className="whitespace-nowrap">{beautyCopy.navVault}</span>
            </button>
          </div>
        </nav>
      )}
      </>
      )}

      {/* Lazy Modals wrapped in Suspense */}
      {upgradeModalOpen && (
        <Suspense fallback={null}>
          <UpgradeModal
            isOpen={upgradeModalOpen}
            triggeredFeature={triggeredFeature}
            customTriggerLabel={customTriggerLabel}
            currency={currency}
            trialDays={trialDays}
            trialEligible={trialEligible}
            isLoading={checkoutBusy}
            checkoutSession={pendingCheckoutSession}
            checkoutError={checkoutError}
            onClose={() => {
              setUpgradeModalOpen(false);
              setTriggeredFeature(null);
              setCustomTriggerLabel(null);
              setPendingCheckoutSession(null);
              setCheckoutError(null);
            }}
            onStartCheckout={() => void handleStartCheckout()}
            onVerifyCheckout={handleVerifyCheckout}
            onOpenTerms={() => {
              setUpgradeModalOpen(false);
              navigateLegal('terms');
            }}
            t={t}
          />
        </Suspense>
      )}

      {accountModalOpen && (
        <Suspense fallback={null}>
          <AccountModal
            isOpen={accountModalOpen}
            brandName={studio.brandName}
            session={session}
            isPro={isLoggedInPro}
            usage={usage}
            portalBusy={portalBusy}
            portalUrl={portalUrl}
            portalError={portalError}
            onClose={() => {
              setAccountModalOpen(false);
              setPortalUrl(null);
              setPortalError(null);
            }}
            onChangeBrandName={(brandName) => setStudio((s) => ({ ...s, brandName }))}
            onRegister={handleRegister}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onDeleteAccount={handleDeleteAccount}
            onOpenUpgrade={openPricingModal}
            onManageSubscription={handleManageSubscription}
            onOpenAdmin={() => setAdminModalOpen(true)}
            t={t}
          />
        </Suspense>
      )}

      {isAdminUser && adminModalOpen && (
        <Suspense fallback={null}>
          <AdminDashboardModal
            isOpen={adminModalOpen}
            language={language}
            adminEmail={session?.email || ADMIN_EMAIL}
            onClose={() => setAdminModalOpen(false)}
            onSettingsApplied={handleAdminSettingsApplied}
          />
        </Suspense>
      )}

      {photoModalOpen && (
        <Suspense fallback={null}>
          <CustomPhotoModal
            isOpen={photoModalOpen}
            initialKind={photoModalKind}
            customCanvases={customCanvases}
            studioState={studio}
            onClose={() => setPhotoModalOpen(false)}
            onSaveCanvas={async (kind, template) => {
              const res = await SupabaseService.saveCustomCanvas(kind, template, session?.id);
              setCustomCanvases(res.canvases);
              setStudio((s) => ({
                ...s,
                canvasBackgroundMode: 'custom_photo',
                activeCanvas: s.activeCanvas === 'split' ? 'split' : kind,
              }));
              return { cloudSynced: res.cloudSynced, warning: res.warning };
            }}
            onDeleteCanvas={async (kind) => {
              const res = await SupabaseService.saveCustomCanvas(kind, null, session?.id);
              setCustomCanvases(res.canvases);
            }}
            t={t}
          />
        </Suspense>
      )}

      {croppedModalZone && (
        <Suspense fallback={null}>
          <CroppedPhotoModal
            key={`${croppedModalZone}-${eyeState.activeTab}`}
            isOpen={Boolean(croppedModalZone)}
            zone={croppedModalZone}
            initialEyeGuide={eyeState.activeTab}
            existingDataUrl={beautyProfile.croppedPhotos[croppedModalZone]}
            copy={beautyCopy}
            onClose={() => setCroppedModalZone(null)}
            onSavePhoto={(zone, dataUrl) => void handleSaveCroppedPhoto(zone, dataUrl)}
          />
        </Suspense>
      )}

      {/* Region-Aware Privacy & Cookie Consent Banner + Settings Modal */}
      <ConsentBanner
        visible={consentBannerVisible}
        manageOpen={consentManageOpen}
        currentPrefs={consentPrefs}
        onAcceptAll={() => applyConsentChoice({ analytics: true, marketing: true, doNotSell: false })}
        onRejectAll={() => applyConsentChoice({ analytics: false, marketing: false, doNotSell: false })}
        onSavePreferences={(prefs) =>
          applyConsentChoice({ analytics: prefs.analytics, marketing: prefs.marketing, doNotSell: !prefs.marketing && Boolean(consentPrefs?.doNotSell) })
        }
        onOpenManage={() => setConsentManageOpen(true)}
        onCloseManage={() => setConsentManageOpen(false)}
        onOpenCookiesPolicy={() => {
          setConsentManageOpen(false);
          navigateLegal('cookies');
        }}
      />
    </div>
  );
}
