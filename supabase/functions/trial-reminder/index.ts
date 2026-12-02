// Supabase Edge Function: trial-reminder
// Scheduled hourly via pg_cron (see supabase/migrations/004_stripe_trial_protections.sql).
// 1) Expires past_due subscriptions whose 3-day grace window has elapsed:
//    is_pro = false where subscription_status = 'past_due' and past_due_since < now() - interval '3 days'.
// 2) Selects profiles where:
//    subscription_status = 'trialing'
//    trial_end between now() and now() + interval '24 hours'
//    trial_reminder_sent = false
//    Sends an idempotent Resend email containing charge date, amount in customer's currency,
//    and a link to the billing portal (/api/stripe/portal flow via the app),
//    then marks trial_reminder_sent = true.

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const CURRENCY_PRICES: Record<string, { formatted: string; minor: number }> = {
  USD: { formatted: '$4.99', minor: 499 },
  EUR: { formatted: '€4.59', minor: 459 },
  GBP: { formatted: '£3.99', minor: 399 },
  CAD: { formatted: 'CA$4.99', minor: 499 },
  AUD: { formatted: 'A$4.99', minor: 499 },
  MAD: { formatted: '50 MAD', minor: 5000 },
  SAR: { formatted: '19 SAR', minor: 1900 },
};

