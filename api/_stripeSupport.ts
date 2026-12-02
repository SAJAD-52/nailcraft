import type Stripe from 'stripe';
import { sendMetaCapiEvent } from './_adminSupport.ts';

export interface SupabaseEnv {
  url: string;
  serviceKey: string;
}

export interface ProfileTrialRecord {
  id: string;
  email?: string | null;
  display_name?: string | null;
  is_pro?: boolean | null;
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  subscription_status?: string | null;
  trial_used?: boolean | null;
  trial_end?: string | null;
  trial_reminder_sent?: boolean | null;
  past_due_since?: string | null;
  preferred_currency?: string | null;
  current_period_end?: string | null;
  cancel_at_period_end?: boolean | null;
}

export interface LocalUserSyncAdapter {
  updateUser: (
    userId: string | undefined,
    email: string | undefined,
    customerId: string | undefined,
    patch: {
      isPro?: boolean;
      stripeCustomerId?: string;
      stripeSubscriptionId?: string;
      subscriptionStatus?: string;
      trialUsed?: boolean;
      trialEnd?: string | null;
      pastDueSince?: string | null;
      currentPeriodEnd?: string | null;
      cancelAtPeriodEnd?: boolean;
    }
  ) => void;
}

export const CURRENCY_AMOUNTS: Record<
  string,
  { currency: string; unitAmount: number; formatted: string }
> = {
  USD: { currency: 'usd', unitAmount: 499, formatted: '$4.99' },
  EUR: { currency: 'eur', unitAmount: 459, formatted: '€4.59' },
  GBP: { currency: 'gbp', unitAmount: 399, formatted: '£3.99' },
  CAD: { currency: 'cad', unitAmount: 499, formatted: 'CA$4.99' },
  AUD: { currency: 'aud', unitAmount: 499, formatted: 'A$4.99' },
  MAD: { currency: 'mad', unitAmount: 5000, formatted: '50 MAD' },
  SAR: { currency: 'sar', unitAmount: 1900, formatted: '19 SAR' },
};

const PAST_DUE_GRACE_MS = 3 * 24 * 60 * 60 * 1000;
const inMemoryProcessedEventIds = new Set<string>();

function cleanStripeEnv(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '').trim();
}

export function getStripeSecretKey(): string {
  return cleanStripeEnv(
    process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET || process.env.STRIPE_API_KEY
  );
}

export function getStripeMode(secretKey: string): 'live' | 'test' | 'unknown' | 'missing' {
  const key = cleanStripeEnv(secretKey);
  if (!key) return 'missing';
  if (key.startsWith('sk_live_') || key.startsWith('rk_live_')) return 'live';
  if (key.startsWith('sk_test_') || key.startsWith('rk_test_')) return 'test';
  return 'unknown';
}

export function resolveConfiguredTrialDays(): number {
  const raw = cleanStripeEnv(process.env.STRIPE_TRIAL_DAYS);
  if (!raw) return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(30, Math.floor(parsed));
}

