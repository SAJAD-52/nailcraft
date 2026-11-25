import { CurrencyCode } from '../types/studio';
import { getAuthToken } from './supabaseService';

export interface CheckoutInitResponse {
  mode: 'stripe' | 'demo';
  url?: string;
  sessionId?: string;
  message?: string;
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
    email?: string;
    userId?: string;
  }): Promise<CheckoutInitResponse> {
    try {
      const token = getAuthToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
      });
      const data = await parseJson<CheckoutInitResponse>(res);
      if (res.status === 404 || data === null) {
        return { mode: 'demo', message: 'Demo activation ready.' };
      }
      if (!res.ok) {
        return { mode: 'stripe', error: data.error || 'Checkout request failed' };
      }
      return data;
    } catch {
      return { mode: 'demo', message: 'Demo activation ready.' };
    }
  },

  async verifyCheckoutSession(sessionId: string): Promise<boolean> {
    try {
      const token = getAuthToken();
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`/api/stripe/verify-session?session_id=${encodeURIComponent(sessionId)}`, {
        headers,
      });
      if (!res.ok) return false;
      const data = await parseJson<{ active?: boolean }>(res);
      return Boolean(data?.active);
    } catch {
      return false;
    }
  },

  async checkServerStatus(): Promise<{ stripeConfigured: boolean }> {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) return { stripeConfigured: false };
      const data = await parseJson<{ stripeConfigured?: boolean }>(res);
      return { stripeConfigured: Boolean(data?.stripeConfigured) };
    } catch {
      return { stripeConfigured: false };
    }
  },
};
