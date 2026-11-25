import { CurrencyCode } from '../types/studio';
import { CURRENCIES } from '../utils/currency';
import { setRuntimeFreeTrialLimit } from './usageTracker';

export interface AdAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  fbclid?: string;
}

export interface PublicSiteConfig {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  supabaseAdminConfigured?: boolean;
  metaPixelId?: string;
  ga4Id?: string;
  gtmId?: string;
  tiktokPixelId?: string;
  pinterestTagId?: string;
  promoBannerEnabled?: boolean;
  promoBannerText?: string;
  freeTrialLimit?: number;
  defaultBrandName?: string;
}

const ATTR_STORAGE_KEY = 'nailcraft_ad_attribution_v1';
const TRACKED_PURCHASES_KEY = 'nailcraft_tracked_purchases_v1';

type TrackerFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: (...args: unknown[]) => void;
};

type TtqTracker = {
  methods?: string[];
  setAndDefer?: (t: unknown, e: string) => void;
  instance?: (t: string) => unknown;
  load?: (id: string) => void;
  page?: () => void;
  track?: (event: string, data?: Record<string, unknown>) => void;
  [key: string]: unknown;
};

declare global {
  interface Window {
    fbq?: TrackerFn;
    _fbq?: TrackerFn;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    ttq?: TtqTracker;
    pintrk?: TrackerFn;
  }
}

let initializedMetaPixelId = '';
let initializedGa4Id = '';
let initializedGtmId = '';
let initializedTiktokId = '';
let initializedPinterestId = '';
let customizeTracked = false;

function readAttribution(): AdAttribution {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(ATTR_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdAttribution) : {};
  } catch {
    return {};
  }
}

