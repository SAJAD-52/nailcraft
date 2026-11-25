import { CurrencyCode } from '../types/studio';
import { getAuthToken } from './supabaseService';

export interface CheckoutInitResponse {
  mode: 'stripe' | 'demo';
  url?: string;
  sessionId?: string;
  message?: string;
  error?: string;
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
      const data = (await res.json().catch(() => ({}))) as CheckoutInitResponse;
      if (!res.ok) {
        return { mode: 'stripe', error: data.error || 'Checkout request failed' };
      }
      return data;
    } catch {
      return { mode: 'demo', message: 'Server unavailable; demo activation ready.' };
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
      const data = await res.json();
      return Boolean(data.active);
    } catch {
      return false;
    }
  },

  async checkServerStatus(): Promise<{ stripeConfigured: boolean }> {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) return { stripeConfigured: false };
      const data = await res.json();
      return { stripeConfigured: Boolean(data.stripeConfigured) };
    } catch {
      return { stripeConfigured: false };
    }
  },
};