interface ProfileRow {
  id: string;
  email: string | null;
  display_name: string | null;
  preferred_currency: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  trial_end: string | null;
  trial_reminder_sent: boolean | null;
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
    const val = Math.round(minor / 100);
    return `${val} ${upper}`;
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

async function resolveChargeAmount(
  profile: ProfileRow,
  stripeSecretKey: string
): Promise<string> {
  const prefCurrency = (profile.preferred_currency || 'USD').toUpperCase();

  if (stripeSecretKey && profile.stripe_customer_id) {
    try {
      const qs = new URLSearchParams({ customer: profile.stripe_customer_id });
      if (profile.stripe_subscription_id) {
        qs.set('subscription', profile.stripe_subscription_id);
      }
      const res = await fetch(`https://api.stripe.com/v1/invoices/upcoming?${qs.toString()}`, {
        headers: {
          Authorization: `Bearer ${stripeSecretKey}`,
        },
      });
      if (res.ok) {
        const inv = (await res.json()) as { amount_due?: number; currency?: string };
        if (typeof inv.amount_due === 'number' && inv.amount_due > 0 && inv.currency) {
          return formatMoneyFromMinor(inv.amount_due, inv.currency);
        }
      }
    } catch {
      // Fallback to preferred currency table
    }
  }

  return (CURRENCY_PRICES[prefCurrency] || CURRENCY_PRICES.USD).formatted;
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = (Deno.env.get('SUPABASE_URL') || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '').trim();
  const resendApiKey = (Deno.env.get('RESEND_API_KEY') || '').trim();
  const emailFrom = (Deno.env.get('EMAIL_FROM') || '').trim();
  const stripeSecretKey = (Deno.env.get('STRIPE_SECRET_KEY') || '').trim();
  const appUrl = (Deno.env.get('APP_URL') || 'https://imebeauty.com').trim().replace(/\/+$/, '');
  const cronSecret = (Deno.env.get('CRON_SECRET') || '').trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Missing Supabase server configuration' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const authHeader = req.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const authorized =
    (bearer && timingSafeEqualStr(bearer, serviceRoleKey)) ||
    (cronSecret && bearer && timingSafeEqualStr(bearer, cronSecret));

  if (!authorized) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const now = new Date();

  // Step 1: Revoke Pro for past_due subscriptions whose 3-day grace window has expired
  const pastDueCutoff = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
  let pastDueRevoked = 0;
  const expireParams = new URLSearchParams({
    subscription_status: 'eq.past_due',
    is_pro: 'eq.true',
  });
  expireParams.append('past_due_since', `lt.${pastDueCutoff}`);

  const expireRes = await fetch(`${supabaseUrl}/rest/v1/profiles?${expireParams.toString()}`, {
    method: 'PATCH',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      is_pro: false,
      updated_at: now.toISOString(),
    }),
  });
  if (expireRes.ok) {
    const expiredRows = (await expireRes.json().catch(() => [])) as Array<{ id: string }>;
    pastDueRevoked = Array.isArray(expiredRows) ? expiredRows.length : 0;
  }

  if (!resendApiKey || !emailFrom) {
    return new Response(
      JSON.stringify({
        ok: true,
        pastDueRevoked,
        warning: 'RESEND_API_KEY and EMAIL_FROM not configured; skipped reminder emails',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Step 2: Send 24-hour trial-ending Resend reminders
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const queryParams = new URLSearchParams({
    select:
      'id,email,display_name,preferred_currency,stripe_customer_id,stripe_subscription_id,trial_end,trial_reminder_sent',
    subscription_status: 'eq.trialing',
    trial_reminder_sent: 'eq.false',
    limit: '200',
  });
  queryParams.append('trial_end', `gte.${now.toISOString()}`);
  queryParams.append('trial_end', `lte.${in24h.toISOString()}`);

  const profilesRes = await fetch(`${supabaseUrl}/rest/v1/profiles?${queryParams.toString()}`, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
  });

  if (!profilesRes.ok) {
    const errText = await profilesRes.text();
    return new Response(JSON.stringify({ error: 'Failed to query profiles', detail: errText, pastDueRevoked }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const rows = (await profilesRes.json()) as ProfileRow[];
  const portalEntryUrl = `${appUrl}/?portal=1`;

  let sentCount = 0;
  let skippedCount = 0;
  let errorCount = 0;

  for (const profile of rows) {
    const email = (profile.email || '').trim().toLowerCase();
    if (!email || !profile.trial_end || profile.trial_reminder_sent) {
      skippedCount += 1;
      continue;
    }

    const claimRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(profile.id)}&trial_reminder_sent=eq.false&subscription_status=eq.trialing`,
      {
        method: 'PATCH',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          trial_reminder_sent: true,
          updated_at: new Date().toISOString(),
        }),
      }
    );

    if (!claimRes.ok) {
      errorCount += 1;
      continue;
    }

    const claimedRows = (await claimRes.json()) as Array<{ id: string }>;
    if (!Array.isArray(claimedRows) || claimedRows.length === 0) {
      skippedCount += 1;
      continue;
    }

    const chargePrice = await resolveChargeAmount(profile, stripeSecretKey);
    const chargeDateFormatted = new Date(profile.trial_end).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });

    const displayName = (profile.display_name || 'there').trim();
    const idempotencyKey = `trial-reminder-${profile.id}-${profile.stripe_subscription_id || profile.trial_end}`;

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1E1818; max-width: 560px; margin: 0 auto; padding: 28px 20px; background: #FAF8F7;">
        <div style="background: #FFFFFF; border: 1px solid #E5DDDB; border-radius: 18px; padding: 28px;">
          <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #8C3B4D; font-weight: 600;">Ime Beauty Pro</p>
          <h1 style="margin: 0 0 16px; font-size: 22px; line-height: 1.3; color: #1E1818;">Your 5-day free trial ends tomorrow</h1>
          <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #4B413F;">
            Hi ${escapeHtml(displayName)}, this is a reminder that your 5-day Ime Beauty Pro free trial ends on <strong>${escapeHtml(chargeDateFormatted)}</strong>.
          </p>
          <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #4B413F;">
            Unless cancelled beforehand, your subscription will automatically renew on <strong>${escapeHtml(chargeDateFormatted)}</strong> for <strong>${escapeHtml(chargePrice)}/month</strong>.
          </p>
          <p style="margin: 0 0 24px;">
            <a href="${escapeHtml(portalEntryUrl)}" style="display: inline-block; background: #8C3B4D; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 12px;">
              Manage subscription
            </a>
          </p>
          <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #6B5E5B;">
            You can cancel anytime before ${escapeHtml(chargeDateFormatted)} via Account &gt; Manage subscription (${escapeHtml(portalEntryUrl)}).
          </p>
        </div>
      </div>
    `.trim();

    const text = [
      `Hi ${displayName},`,
      '',
      `Your 5-day Ime Beauty Pro free trial ends tomorrow (${chargeDateFormatted}).`,
      `Your first charge of ${chargePrice}/month will be processed automatically on ${chargeDateFormatted} unless you cancel beforehand.`,
      '',
      `Manage or cancel anytime: ${portalEntryUrl}`,
    ].join('\n');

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
        text,
      }),
    });

    if (!resendRes.ok) {
      await fetch(
        `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(profile.id)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            trial_reminder_sent: false,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      errorCount += 1;
      continue;
    }

    sentCount += 1;
  }

  return new Response(
    JSON.stringify({
      ok: true,
      pastDueRevoked,
      scanned: rows.length,
      sent: sentCount,
      skipped: skippedCount,
      errors: errorCount,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
});