function captureAttributionFromUrl(): AdAttribution {
  if (typeof window === 'undefined') return {};
  const existing = readAttribution();
  const params = new URLSearchParams(window.location.search);
  const next: AdAttribution = {
    utmSource: params.get('utm_source') || existing.utmSource,
    utmMedium: params.get('utm_medium') || existing.utmMedium,
    utmCampaign: params.get('utm_campaign') || existing.utmCampaign,
    utmContent: params.get('utm_content') || existing.utmContent,
    fbclid: params.get('fbclid') || existing.fbclid,
  };
  try {
    window.sessionStorage.setItem(ATTR_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

function injectMetaPixel(pixelId: string) {
  if (typeof window === 'undefined' || !pixelId || initializedMetaPixelId === pixelId) return;
  if (!/^\d{6,24}$/.test(pixelId)) return;
  initializedMetaPixelId = pixelId;

  if (!window.fbq) {
    const fbq: TrackerFn = function (...args: unknown[]) {
      if (fbq.callMethod) {
        fbq.callMethod(...args);
      } else {
        fbq.queue = fbq.queue || [];
        fbq.queue.push(args);
      }
    };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.push = fbq;
    window.fbq = fbq;
    if (!window._fbq) window._fbq = fbq;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
}

function injectGa4(ga4Id: string) {
  if (typeof window === 'undefined' || !ga4Id || initializedGa4Id === ga4Id) return;
  const clean = ga4Id.trim().toUpperCase();
  if (!/^G-[A-Z0-9]{4,16}$/.test(clean)) return;
  initializedGa4Id = clean;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function (...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
  }
  window.gtag('config', clean);

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(clean)}`;
  document.head.appendChild(script);
}

function injectGtm(gtmId: string) {
  if (typeof window === 'undefined' || !gtmId || initializedGtmId === gtmId) return;
  const clean = gtmId.trim().toUpperCase();
  if (!/^GTM-[A-Z0-9]{4,12}$/.test(clean)) return;
  initializedGtmId = clean;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(clean)}`;
  document.head.appendChild(script);
}

function injectTiktokPixel(pixelId: string) {
  if (typeof window === 'undefined' || !pixelId || initializedTiktokId === pixelId) return;
  const clean = pixelId.trim();
  if (!/^[A-Z0-9]{8,30}$/i.test(clean)) return;
  initializedTiktokId = clean;

  if (!window.ttq) {
    const queue: unknown[][] = [];
    const ttqProxy: TtqTracker = {
      load: (id: string) => queue.push(['load', id]),
      page: () => queue.push(['page']),
      track: (ev: string, data?: Record<string, unknown>) => queue.push(['track', ev, data]),
      _i: {} as Record<string, unknown>,
      _q: queue,
    };
    window.ttq = ttqProxy;
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(clean)}&lib=ttq`;
  document.head.appendChild(script);
  window.ttq.load?.(clean);
  window.ttq.page?.();
}

function injectPinterestTag(tagId: string) {
  if (typeof window === 'undefined' || !tagId || initializedPinterestId === tagId) return;
  const clean = tagId.trim();
  if (!/^\d{8,20}$/.test(clean)) return;
  initializedPinterestId = clean;

  if (!window.pintrk) {
    const pintrk: TrackerFn = function (...args: unknown[]) {
      pintrk.queue = pintrk.queue || [];
      pintrk.queue.push(args);
    };
    pintrk.queue = [];
    pintrk.version = '3.0';
    window.pintrk = pintrk;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://s.pinimg.com/ct/core.js';
    document.head.appendChild(script);
  }

  window.pintrk('load', clean);
  window.pintrk('page');
}

function fireFbq(eventName: string, params?: Record<string, unknown>, eventId?: string) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  try {
    if (eventId) {
      window.fbq('track', eventName, params || {}, { eventID: eventId });
    } else if (params) {
      window.fbq('track', eventName, params);
    } else {
      window.fbq('track', eventName);
    }
  } catch {
    // Non-blocking
  }
}

function fireGtag(eventName: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, params || {});
  } catch {
    // Non-blocking
  }
}

function fireTiktok(eventName: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined' || typeof window.ttq?.track !== 'function') return;
  try {
    window.ttq.track(eventName, params);
  } catch {
    // Non-blocking
  }
}

function firePinterest(eventName: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined' || typeof window.pintrk !== 'function') return;
  try {
    window.pintrk('track', eventName, params);
  } catch {
    // Non-blocking
  }
}

export const Analytics = {
  applyPublicConfig(cfg: PublicSiteConfig): void {
    const buildPixel = ((import.meta.env.VITE_META_PIXEL_ID as string | undefined) || '').trim();
    const effectiveMeta = (cfg.metaPixelId || buildPixel || '').trim();
    if (effectiveMeta) injectMetaPixel(effectiveMeta);
    if (cfg.ga4Id) injectGa4(cfg.ga4Id);
    if (cfg.gtmId) injectGtm(cfg.gtmId);
    if (cfg.tiktokPixelId) injectTiktokPixel(cfg.tiktokPixelId);
    if (cfg.pinterestTagId) injectPinterestTag(cfg.pinterestTagId);
    if (typeof cfg.freeTrialLimit === 'number') {
      setRuntimeFreeTrialLimit(cfg.freeTrialLimit);
    }
  },

  async init(): Promise<PublicSiteConfig | null> {
    captureAttributionFromUrl();
    const buildPixel = ((import.meta.env.VITE_META_PIXEL_ID as string | undefined) || '').trim();
    if (buildPixel) {
      injectMetaPixel(buildPixel);
    }
    try {
      const res = await fetch('/api/config', { credentials: 'include' });
      if (!res.ok) return null;
      const cfg = (await res.json()) as PublicSiteConfig;
      if (cfg) {
        this.applyPublicConfig(cfg);
        return cfg;
      }
    } catch {
      // Ignore config fetch failure
    }
    return null;
  },

  getAttribution(): AdAttribution {
    return captureAttributionFromUrl();
  },

  trackCustomize(): void {
    if (customizeTracked) return;
    customizeTracked = true;
    fireFbq('CustomizeProduct', { content_name: 'NailCraft Studio Canvas' });
    fireGtag('customize_product', { item_name: 'NailCraft Studio Canvas' });
  },

  trackPaywallView(feature?: string | null): void {
    const label = feature || 'NailCraft Studio Pro Paywall';
    fireFbq('ViewContent', { content_name: label, content_category: 'subscription' });
    fireGtag('view_item', { item_name: label, item_category: 'subscription' });
    fireTiktok('ViewContent', { content_name: label });
    firePinterest('pagevisit', { event_id: label });
  },

  trackCompleteRegistration(): void {
    fireFbq('CompleteRegistration', { content_name: 'NailCraft Studio Account' });
    fireGtag('sign_up', { method: 'email' });
    fireTiktok('CompleteRegistration');
    firePinterest('signup');
  },

  trackInitiateCheckout(currency: CurrencyCode): void {
    const cfg = CURRENCIES[currency] || CURRENCIES.USD;
    fireFbq('InitiateCheckout', {
      value: cfg.proNumeric,
      currency: cfg.code,
      content_name: 'NailCraft Studio Pro Monthly',
    });
    fireGtag('begin_checkout', { value: cfg.proNumeric, currency: cfg.code });
    fireTiktok('InitiateCheckout', { value: cfg.proNumeric, currency: cfg.code });
    firePinterest('initiatecheckout', { value: cfg.proNumeric, currency: cfg.code });
  },

  trackPurchase(currency: CurrencyCode, sessionId?: string): void {
    if (typeof window !== 'undefined' && sessionId) {
      try {
        const raw = window.sessionStorage.getItem(TRACKED_PURCHASES_KEY);
        const list = raw ? (JSON.parse(raw) as string[]) : [];
        if (list.includes(sessionId)) return;
        window.sessionStorage.setItem(TRACKED_PURCHASES_KEY, JSON.stringify([...list, sessionId]));
      } catch {
        // Ignore storage error
      }
    }
    const cfg = CURRENCIES[currency] || CURRENCIES.USD;
    fireFbq(
      'Purchase',
      {
        value: cfg.proNumeric,
        currency: cfg.code,
        content_name: 'NailCraft Studio Pro Monthly',
      },
      sessionId
    );
    fireGtag('purchase', {
      transaction_id: sessionId,
      value: cfg.proNumeric,
      currency: cfg.code,
    });
    fireTiktok('CompletePayment', { value: cfg.proNumeric, currency: cfg.code });
    firePinterest('checkout', { value: cfg.proNumeric, currency: cfg.code, order_id: sessionId });
  },
};
