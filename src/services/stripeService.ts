import { CurrencyCode } from '../types/studio';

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
      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { mode: 'demo', error: err.error || 'Checkout request failed' };
      }
      return (await res.json()) as CheckoutInitResponse;
    } catch {
      return { mode: 'demo', message: 'Server unavailable; demo activation ready.' };
    }
  },

  async verifyCheckoutSession(sessionId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/stripe/verify-session?session_id=${encodeURIComponent(sessionId)}`);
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