export function getStripeHealthSnapshot() {
  const secretKey = getStripeSecretKey();
  const appUrlRaw = cleanStripeEnv(process.env.APP_URL);
  return {
    stripeMode: getStripeMode(secretKey),
    stripeTrialDays: resolveConfiguredTrialDays(),
    envConfigured: {
      STRIPE_SECRET_KEY: Boolean(secretKey),
      STRIPE_WEBHOOK_SECRET: Boolean(cleanStripeEnv(process.env.STRIPE_WEBHOOK_SECRET)),
      STRIPE_PRICE_USD_MONTHLY: Boolean(cleanStripeEnv(process.env.STRIPE_PRICE_USD_MONTHLY)),
      STRIPE_PRICE_EUR_MONTHLY: Boolean(cleanStripeEnv(process.env.STRIPE_PRICE_EUR_MONTHLY)),
      STRIPE_PRICE_GBP_MONTHLY: Boolean(cleanStripeEnv(process.env.STRIPE_PRICE_GBP_MONTHLY)),
      STRIPE_PRICE_CAD_MONTHLY: Boolean(cleanStripeEnv(process.env.STRIPE_PRICE_CAD_MONTHLY)),
      STRIPE_PRICE_AUD_MONTHLY: Boolean(cleanStripeEnv(process.env.STRIPE_PRICE_AUD_MONTHLY)),
      STRIPE_PRICE_MAD_MONTHLY: Boolean(cleanStripeEnv(process.env.STRIPE_PRICE_MAD_MONTHLY)),
      STRIPE_PRICE_SAR_MONTHLY: Boolean(cleanStripeEnv(process.env.STRIPE_PRICE_SAR_MONTHLY)),
      STRIPE_PRICE_PRO_MONTHLY: Boolean(
        cleanStripeEnv(process.env.STRIPE_PRICE_PRO_MONTHLY || process.env.STRIPE_PRO_PRICE_ID)
      ),
      STRIPE_TRIAL_DAYS: Boolean(cleanStripeEnv(process.env.STRIPE_TRIAL_DAYS)),
      APP_URL: Boolean(appUrlRaw && appUrlRaw !== 'MY_APP_URL' && /^https?:\/\//i.test(appUrlRaw)),
      SUPABASE_SERVICE_ROLE_KEY: Boolean(cleanStripeEnv(process.env.SUPABASE_SERVICE_ROLE_KEY)),
      RESEND_API_KEY: Boolean(cleanStripeEnv(process.env.RESEND_API_KEY)),
      EMAIL_FROM: Boolean(cleanStripeEnv(process.env.EMAIL_FROM)),
    },
  };
}

export async function resolveValidatedCheckoutLineItem(params: {
  stripe: Stripe;
  rawCurrency: string;
  stripeSecretKey: string;
}): Promise<
  | {
      ok: true;
      upperCurrency: string;
      pricing: { currency: string; unitAmount: number; formatted: string };
      lineItem: Stripe.Checkout.SessionCreateParams.LineItem;
    }
  | { ok: false; status: number; error: string }
> {
  const upperCurrency = (params.rawCurrency || 'USD').trim().toUpperCase();
  const pricing = CURRENCY_AMOUNTS[upperCurrency];
  if (!pricing) {
    return {
      ok: false,
      status: 400,
      error: `Unsupported currency: ${upperCurrency}. Supported currencies: ${Object.keys(CURRENCY_AMOUNTS).join(', ')}.`,
    };
  }

  const envKeyName = `STRIPE_PRICE_${upperCurrency}_MONTHLY`;
  const currencyPriceRaw = cleanStripeEnv(process.env[envKeyName]);
  const usdAliasRaw =
    upperCurrency === 'USD'
      ? cleanStripeEnv(process.env.STRIPE_PRICE_PRO_MONTHLY || process.env.STRIPE_PRO_PRICE_ID)
      : '';
  const rawPriceId = currencyPriceRaw || usdAliasRaw;

  const anyCurrencyPriceConfigured =
    Object.keys(CURRENCY_AMOUNTS).some((cur) => Boolean(cleanStripeEnv(process.env[`STRIPE_PRICE_${cur}_MONTHLY`]))) ||
    Boolean(cleanStripeEnv(process.env.STRIPE_PRICE_PRO_MONTHLY || process.env.STRIPE_PRO_PRICE_ID));

  if (rawPriceId) {
    if (!rawPriceId.startsWith('price_')) {
      return {
        ok: false,
        status: 500,
        error: `Invalid Stripe Price ID configured in ${currencyPriceRaw ? envKeyName : 'STRIPE_PRICE_PRO_MONTHLY'} (must start with price_).`,
      };
    }

    try {
      const price = await params.stripe.prices.retrieve(rawPriceId);
      const mode = getStripeMode(params.stripeSecretKey);
      if (mode === 'live' && !price.livemode) {
        return {
          ok: false,
          status: 500,
          error: `Stripe live/test mismatch: STRIPE_SECRET_KEY is a live key, but ${rawPriceId} is a test-mode price.`,
        };
      }
      if (mode === 'test' && price.livemode) {
        return {
          ok: false,
          status: 500,
          error: `Stripe live/test mismatch: STRIPE_SECRET_KEY is a test key, but ${rawPriceId} is a live-mode price.`,
        };
      }
      if (price.currency && price.currency.toLowerCase() !== pricing.currency) {
        return {
          ok: false,
          status: 500,
          error: `Stripe price currency mismatch for ${upperCurrency}: ${rawPriceId} is configured for ${price.currency.toUpperCase()} instead of ${pricing.currency.toUpperCase()}.`,
        };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to retrieve configured Stripe Price.';
      return {
        ok: false,
        status: 500,
        error: `Invalid or inaccessible Stripe Price (${rawPriceId}) for ${upperCurrency}: ${msg}`,
      };
    }

    return {
      ok: true,
      upperCurrency,
      pricing,
      lineItem: { price: rawPriceId, quantity: 1 },
    };
  }

  if (anyCurrencyPriceConfigured) {
    return {
      ok: false,
      status: 503,
      error: `Stripe price is not configured for ${upperCurrency}. Add ${envKeyName} in your environment settings.`,
    };
  }

  return {
    ok: true,
    upperCurrency,
    pricing,
    lineItem: {
      price_data: {
        currency: pricing.currency,
        product_data: {
          name: 'Ime Beauty Pro',
          description: 'Unlimited access to all 7 luxury beauty studios, HD Salon Cards & cloud wardrobe sync at Ime Beauty.',
        },
        unit_amount: pricing.unitAmount,
        recurring: { interval: 'month' },
      },
      quantity: 1,
    },
  };
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoneyFromMinor(minor: number, currencyCode: string): string {
  const upper = currencyCode.toUpperCase();
  if (upper === 'MAD' || upper === 'SAR') {
    return `${Math.round(minor / 100)} ${upper}`;
  }
  const symbol =
    upper === 'EUR'
      ? '€'
      : upper === 'GBP'
        ? '£'
        : upper === 'CAD'
          ? 'CA$'
          : upper === 'AUD'
            ? 'A$'
            : upper === 'USD'
              ? '$'
              : `${upper} `;
  return `${symbol}${(minor / 100).toFixed(2)}`;
}

export function getSubscriptionPeriodEndIso(sub: Stripe.Subscription | null | undefined): string | null {
  if (!sub) return null;
  const legacySub = sub as unknown as { current_period_end?: number };
  const raw =
    typeof legacySub.current_period_end === 'number'
      ? legacySub.current_period_end
      : sub.items?.data?.[0]?.current_period_end;
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return new Date(raw * 1000).toISOString();
  }
  return null;
}

export function getSubscriptionTrialEndIso(sub: Stripe.Subscription | null | undefined): string | null {
  if (!sub || typeof sub.trial_end !== 'number' || !Number.isFinite(sub.trial_end) || sub.trial_end <= 0) {
    return null;
  }
  return new Date(sub.trial_end * 1000).toISOString();
}

export async function fetchSupabaseProfile(
  sbEnv: SupabaseEnv,
  criteria: {
    userId?: string;
    email?: string;
    customerId?: string;
    subscriptionId?: string;
  }
): Promise<ProfileTrialRecord | null> {
  if (!sbEnv.url || !sbEnv.serviceKey) return null;

  const selectColsFull =
    'id,email,display_name,is_pro,stripe_customer_id,stripe_subscription_id,subscription_status,trial_used,trial_end,trial_reminder_sent,past_due_since,preferred_currency,current_period_end,cancel_at_period_end';
  const selectColsFallback =
    'id,email,display_name,is_pro,stripe_customer_id,stripe_subscription_id,subscription_status,trial_used,trial_end,trial_reminder_sent,past_due_since,preferred_currency,current_period_end';

  const queries: string[] = [];
  if (criteria.userId && criteria.userId !== 'guest') {
    queries.push(`id=eq.${encodeURIComponent(criteria.userId)}`);
  }
  if (criteria.email) {
    queries.push(`email=eq.${encodeURIComponent(criteria.email.trim().toLowerCase())}`);
  }
  if (criteria.subscriptionId) {
    queries.push(`stripe_subscription_id=eq.${encodeURIComponent(criteria.subscriptionId)}`);
  }
  if (criteria.customerId) {
    queries.push(`stripe_customer_id=eq.${encodeURIComponent(criteria.customerId)}`);
  }

  for (const filter of queries) {
    try {
      let res = await fetch(`${sbEnv.url}/rest/v1/profiles?${filter}&select=${selectColsFull}&limit=1`, {
        headers: {
          apikey: sbEnv.serviceKey,
          Authorization: `Bearer ${sbEnv.serviceKey}`,
        },
      });
      if (!res.ok) {
        res = await fetch(`${sbEnv.url}/rest/v1/profiles?${filter}&select=${selectColsFallback}&limit=1`, {
          headers: {
            apikey: sbEnv.serviceKey,
            Authorization: `Bearer ${sbEnv.serviceKey}`,
          },
        });
      }
      if (!res.ok) continue;
      const rows = (await res.json()) as ProfileTrialRecord[];
      if (Array.isArray(rows) && rows[0]) {
        return rows[0];
      }
    } catch {
      // Try next lookup filter
    }
  }

  return null;
}

export async function syncProfilePatchToSupabase(
  sbEnv: SupabaseEnv,
  criteria: {
    userId?: string;
    email?: string;
    customerId?: string;
    subscriptionId?: string;
  },
  patch: {
    is_pro?: boolean;
    stripe_customer_id?: string;
    stripe_subscription_id?: string;
    subscription_status?: string;
    trial_used?: boolean;
    trial_end?: string | null;
    trial_reminder_sent?: boolean;
    past_due_since?: string | null;
    preferred_currency?: string;
    current_period_end?: string | null;
    cancel_at_period_end?: boolean;
  },
  options: { throwOnError?: boolean } = {}
): Promise<void> {
  if (!sbEnv.url || !sbEnv.serviceKey) return;

  const cleanEmail = criteria.email?.trim().toLowerCase();
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (typeof patch.is_pro === 'boolean') payload.is_pro = patch.is_pro;
  if (patch.stripe_customer_id) payload.stripe_customer_id = patch.stripe_customer_id;
  if (patch.stripe_subscription_id) payload.stripe_subscription_id = patch.stripe_subscription_id;
  if (patch.subscription_status) payload.subscription_status = patch.subscription_status;
  if (patch.trial_used === true) payload.trial_used = true;
  if (patch.trial_end !== undefined) payload.trial_end = patch.trial_end;
  if (typeof patch.trial_reminder_sent === 'boolean') {
    payload.trial_reminder_sent = patch.trial_reminder_sent;
  }
  if (patch.past_due_since !== undefined) payload.past_due_since = patch.past_due_since;
  if (patch.preferred_currency) payload.preferred_currency = patch.preferred_currency.toUpperCase();
  if (patch.current_period_end !== undefined) payload.current_period_end = patch.current_period_end;
  if (typeof patch.cancel_at_period_end === 'boolean') {
    payload.cancel_at_period_end = patch.cancel_at_period_end;
  }

  const sendWithOptionalCancelColumnFallback = async (
    url: string,
    method: 'PATCH' | 'POST',
    extraHeaders: Record<string, string>,
    bodyObj: Record<string, unknown>
  ): Promise<Response> => {
    const res = await fetch(url, {
      method,
      headers: {
        apikey: sbEnv.serviceKey,
        Authorization: `Bearer ${sbEnv.serviceKey}`,
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
      body: JSON.stringify(bodyObj),
    });
    if (!res.ok && 'cancel_at_period_end' in bodyObj) {
      const errText = await res.clone().text().catch(() => '');
      if (errText.includes('cancel_at_period_end')) {
        const { cancel_at_period_end: _omitted, ...fallbackBody } = bodyObj;
        return fetch(url, {
          method,
          headers: {
            apikey: sbEnv.serviceKey,
            Authorization: `Bearer ${sbEnv.serviceKey}`,
            'Content-Type': 'application/json',
            ...extraHeaders,
          },
          body: JSON.stringify(fallbackBody),
        });
      }
    }
    return res;
  };

  try {
    if (criteria.userId && criteria.userId !== 'guest') {
      const res = await sendWithOptionalCancelColumnFallback(
        `${sbEnv.url}/rest/v1/profiles?id=eq.${encodeURIComponent(criteria.userId)}`,
        'PATCH',
        { Prefer: 'return=representation' },
        payload
      );
      if (!res.ok && options.throwOnError) {
        const text = await res.text().catch(() => '');
        throw new Error(`Supabase profile PATCH failed (${res.status}): ${text}`);
      }
      if (res.ok) {
        const updated = (await res.json().catch(() => [])) as unknown[];
        if (Array.isArray(updated) && updated.length > 0) return;
      }

      const upsertRes = await sendWithOptionalCancelColumnFallback(
        `${sbEnv.url}/rest/v1/profiles?on_conflict=id`,
        'POST',
        { Prefer: 'resolution=merge-duplicates' },
        {
          id: criteria.userId,
          ...(cleanEmail ? { email: cleanEmail } : {}),
          ...payload,
        }
      );
      if (!upsertRes.ok && options.throwOnError) {
        const text = await upsertRes.text().catch(() => '');
        throw new Error(`Supabase profile upsert failed (${upsertRes.status}): ${text}`);
      }
      return;
    }

    const filter = cleanEmail
      ? `email=eq.${encodeURIComponent(cleanEmail)}`
      : criteria.subscriptionId
        ? `stripe_subscription_id=eq.${encodeURIComponent(criteria.subscriptionId)}`
        : criteria.customerId
          ? `stripe_customer_id=eq.${encodeURIComponent(criteria.customerId)}`
          : '';

    if (!filter) return;

    const patchRes = await sendWithOptionalCancelColumnFallback(
      `${sbEnv.url}/rest/v1/profiles?${filter}`,
      'PATCH',
      {},
      payload
    );
    if (!patchRes.ok && options.throwOnError) {
      const text = await patchRes.text().catch(() => '');
      throw new Error(`Supabase profile filter PATCH failed (${patchRes.status}): ${text}`);
    }
  } catch (err) {
    if (options.throwOnError) throw err;
  }
}

export async function hasUserUsedTrial(params: {
  stripe: Stripe | null;
  sbEnv: SupabaseEnv;
  userId?: string;
  email?: string;
  localTrialUsed?: boolean;
  localSubscriptionId?: string;
}): Promise<{ used: boolean; existingCustomerId?: string }> {
  if (params.localTrialUsed || params.localSubscriptionId) {
    return { used: true };
  }

  const profile = await fetchSupabaseProfile(params.sbEnv, {
    userId: params.userId,
    email: params.email,
  });

  if (profile) {
    if (profile.trial_used === true || Boolean(profile.stripe_subscription_id)) {
      return {
        used: true,
        existingCustomerId: profile.stripe_customer_id || undefined,
      };
    }
  }

  const cleanEmail = params.email?.trim().toLowerCase();
  if (params.stripe && cleanEmail) {
    try {
      const customers = await params.stripe.customers.list({ email: cleanEmail, limit: 10 });
      for (const customer of customers.data) {
        const subs = await params.stripe.subscriptions.list({
          customer: customer.id,
          status: 'all',
          limit: 5,
        });
        if (subs.data.length > 0) {
          return { used: true, existingCustomerId: customer.id };
        }
      }
      if (customers.data[0]?.id) {
        return { used: false, existingCustomerId: customers.data[0].id };
      }
    } catch {
      // Fallback safely to profile result
    }
  }

  return {
    used: false,
    existingCustomerId: profile?.stripe_customer_id || undefined,
  };
}

export async function resolveStripeCustomerForUser(params: {
  stripe: Stripe;
  sbEnv: SupabaseEnv;
  userId?: string;
  email?: string;
  localCustomerId?: string;
}): Promise<string | null> {
  if (params.localCustomerId) {
    return params.localCustomerId;
  }

  const profile = await fetchSupabaseProfile(params.sbEnv, {
    userId: params.userId,
    email: params.email,
  });
  if (profile?.stripe_customer_id) {
    return profile.stripe_customer_id;
  }

  const cleanEmail = params.email?.trim().toLowerCase();
  if (cleanEmail) {
    try {
      const customers = await params.stripe.customers.list({ email: cleanEmail, limit: 5 });
      if (customers.data[0]?.id) {
        return customers.data[0].id;
      }
    } catch {
      // Ignore Stripe customer lookup failure
    }
  }

  return null;
}

export async function sendBackupTrialReminderResend(params: {
  sbEnv: SupabaseEnv;
  profile: ProfileTrialRecord;
  trialEndIso: string;
  subscriptionId: string;
  currencyCode?: string;
  unitAmountMinor?: number;
  baseUrl: string;
}): Promise<void> {
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const emailFrom = (process.env.EMAIL_FROM || '').trim();
  const email = (params.profile.email || '').trim().toLowerCase();
  if (!resendApiKey || !emailFrom || !email) return;

  // Idempotent atomic claim in Supabase so cron & webhook never send twice
  if (params.sbEnv.url && params.sbEnv.serviceKey) {
    try {
      const claimRes = await fetch(
        `${params.sbEnv.url}/rest/v1/profiles?id=eq.${encodeURIComponent(params.profile.id)}&trial_reminder_sent=eq.false`,
        {
          method: 'PATCH',
          headers: {
            apikey: params.sbEnv.serviceKey,
            Authorization: `Bearer ${params.sbEnv.serviceKey}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify({
            trial_reminder_sent: true,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (!claimRes.ok) return;
      const claimed = (await claimRes.json()) as unknown[];
      if (!Array.isArray(claimed) || claimed.length === 0) {
        return; // Already sent
      }
    } catch {
      return;
    }
  }

  const prefCurr = (params.currencyCode || params.profile.preferred_currency || 'USD').toUpperCase();
  const priceText =
    typeof params.unitAmountMinor === 'number' && params.unitAmountMinor > 0
      ? formatMoneyFromMinor(params.unitAmountMinor, prefCurr)
      : (CURRENCY_AMOUNTS[prefCurr] || CURRENCY_AMOUNTS.USD).formatted;

  const chargeDateFormatted = new Date(params.trialEndIso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const portalUrl = `${params.baseUrl.replace(/\/+$/, '')}/?portal=1`;
  const displayName = (params.profile.display_name || 'there').trim();
  const idempotencyKey = `trial-reminder-${params.profile.id}-${params.subscriptionId || params.trialEndIso}`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1E1818; max-width: 560px; margin: 0 auto; padding: 28px 20px; background: #FAF8F7;">
      <div style="background: #FFFFFF; border: 1px solid #E5DDDB; border-radius: 18px; padding: 28px;">
        <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #8C3B4D; font-weight: 600;">Ime Beauty Pro</p>
        <h1 style="margin: 0 0 16px; font-size: 22px; line-height: 1.3; color: #1E1818;">Your 5-day free trial ends soon</h1>
        <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #4B413F;">
          Hi ${escapeHtml(displayName)}, this is a reminder that your 5-day Ime Beauty Pro free trial ends on <strong>${escapeHtml(chargeDateFormatted)}</strong>.
        </p>
        <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #4B413F;">
          Unless cancelled beforehand, your subscription will renew automatically on <strong>${escapeHtml(chargeDateFormatted)}</strong> for <strong>${escapeHtml(priceText)}/month</strong>.
        </p>
        <p style="margin: 0 0 24px;">
          <a href="${escapeHtml(portalUrl)}" style="display: inline-block; background: #8C3B4D; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 12px;">
            Manage subscription
          </a>
        </p>
        <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #6B5E5B;">
          Cancel anytime in Account &gt; Manage subscription (${escapeHtml(portalUrl)}).
        </p>
      </div>
    </div>
  `.trim();

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [email],
        subject: 'Your Ime Beauty Pro trial ends tomorrow',
        html,
        text: `Your 5-day Ime Beauty Pro trial ends on ${chargeDateFormatted}. You will be charged ${priceText}/month unless cancelled beforehand. Manage subscription: ${portalUrl}`,
      }),
    });

    if (!resendRes.ok && params.sbEnv.url && params.sbEnv.serviceKey) {
      await fetch(
        `${params.sbEnv.url}/rest/v1/profiles?id=eq.${encodeURIComponent(params.profile.id)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: params.sbEnv.serviceKey,
            Authorization: `Bearer ${params.sbEnv.serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ trial_reminder_sent: false }),
        }
      );
    }
  } catch {
    // Non-blocking backup reminder error
  }
}

async function claimStripeEvent(sbEnv: SupabaseEnv, event: Stripe.Event): Promise<'claimed' | 'duplicate'> {
  if (sbEnv.url && sbEnv.serviceKey) {
    const res = await fetch(`${sbEnv.url}/rest/v1/stripe_events`, {
      method: 'POST',
      headers: {
        apikey: sbEnv.serviceKey,
        Authorization: `Bearer ${sbEnv.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        id: event.id,
        type: event.type,
      }),
    });

    if (res.status === 409) {
      return 'duplicate';
    }
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      if (res.status === 409 || errBody.includes('23505') || /duplicate key/i.test(errBody)) {
        return 'duplicate';
      }
      throw new Error(`Failed to record stripe_events idempotency row (${res.status}): ${errBody}`);
    }
    return 'claimed';
  }

  if (inMemoryProcessedEventIds.has(event.id)) {
    return 'duplicate';
  }
  inMemoryProcessedEventIds.add(event.id);
  return 'claimed';
}

async function releaseStripeEventClaim(sbEnv: SupabaseEnv, eventId: string): Promise<void> {
  inMemoryProcessedEventIds.delete(eventId);
  if (!sbEnv.url || !sbEnv.serviceKey) return;
  try {
    await fetch(`${sbEnv.url}/rest/v1/stripe_events?id=eq.${encodeURIComponent(eventId)}`, {
      method: 'DELETE',
      headers: {
        apikey: sbEnv.serviceKey,
        Authorization: `Bearer ${sbEnv.serviceKey}`,
      },
    });
  } catch {
    // Best-effort cleanup so Stripe retry can re-run
  }
}

export async function processStripeWebhookEvent(params: {
  event: Stripe.Event;
  stripe: Stripe;
  sbEnv: SupabaseEnv;
  localUsers: LocalUserSyncAdapter;
  baseUrl: string;
}): Promise<{ deduplicated: boolean }> {
  const { event, stripe, sbEnv, localUsers, baseUrl } = params;

  const claimStatus = await claimStripeEvent(sbEnv, event);
  if (claimStatus === 'duplicate') {
    return { deduplicated: true };
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const metaUserId = session.metadata?.userId;
        const userId = metaUserId && metaUserId !== 'guest' ? metaUserId : undefined;
        const customerId = typeof session.customer === 'string' ? session.customer : undefined;
        const subscriptionId =
          typeof session.subscription === 'string'
            ? session.subscription
            : typeof session.subscription === 'object' && session.subscription
              ? session.subscription.id
              : undefined;
        const email = (session.customer_details?.email || session.customer_email || '')
          .trim()
          .toLowerCase();

        let subObj: Stripe.Subscription | null = null;
        if (subscriptionId) {
          try {
            subObj = await stripe.subscriptions.retrieve(subscriptionId);
          } catch {
            subObj = null;
          }
        }

        const subStatus = subObj?.status || (session.payment_status === 'no_payment_required' ? 'trialing' : 'active');
        const startedWithTrial =
          subStatus === 'trialing' ||
          (session.mode === 'subscription' && session.payment_status === 'no_payment_required');
        const isProActive = subStatus === 'active' || subStatus === 'trialing' || session.payment_status === 'paid';

        if (!isProActive) break;

        const trialEndIso = getSubscriptionTrialEndIso(subObj);
        const periodEndIso = getSubscriptionPeriodEndIso(subObj);
        const cancelAtPeriodEnd = Boolean(subObj?.cancel_at_period_end);
        const currencyUpper = (session.metadata?.currency || session.currency || 'USD').toUpperCase();

        localUsers.updateUser(userId, email || undefined, customerId, {
          isPro: true,
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscriptionId,
          subscriptionStatus: subStatus,
          pastDueSince: null,
          currentPeriodEnd: periodEndIso,
          cancelAtPeriodEnd,
          ...(startedWithTrial ? { trialUsed: true, trialEnd: trialEndIso } : {}),
        });

        await syncProfilePatchToSupabase(
          sbEnv,
          { userId, email: email || undefined, customerId, subscriptionId },
          {
            is_pro: true,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            subscription_status: subStatus,
            past_due_since: null,
            cancel_at_period_end: cancelAtPeriodEnd,
            ...(startedWithTrial
              ? {
                  trial_used: true,
                  trial_end: trialEndIso,
                  trial_reminder_sent: false,
                }
              : {}),
            preferred_currency: currencyUpper,
            current_period_end: periodEndIso,
          },
          { throwOnError: true }
        );

        // Fire StartTrial (NOT Purchase) from webhook ONLY when subscription starts with a trial
        if (startedWithTrial && session.metadata?.marketingConsent === 'true') {
          const cfg = CURRENCY_AMOUNTS[currencyUpper] || CURRENCY_AMOUNTS.USD;
          await sendMetaCapiEvent({
            sbEnv,
            eventName: 'StartTrial',
            eventId: session.id,
            email: email || undefined,
            currency: currencyUpper,
            value: cfg.unitAmount / 100,
            fbclid: session.metadata?.fbclid || undefined,
            eventSourceUrl: baseUrl,
          });
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id;
        const metaUserId = sub.metadata?.userId;
        const userId = metaUserId && metaUserId !== 'guest' ? metaUserId : undefined;

        let email = '';
        const existingProfile = await fetchSupabaseProfile(sbEnv, {
          userId,
          customerId,
          subscriptionId: sub.id,
        });
        if (existingProfile?.email) email = existingProfile.email;

        if (!email && customerId) {
          try {
            const cust = await stripe.customers.retrieve(customerId);
            if (!('deleted' in cust && cust.deleted) && cust.email) {
              email = cust.email.trim().toLowerCase();
            }
          } catch {
            // Ignore customer lookup failure
          }
        }

        const isTrialing = sub.status === 'trialing';
        const isPastDue = sub.status === 'past_due';
        const pastDueSinceIso = isPastDue
          ? existingProfile?.subscription_status === 'past_due' && existingProfile?.past_due_since
            ? existingProfile.past_due_since
            : new Date().toISOString()
          : null;

        let isPro = false;
        if (sub.status === 'active' || sub.status === 'trialing') {
          isPro = true;
        } else if (isPastDue && pastDueSinceIso) {
          const elapsedMs = Date.now() - new Date(pastDueSinceIso).getTime();
          isPro = Number.isFinite(elapsedMs) ? elapsedMs < PAST_DUE_GRACE_MS : true;
        } else if (sub.status === 'unpaid' || sub.status === 'canceled') {
          isPro = false;
        }

        const trialEndIso = getSubscriptionTrialEndIso(sub);
        const periodEndIso = getSubscriptionPeriodEndIso(sub);
        const cancelAtPeriodEnd = Boolean(sub.cancel_at_period_end || sub.cancel_at);

        localUsers.updateUser(userId || existingProfile?.id, email || undefined, customerId, {
          isPro,
          stripeCustomerId: customerId,
          stripeSubscriptionId: sub.id,
          subscriptionStatus: sub.status,
          pastDueSince: pastDueSinceIso,
          ...(isTrialing ? { trialUsed: true } : {}),
          trialEnd: trialEndIso,
          currentPeriodEnd: periodEndIso,
          cancelAtPeriodEnd,
        });

        await syncProfilePatchToSupabase(
          sbEnv,
          {
            userId: userId || existingProfile?.id,
            email: email || undefined,
            customerId,
            subscriptionId: sub.id,
          },
          {
            is_pro: isPro,
            stripe_customer_id: customerId,
            stripe_subscription_id: sub.id,
            subscription_status: sub.status,
            past_due_since: pastDueSinceIso,
            ...(isTrialing ? { trial_used: true } : {}),
            ...(event.type === 'customer.subscription.created' && isTrialing
              ? { trial_reminder_sent: false }
              : {}),
            trial_end: trialEndIso,
            current_period_end: periodEndIso,
            cancel_at_period_end: cancelAtPeriodEnd,
          },
          { throwOnError: true }
        );
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id;
        const metaUserId = sub.metadata?.userId;
        const userId = metaUserId && metaUserId !== 'guest' ? metaUserId : undefined;
        const existingProfile = await fetchSupabaseProfile(sbEnv, {
          userId,
          customerId,
          subscriptionId: sub.id,
        });
        const email = existingProfile?.email || undefined;

        localUsers.updateUser(userId || existingProfile?.id, email, customerId, {
          isPro: false,
          stripeCustomerId: customerId,
          stripeSubscriptionId: sub.id,
          subscriptionStatus: 'canceled',
          pastDueSince: null,
          trialUsed: true,
          cancelAtPeriodEnd: false,
        });

        await syncProfilePatchToSupabase(
          sbEnv,
          {
            userId: userId || existingProfile?.id,
            email,
            customerId,
            subscriptionId: sub.id,
          },
          {
            is_pro: false,
            subscription_status: 'canceled',
            past_due_since: null,
            trial_used: true,
            cancel_at_period_end: false,
          },
          { throwOnError: true }
        );
        break;
      }

      case 'customer.subscription.trial_will_end': {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id;
        const trialEndIso = getSubscriptionTrialEndIso(sub);
        if (!trialEndIso) break;

        const profile = await fetchSupabaseProfile(sbEnv, {
          userId: sub.metadata?.userId !== 'guest' ? sub.metadata?.userId : undefined,
          customerId,
          subscriptionId: sub.id,
        });

        // Backup only within 24h window so 5-day day-2 event never suppresses 24h Edge Function reminder.
        const hoursLeft = (new Date(trialEndIso).getTime() - Date.now()) / (1000 * 60 * 60);
        if (profile && !profile.trial_reminder_sent && hoursLeft > 0 && hoursLeft <= 24.5) {
          const firstItem = sub.items?.data?.[0];
          await sendBackupTrialReminderResend({
            sbEnv,
            profile,
            trialEndIso,
            subscriptionId: sub.id,
            currencyCode: firstItem?.price?.currency?.toUpperCase(),
            unitAmountMinor: firstItem?.price?.unit_amount ?? undefined,
            baseUrl,
          });
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId =
          typeof invoice.customer === 'string'
            ? invoice.customer
            : invoice.customer && typeof invoice.customer === 'object'
              ? invoice.customer.id
              : undefined;
        const invWithSub = invoice as unknown as {
          subscription?: string | { id?: string } | null;
          parent?: { subscription_details?: { subscription?: string | { id?: string } } };
        };
        const rawSub = invWithSub.subscription ?? invWithSub.parent?.subscription_details?.subscription;
        const subscriptionId = typeof rawSub === 'string' ? rawSub : rawSub?.id;

        const email = (invoice.customer_email || '').trim().toLowerCase();
        const existingProfile = await fetchSupabaseProfile(sbEnv, {
          email: email || undefined,
          customerId,
          subscriptionId,
        });

        const pastDueSinceIso =
          existingProfile?.subscription_status === 'past_due' && existingProfile?.past_due_since
            ? existingProfile.past_due_since
            : new Date().toISOString();

        const elapsedMs = Date.now() - new Date(pastDueSinceIso).getTime();
        const stillInGrace = Number.isFinite(elapsedMs) ? elapsedMs < PAST_DUE_GRACE_MS : true;

        localUsers.updateUser(existingProfile?.id, email || existingProfile?.email || undefined, customerId, {
          isPro: stillInGrace,
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscriptionId,
          subscriptionStatus: 'past_due',
          pastDueSince: pastDueSinceIso,
        });

        await syncProfilePatchToSupabase(
          sbEnv,
          {
            userId: existingProfile?.id,
            email: email || existingProfile?.email || undefined,
            customerId,
            subscriptionId,
          },
          {
            is_pro: stillInGrace,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            subscription_status: 'past_due',
            past_due_since: pastDueSinceIso,
          },
          { throwOnError: true }
        );
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        if ((invoice.amount_paid || 0) <= 0) {
          // $0 trial-start invoice must NOT fire Purchase or overwrite trialing status
          break;
        }

        const customerId =
          typeof invoice.customer === 'string'
            ? invoice.customer
            : invoice.customer && typeof invoice.customer === 'object'
              ? invoice.customer.id
              : undefined;
        const invWithSub = invoice as unknown as {
          subscription?: string | { id?: string } | null;
          parent?: {
            subscription_details?: {
              subscription?: string | { id?: string };
              metadata?: Record<string, string>;
            };
          };
        };
        const rawSub = invWithSub.subscription ?? invWithSub.parent?.subscription_details?.subscription;
        const subscriptionId = typeof rawSub === 'string' ? rawSub : rawSub?.id;

        const email = (invoice.customer_email || '').trim().toLowerCase();
        const existingProfile = await fetchSupabaseProfile(sbEnv, {
          email: email || undefined,
          customerId,
          subscriptionId,
        });

        let marketingConsent = invWithSub.parent?.subscription_details?.metadata?.marketingConsent || '';
        let fbclid: string | undefined = invWithSub.parent?.subscription_details?.metadata?.fbclid || undefined;
        let userId: string | undefined = existingProfile?.id;

        let currentPeriodEndIso: string | null | undefined;
        let cancelAtPeriodEnd = false;
        if (subscriptionId) {
          try {
            const sessions = await stripe.checkout.sessions.list({
              subscription: subscriptionId,
              limit: 1,
            });
            const originSession = sessions.data[0];
            if (originSession?.metadata) {
              if (!marketingConsent) marketingConsent = originSession.metadata.marketingConsent || '';
              if (!fbclid) fbclid = originSession.metadata.fbclid || undefined;
              if (!userId && originSession.metadata.userId && originSession.metadata.userId !== 'guest') {
                userId = originSession.metadata.userId;
              }
            }
          } catch {
            // Ignore session metadata lookup failure
          }

          try {
            const subObj = await stripe.subscriptions.retrieve(subscriptionId);
            currentPeriodEndIso = getSubscriptionPeriodEndIso(subObj);
            cancelAtPeriodEnd = Boolean(subObj.cancel_at_period_end || subObj.cancel_at);
            if (!marketingConsent) marketingConsent = subObj.metadata?.marketingConsent || '';
            if (!fbclid) fbclid = subObj.metadata?.fbclid || undefined;
            if (!userId && subObj.metadata?.userId && subObj.metadata.userId !== 'guest') {
              userId = subObj.metadata.userId;
            }
          } catch {
            // Ignore subscription lookup failure
          }
        }

        localUsers.updateUser(userId, email || existingProfile?.email || undefined, customerId, {
          isPro: true,
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscriptionId,
          subscriptionStatus: 'active',
          pastDueSince: null,
          ...(currentPeriodEndIso !== undefined ? { currentPeriodEnd: currentPeriodEndIso } : {}),
          cancelAtPeriodEnd,
        });

        await syncProfilePatchToSupabase(
          sbEnv,
          {
            userId,
            email: email || existingProfile?.email || undefined,
            customerId,
            subscriptionId,
          },
          {
            is_pro: true,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            subscription_status: 'active',
            past_due_since: null,
            cancel_at_period_end: cancelAtPeriodEnd,
            ...(currentPeriodEndIso !== undefined ? { current_period_end: currentPeriodEndIso } : {}),
          },
          { throwOnError: true }
        );

        // Fire Purchase ONLY on the first paid invoice (amount_paid > 0), with event_id = invoice.id
        let isFirstPaidInvoice = true;
        if (subscriptionId) {
          try {
            const paidInvoices = await stripe.invoices.list({
              subscription: subscriptionId,
              status: 'paid',
              limit: 10,
            });
            const positivePaid = paidInvoices.data.filter((inv) => (inv.amount_paid || 0) > 0);
            if (positivePaid.length > 1) {
              const earliest = [...positivePaid].sort((a, b) => a.created - b.created)[0];
              isFirstPaidInvoice = earliest?.id === invoice.id;
            }
          } catch {
            // Default to firing with invoice.id dedup if list call fails
          }
        }

        if (isFirstPaidInvoice && marketingConsent === 'true') {
          await sendMetaCapiEvent({
            sbEnv,
            eventName: 'Purchase',
            eventId: invoice.id,
            email: email || existingProfile?.email || undefined,
            currency: (invoice.currency || 'usd').toUpperCase(),
            value: (invoice.amount_paid || 0) / 100,
            fbclid,
            eventSourceUrl: baseUrl,
          });
        }
        break;
      }

      default:
        break;
    }

    return { deduplicated: false };
  } catch (err) {
    await releaseStripeEventClaim(sbEnv, event.id);
    throw err;
  }
}
