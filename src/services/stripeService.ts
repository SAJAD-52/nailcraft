import { AdAttribution } from './analytics';
import { CurrencyCode, LanguageCode } from '../types/studio';
import { getActiveAccessToken } from './supabaseService';

export interface CheckoutInitResponse {
  mode: 'stripe';
  url?: string;
  sessionId?: string;
  trialApplied?: boolean;
  error?: string;
}

export interface VerifyCheckoutResponse {
  active: boolean;
  isTrial?: boolean;
  subscriptionStatus?: string;
  trialEnd?: string | null;
  invoiceId?: string;
  amountPaid?: number;
  currency?: string;
  customerId?: string;
}

export interface PortalSessionResponse {
  url?: string;
  error?: string;
}

async function parseJson<T>(res: Response): Promise<T | null> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.toLowerCase().includes('application/json')) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const StripeService = {
  async startProCheckout(params: {
    currency: CurrencyCode;
    locale?: LanguageCode;
    email?: string;
    userId?: string;
    attribution?: AdAttribution;
    marketingConsent?: boolean;
  }): Promise<CheckoutInitResponse> {
    try {
      const token = await getActiveAccessToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(params),
      });
      const data = await parseJson<CheckoutInitResponse>(res);
      if (!res.ok || !data || !data.url || !data.sessionId) {
        return {
          mode: 'stripe',
          error:
            data?.error ||
            'Stripe Checkout is unavailable on this deployment. Add STRIPE_SECRET_KEY in your server environment variables.',
        };
      }
      return data;
    } catch {
      return {
        mode: 'stripe',
        error: 'Unable to connect to Stripe Checkout right now. Please try again.',
      };
    }
  },

  async verifyCheckoutSession(sessionId: string): Promise<VerifyCheckoutResponse> {
    try {
      const token = await getActiveAccessToken();
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`/api/stripe/verify-session?session_id=${encodeURIComponent(sessionId)}`, {
        credentials: 'include',
        headers,
      });
      if (!res.ok) return { active: false };
      const data = await parseJson<VerifyCheckoutResponse>(res);
      return {
        active: Boolean(data?.active),
        isTrial: Boolean(data?.isTrial),
        subscriptionStatus: typeof data?.subscriptionStatus === 'string' ? data.subscriptionStatus : undefined,
        trialEnd: typeof data?.trialEnd === 'string' ? data.trialEnd : null,
        invoiceId: typeof data?.invoiceId === 'string' ? data.invoiceId : undefined,
        amountPaid: typeof data?.amountPaid === 'number' ? data.amountPaid : undefined,
        currency: typeof data?.currency === 'string' ? data.currency : undefined,
        customerId: typeof data?.customerId === 'string' ? data.customerId : undefined,
      };
    } catch {
      return { active: false };
    }
  },

  async createPortalSession(): Promise<PortalSessionResponse> {
    try {
      const token = await getActiveAccessToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/stripe/portal', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({}),
      });
      const data = await parseJson<PortalSessionResponse>(res);
      if (!res.ok || !data?.url) {
        return {
          error: data?.error || `Unable to open billing portal (HTTP ${res.status}).`,
        };
      }
      return { url: data.url };
    } catch {
      return { error: 'Unable to reach billing portal right now.' };
    }
  },
};
