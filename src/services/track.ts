import { ConsentService } from './consentService';

export type TrackEventMap = {
  StudioOpened: { studio: string };
  FirstColorApplied: { studio: string };
  LookSaved: { count: number };
  PaywallViewed: { feature: string };
  ExportClicked: { feature: string };
  CompleteRegistration: Record<string, never>;
  Lead: { source: string };
  InitiateCheckout: { currency: string; value: number };
  StartTrial: { currency: string; value: number; event_id: string };
  Purchase: { currency: string; value: number; event_id: string };
};

export type TrackEventName = keyof TrackEventMap;

const TRACKED_PURCHASES_KEY = 'nailcraft_tracked_purchases_v1';
const firstColorTrackedStudios = new Set<string>();

function isDuplicatePurchase(eventId: string): boolean {
  if (typeof window === 'undefined' || !eventId) return false;
  try {
    const raw = window.sessionStorage.getItem(TRACKED_PURCHASES_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    if (list.includes(eventId)) return true;
    window.sessionStorage.setItem(TRACKED_PURCHASES_KEY, JSON.stringify([...list, eventId]));
    return false;
  } catch {
    return false;
  }
}

function sendMeta(
  method: 'track' | 'trackCustom',
  eventName: string,
  params?: Record<string, unknown>,
  eventId?: string
) {
  if (!ConsentService.hasMarketingConsent()) return;
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  try {
    if (eventId) {
      window.fbq(method, eventName, params || {}, { eventID: eventId });
    } else if (params && Object.keys(params).length > 0) {
      window.fbq(method, eventName, params);
    } else {
      window.fbq(method, eventName);
    }
  } catch {
    // Non-blocking telemetry
  }
}

function sendGa4(eventName: string, params?: Record<string, unknown>) {
  if (!ConsentService.hasAnalyticsConsent()) return;
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, params || {});
  } catch {
    // Non-blocking telemetry
  }
}

function sendTiktok(eventName: string, params?: Record<string, unknown>) {
  if (!ConsentService.hasMarketingConsent()) return;
  if (typeof window === 'undefined' || typeof window.ttq?.track !== 'function') return;
  try {
    window.ttq.track(eventName, params || {});
  } catch {
    // Non-blocking telemetry
  }
}

export function track<K extends TrackEventName>(
  name: K,
  ...args: TrackEventMap[K] extends Record<string, never> ? [params?: TrackEventMap[K]] : [params: TrackEventMap[K]]
): void {
  const params = (args[0] || {}) as Record<string, unknown>;

  switch (name) {
    case 'StudioOpened': {
      const studio = String(params.studio || 'nails');
      sendMeta('trackCustom', 'StudioOpened', { studio });
      sendGa4('studio_opened', { studio });
      sendTiktok('StudioOpened', { content_name: studio });
      break;
    }

    case 'FirstColorApplied': {
      const studio = String(params.studio || 'nails');
      if (firstColorTrackedStudios.has(studio)) return;
      firstColorTrackedStudios.add(studio);
      sendMeta('trackCustom', 'FirstColorApplied', { studio });
      sendGa4('first_color_applied', { studio });
      sendTiktok('FirstColorApplied', { content_name: studio });
      break;
    }

    case 'LookSaved': {
      const count = Number(params.count) || 1;
      sendMeta('trackCustom', 'LookSaved', { count });
      sendGa4('look_saved', { count });
      sendTiktok('LookSaved', { quantity: count });
      break;
    }

    case 'PaywallViewed': {
      const feature = String(params.feature || 'pro');
      sendMeta('track', 'ViewContent', { content_name: feature, content_category: 'subscription' });
      sendGa4('view_item', { item_name: feature, item_category: 'subscription' });
      sendTiktok('ViewContent', { content_name: feature });
      break;
    }

    case 'ExportClicked': {
      const feature = String(params.feature || 'tech_card');
      sendMeta('trackCustom', 'ExportClicked', { feature });
      sendGa4('export_clicked', { feature });
      sendTiktok('ExportClicked', { content_name: feature });
      break;
    }

    case 'CompleteRegistration': {
      sendMeta('track', 'CompleteRegistration', { content_name: 'Ime Beauty Account' });
      sendGa4('sign_up', { method: 'email' });
      sendTiktok('CompleteRegistration');
      break;
    }

    case 'Lead': {
      const source = String(params.source || 'press_on_guide');
      sendMeta('track', 'Lead', { content_name: source });
      sendGa4('generate_lead', { lead_source: source });
      sendTiktok('SubmitForm', { content_name: source });
      break;
    }

    case 'InitiateCheckout': {
      const currency = String(params.currency || 'USD').toUpperCase();
      const value = Number(params.value) || 0;
      sendMeta('track', 'InitiateCheckout', {
        currency,
        value,
        content_name: 'Ime Beauty Pro',
      });
      sendGa4('begin_checkout', { currency, value });
      sendTiktok('InitiateCheckout', { currency, value });
      break;
    }

    case 'StartTrial': {
      const eventId = String(params.event_id || '');
      if (!eventId || isDuplicatePurchase(`trial:${eventId}`)) return;
      const currency = String(params.currency || 'USD').toUpperCase();
      const value = Number(params.value) || 0;
      sendMeta(
        'track',
        'StartTrial',
        { currency, value, predicted_ltv: value, content_name: 'Ime Beauty Pro 5-Day Trial' },
        eventId
      );
      sendGa4('start_trial', { transaction_id: eventId, currency, value });
      sendTiktok('StartTrial', { currency, value, event_id: eventId });
      break;
    }

    case 'Purchase': {
      const eventId = String(params.event_id || '');
      if (!eventId || isDuplicatePurchase(eventId)) return;
      const currency = String(params.currency || 'USD').toUpperCase();
      const value = Number(params.value) || 0;
      // Same invoice event_id passed to Meta Pixel eventID and server Meta CAPI event_id for deduplication
      sendMeta(
        'track',
        'Purchase',
        { currency, value, content_name: 'Ime Beauty Pro' },
        eventId
      );
      sendGa4('purchase', { transaction_id: eventId, currency, value });
      sendTiktok('CompletePayment', { currency, value, event_id: eventId });
      break;
    }
  }
}
