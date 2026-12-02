import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type Stripe from 'stripe';

export interface SiteSettingsRecord {
  metaPixelId: string;
  metaCapiToken: string;
  ga4Id: string;
  gtmId: string;
  tiktokPixelId: string;
  pinterestTagId: string;
  promoBannerEnabled: boolean;
  promoBannerText: string;
  freeTrialLimit: number;
  defaultBrandName: string;
  updatedAt: string;
}

export interface PublicSiteSettings {
  metaPixelId: string;
  ga4Id: string;
  gtmId: string;
  tiktokPixelId: string;
  pinterestTagId: string;
  promoBannerEnabled: boolean;
  promoBannerText: string;
  freeTrialLimit: number;
  trialDays: number;
  defaultBrandName: string;
}

export interface AdminUserRow {
  id: string;
  email: string;
  displayName: string;
  isPro: boolean;
  subscriptionStatus: string;
  stripeCustomerId?: string;
  preferredLanguage?: string;
  preferredCurrency?: string;
  createdAt: string;
  source: 'supabase' | 'local';
}

export interface AdminPaymentRow {
  id: string;
  email: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  utmSource?: string;
  utmCampaign?: string;
  fbclid?: string;
}

export interface AdminDailyPoint {
  date: string;
  newUsers: number;
  paidCount: number;
}

export interface AdminCampaignRow {
  campaign: string;
  source: string;
  paidCount: number;
  revenueByCurrency: Record<string, number>;
}

export interface AdminOverviewResponse {
  adminEmail: string;
  generatedAt: string;
  health: {
    stripeConfigured: boolean;
    supabaseConfigured: boolean;
    supabaseAdminConfigured: boolean;
    supabaseSettingsTableReady: boolean;
    metaPixelActive: boolean;
    metaCapiActive: boolean;
  };
  stats: {
    totalUsers: number;
    proUsers: number;
    freeUsers: number;
    conversionRate: number;
    newUsersToday: number;
    newUsers7d: number;
    newUsers30d: number;
    activeSubscriptions: number;
    canceledSubscriptions: number;
    mrrByCurrency: Record<string, number>;
    revenue30dByCurrency: Record<string, number>;
    totalRevenueByCurrency: Record<string, number>;
    savedDesignsCount: number;
    nailEventsCount: number;
    customPhotosCount: number;
  };
  dailySeries: AdminDailyPoint[];
  recentPayments: AdminPaymentRow[];
  campaigns: AdminCampaignRow[];
  settings: PublicSiteSettings & {
    hasMetaCapiToken: boolean;
    metaCapiTokenMasked: string;
    updatedAt: string;
  };
}

export interface LocalUserLike {
  id: string;
  email: string;
  displayName: string;
  isPro: boolean;
  stripeCustomerId?: string;
  createdAt: string;
}

function cleanEnvVal(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '').trim();
}

export function getAdminEmail(): string {
  return (cleanEnvVal(process.env.ADMIN_EMAIL) || 's.jadidi@uhp.ac.ma').toLowerCase();
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === getAdminEmail();
}

function defaultSiteSettings(): SiteSettingsRecord {
  return {
    metaPixelId: cleanEnvVal(process.env.META_PIXEL_ID || process.env.VITE_META_PIXEL_ID),
    metaCapiToken: cleanEnvVal(process.env.META_CAPI_TOKEN),
    ga4Id: cleanEnvVal(process.env.GA4_MEASUREMENT_ID),
    gtmId: cleanEnvVal(process.env.GTM_CONTAINER_ID),
    tiktokPixelId: cleanEnvVal(process.env.TIKTOK_PIXEL_ID),
    pinterestTagId: cleanEnvVal(process.env.PINTEREST_TAG_ID),
    promoBannerEnabled: false,
    promoBannerText: '',
    freeTrialLimit: 1,
    defaultBrandName: 'Ime Beauty',
    updatedAt: new Date().toISOString(),
  };
}

function resolveSettingsFilePath(): string {
  const localDir = path.join(process.cwd(), '.data');
  try {
    fs.mkdirSync(localDir, { recursive: true });
    return path.join(localDir, 'site-settings.json');
  } catch {
    return '/tmp/nailcraft-site-settings.json';
  }
}

function readSettingsFromFile(): Partial<SiteSettingsRecord> | null {
  const candidates = [
    path.join(process.cwd(), '.data', 'site-settings.json'),
    '/tmp/nailcraft-site-settings.json',
  ];
  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw) as Partial<SiteSettingsRecord>;
    } catch {
      // Try next path
    }
  }
  return null;
}

function writeSettingsToFile(settings: SiteSettingsRecord): void {
  const filePath = resolveSettingsFilePath();
  try {
    fs.writeFileSync(filePath, JSON.stringify(settings, null, 2), { encoding: 'utf8', mode: 0o600 });
  } catch {
    // Non-fatal in read-only runtimes
  }
}

function stripTags(str: string): string {
  return str.replace(/[<>]/g, '').trim();
}

function maskSecret(secret: string): string {
  if (!secret) return '';
  if (secret.length <= 10) return '••••••';
  return `${secret.slice(0, 5)}••••${secret.slice(-4)}`;
}

export function resolveTrialDays(): number {
  const raw = cleanEnvVal(process.env.STRIPE_TRIAL_DAYS);
  if (!raw) return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(30, Math.floor(parsed));
}

export function toPublicSiteSettings(s: SiteSettingsRecord): PublicSiteSettings {
  return {
    metaPixelId: s.metaPixelId,
    ga4Id: s.ga4Id,
    gtmId: s.gtmId,
    tiktokPixelId: s.tiktokPixelId,
    pinterestTagId: s.pinterestTagId,
    promoBannerEnabled: Boolean(s.promoBannerEnabled && s.promoBannerText),
    promoBannerText: s.promoBannerText,
    freeTrialLimit: s.freeTrialLimit,
    trialDays: resolveTrialDays(),
    defaultBrandName:
      !s.defaultBrandName ||
      s.defaultBrandName === 'NailCraft Studio' ||
      s.defaultBrandName === 'ImeBeauty'
        ? 'Ime Beauty'
        : s.defaultBrandName,
  };
}

export async function loadSiteSettings(sbEnv: {
  url: string;
  serviceKey: string;
}): Promise<{ settings: SiteSettingsRecord; supabaseTableReady: boolean }> {
  const base = defaultSiteSettings();
  const fileData = readSettingsFromFile();
  let merged: SiteSettingsRecord = {
    ...base,
    ...(fileData || {}),
    metaPixelId: fileData?.metaPixelId ?? base.metaPixelId,
    metaCapiToken: fileData?.metaCapiToken || base.metaCapiToken,
  };

  let supabaseTableReady = false;
  if (sbEnv.url && sbEnv.serviceKey) {
    try {
      const res = await fetch(`${sbEnv.url}/rest/v1/site_settings?id=eq.global&select=*`, {
        headers: {
          apikey: sbEnv.serviceKey,
          Authorization: `Bearer ${sbEnv.serviceKey}`,
        },
      });
      if (res.ok) {
        supabaseTableReady = true;
        const rows = (await res.json()) as Array<{
          meta_pixel_id?: string;
          meta_capi_token?: string;
          ga4_id?: string;
          gtm_id?: string;
          tiktok_pixel_id?: string;
          pinterest_tag_id?: string;
          promo_banner_enabled?: boolean;
          promo_banner_text?: string;
          free_trial_limit?: number;
          default_brand_name?: string;
          updated_at?: string;
        }>;
        const row = rows?.[0];
        if (row) {
          merged = {
            metaPixelId: row.meta_pixel_id ?? merged.metaPixelId,
            metaCapiToken: row.meta_capi_token || merged.metaCapiToken,
            ga4Id: row.ga4_id ?? merged.ga4Id,
            gtmId: row.gtm_id ?? merged.gtmId,
            tiktokPixelId: row.tiktok_pixel_id ?? merged.tiktokPixelId,
            pinterestTagId: row.pinterest_tag_id ?? merged.pinterestTagId,
            promoBannerEnabled: Boolean(row.promo_banner_enabled),
            promoBannerText: row.promo_banner_text ?? '',
            freeTrialLimit:
              typeof row.free_trial_limit === 'number' ? row.free_trial_limit : merged.freeTrialLimit,
            defaultBrandName: row.default_brand_name || merged.defaultBrandName,
            updatedAt: row.updated_at || merged.updatedAt,
          };
          writeSettingsToFile(merged);
        }
      }
    } catch {
      // Use file/env fallback
    }
  }

  return { settings: merged, supabaseTableReady };
}

export function validateSiteSettingsPatch(
  current: SiteSettingsRecord,
  body: Record<string, unknown>
): { ok: true; next: SiteSettingsRecord } | { ok: false; error: string } {
  const metaPixelId =
    typeof body.metaPixelId === 'string' ? body.metaPixelId.trim() : current.metaPixelId;
  if (metaPixelId && !/^\d{6,24}$/.test(metaPixelId)) {
    return { ok: false, error: 'Meta Pixel ID must be 6–24 digits (e.g. 123456789012345).' };
  }

  const ga4Id =
    typeof body.ga4Id === 'string' ? body.ga4Id.trim().toUpperCase() : current.ga4Id;
  if (ga4Id && !/^G-[A-Z0-9]{4,16}$/.test(ga4Id)) {
    return { ok: false, error: 'GA4 Measurement ID must look like G-XXXXXXXXXX.' };
  }

  const gtmId =
    typeof body.gtmId === 'string' ? body.gtmId.trim().toUpperCase() : current.gtmId;
  if (gtmId && !/^GTM-[A-Z0-9]{4,12}$/.test(gtmId)) {
    return { ok: false, error: 'GTM Container ID must look like GTM-XXXXXXX.' };
  }

  const tiktokPixelId =
    typeof body.tiktokPixelId === 'string' ? body.tiktokPixelId.trim() : current.tiktokPixelId;
  if (tiktokPixelId && !/^[A-Z0-9]{8,30}$/i.test(tiktokPixelId)) {
    return { ok: false, error: 'TikTok Pixel ID must be 8–30 alphanumeric characters.' };
  }

  const pinterestTagId =
    typeof body.pinterestTagId === 'string' ? body.pinterestTagId.trim() : current.pinterestTagId;
  if (pinterestTagId && !/^\d{8,20}$/.test(pinterestTagId)) {
    return { ok: false, error: 'Pinterest Tag ID must be 8–20 digits.' };
  }

  let metaCapiToken = current.metaCapiToken;
  if (body.clearMetaCapiToken === true) {
    metaCapiToken = '';
  } else if (typeof body.metaCapiToken === 'string' && body.metaCapiToken.trim()) {
    const cleanToken = body.metaCapiToken.trim();
    if (/\s/.test(cleanToken) || cleanToken.length < 16 || cleanToken.length > 400) {
      return { ok: false, error: 'Meta Conversions API Token format looks invalid.' };
    }
    metaCapiToken = cleanToken;
  }

  const promoBannerEnabled =
    typeof body.promoBannerEnabled === 'boolean'
      ? body.promoBannerEnabled
      : current.promoBannerEnabled;
  const promoBannerText =
    typeof body.promoBannerText === 'string'
      ? stripTags(body.promoBannerText).slice(0, 140)
      : current.promoBannerText;

  const rawLimit =
    typeof body.freeTrialLimit === 'number'
      ? body.freeTrialLimit
      : typeof body.freeTrialLimit === 'string'
        ? Number(body.freeTrialLimit)
        : current.freeTrialLimit;
  const freeTrialLimit = Number.isFinite(rawLimit)
    ? Math.max(0, Math.min(5, Math.floor(rawLimit)))
    : current.freeTrialLimit;

  const defaultBrandName =
    typeof body.defaultBrandName === 'string'
      ? stripTags(body.defaultBrandName).slice(0, 36) || 'Ime Beauty'
      : current.defaultBrandName;

  return {
    ok: true,
    next: {
      metaPixelId,
      metaCapiToken,
      ga4Id,
      gtmId,
      tiktokPixelId,
      pinterestTagId,
      promoBannerEnabled,
      promoBannerText,
      freeTrialLimit,
      defaultBrandName,
      updatedAt: new Date().toISOString(),
    },
  };
}

export async function saveSiteSettings(
  next: SiteSettingsRecord,
  sbEnv: { url: string; serviceKey: string }
): Promise<{ supabaseSaved: boolean }> {
  writeSettingsToFile(next);
  if (!sbEnv.url || !sbEnv.serviceKey) {
    return { supabaseSaved: false };
  }

  try {
    const res = await fetch(`${sbEnv.url}/rest/v1/site_settings?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: sbEnv.serviceKey,
        Authorization: `Bearer ${sbEnv.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: 'global',
        meta_pixel_id: next.metaPixelId,
        meta_capi_token: next.metaCapiToken,
        ga4_id: next.ga4Id,
        gtm_id: next.gtmId,
        tiktok_pixel_id: next.tiktokPixelId,
        pinterest_tag_id: next.pinterestTagId,
        promo_banner_enabled: next.promoBannerEnabled,
        promo_banner_text: next.promoBannerText,
        free_trial_limit: next.freeTrialLimit,
        default_brand_name: next.defaultBrandName,
        updated_at: next.updatedAt,
      }),
    });
    return { supabaseSaved: res.ok };
  } catch {
    return { supabaseSaved: false };
  }
}

export type MetaCapiEventName = 'Purchase' | 'StartTrial';

export async function sendMetaCapiEvent(params: {
  sbEnv: { url: string; serviceKey: string };
  eventName: MetaCapiEventName;
  eventId: string;
  email?: string;
  currency: string;
  value: number;
  clientIp?: string;
  userAgent?: string;
  fbclid?: string;
  eventSourceUrl?: string;
}): Promise<void> {
  const { settings } = await loadSiteSettings(params.sbEnv);
  if (!settings.metaPixelId || !settings.metaCapiToken) return;
  if (!/^\d{6,24}$/.test(settings.metaPixelId)) return;

  const userData: Record<string, unknown> = {};
  if (params.email) {
    const hashedEmail = crypto
      .createHash('sha256')
      .update(params.email.trim().toLowerCase())
      .digest('hex');
    userData.em = [hashedEmail];
  }
  if (params.clientIp) userData.client_ip_address = params.clientIp;
  if (params.userAgent) userData.client_user_agent = params.userAgent;
  if (params.fbclid) {
    userData.fbc = `fb.1.${Date.now()}.${params.fbclid}`;
  }

  try {
    await fetch(
      `https://graph.facebook.com/v20.0/${encodeURIComponent(settings.metaPixelId)}/events?access_token=${encodeURIComponent(settings.metaCapiToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: [
            {
              event_name: params.eventName,
              event_time: Math.floor(Date.now() / 1000),
              event_id: params.eventId,
              action_source: 'website',
              ...(params.eventSourceUrl ? { event_source_url: params.eventSourceUrl } : {}),
              user_data: userData,
              custom_data: {
                currency: params.currency.toUpperCase(),
                value: params.value,
                content_name: 'Ime Beauty Pro Monthly',
              },
            },
          ],
        }),
      }
    );
  } catch {
    // Non-blocking telemetry call
  }
}

export async function sendMetaCapiPurchase(params: {
  sbEnv: { url: string; serviceKey: string };
  eventId: string;
  email?: string;
  currency: string;
  value: number;
  clientIp?: string;
  userAgent?: string;
  fbclid?: string;
  eventSourceUrl?: string;
}): Promise<void> {
  return sendMetaCapiEvent({ ...params, eventName: 'Purchase' });
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

async function fetchSupabaseCount(
  sbEnv: { url: string; serviceKey: string },
  table: string
): Promise<number> {
  if (!sbEnv.url || !sbEnv.serviceKey) return 0;
  try {
    const res = await fetch(`${sbEnv.url}/rest/v1/${table}?select=id`, {
      method: 'HEAD',
      headers: {
        apikey: sbEnv.serviceKey,
        Authorization: `Bearer ${sbEnv.serviceKey}`,
        Prefer: 'count=exact',
      },
    });
    if (!res.ok) return 0;
    const range = res.headers.get('content-range') || '';
    const totalPart = range.split('/')[1];
    const parsed = Number(totalPart);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export async function listAdminUsers(params: {
  sbEnv: { url: string; serviceKey: string };
  localUsers: LocalUserLike[];
}): Promise<AdminUserRow[]> {
  const byEmail = new Map<string, AdminUserRow>();

  for (const u of params.localUsers) {
    const email = u.email.trim().toLowerCase();
    byEmail.set(email, {
      id: u.id,
      email,
      displayName: u.displayName || email.split('@')[0],
      isPro: Boolean(u.isPro),
      subscriptionStatus: u.isPro ? 'active' : 'free',
      stripeCustomerId: u.stripeCustomerId,
      createdAt: u.createdAt || new Date().toISOString(),
      source: 'local',
    });
  }

  if (params.sbEnv.url && params.sbEnv.serviceKey) {
    try {
      const res = await fetch(
        `${params.sbEnv.url}/rest/v1/profiles?select=id,email,display_name,is_pro,subscription_status,stripe_customer_id,preferred_language,preferred_currency,created_at&order=created_at.desc&limit=500`,
        {
          headers: {
            apikey: params.sbEnv.serviceKey,
            Authorization: `Bearer ${params.sbEnv.serviceKey}`,
          },
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<{
          id: string;
          email?: string;
          display_name?: string;
          is_pro?: boolean;
          subscription_status?: string;
          stripe_customer_id?: string;
          preferred_language?: string;
          preferred_currency?: string;
          created_at?: string;
        }>;
        for (const r of rows) {
          const email = (r.email || '').trim().toLowerCase();
          const key = email || r.id;
          byEmail.set(key, {
            id: r.id,
            email: email || r.id,
            displayName: r.display_name || (email ? email.split('@')[0] : 'Studio Member'),
            isPro: Boolean(r.is_pro),
            subscriptionStatus: r.subscription_status || (r.is_pro ? 'active' : 'free'),
            stripeCustomerId: r.stripe_customer_id || undefined,
            preferredLanguage: r.preferred_language || undefined,
            preferredCurrency: r.preferred_currency || undefined,
            createdAt: r.created_at || new Date().toISOString(),
            source: 'supabase',
          });
        }
      }
    } catch {
      // Fall back to local store
    }
  }

  return Array.from(byEmail.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function adminUpdateUserPro(params: {
  sbEnv: { url: string; serviceKey: string };
  userId?: string;
  email?: string;
  isPro: boolean;
  onUpdateLocal?: (userId: string | undefined, email: string | undefined, isPro: boolean) => void;
}): Promise<boolean> {
  const cleanEmail = params.email?.trim().toLowerCase();
  params.onUpdateLocal?.(params.userId, cleanEmail, params.isPro);

  if (!params.sbEnv.url || !params.sbEnv.serviceKey) {
    return true;
  }

  const filter = params.userId
    ? `id=eq.${encodeURIComponent(params.userId)}`
    : cleanEmail
      ? `email=eq.${encodeURIComponent(cleanEmail)}`
      : '';
  if (!filter) return false;

  try {
    const res = await fetch(`${params.sbEnv.url}/rest/v1/profiles?${filter}`, {
      method: 'PATCH',
      headers: {
        apikey: params.sbEnv.serviceKey,
        Authorization: `Bearer ${params.sbEnv.serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        is_pro: params.isPro,
        subscription_status: params.isPro ? 'active' : 'free',
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function buildAdminOverview(params: {
  stripe: Stripe | null;
  sbEnv: { url: string; serviceKey: string; configured: boolean; adminConfigured: boolean };
  localUsers: LocalUserLike[];
}): Promise<AdminOverviewResponse> {
  const [users, settingsRes, designsCount, eventsCount, photosCount] = await Promise.all([
    listAdminUsers({ sbEnv: params.sbEnv, localUsers: params.localUsers }),
    loadSiteSettings(params.sbEnv),
    fetchSupabaseCount(params.sbEnv, 'saved_designs'),
    fetchSupabaseCount(params.sbEnv, 'nail_events'),
    fetchSupabaseCount(params.sbEnv, 'user_canvas_photos'),
  ]);

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);

  let newUsersToday = 0;
  let newUsers7d = 0;
  let newUsers30d = 0;

  for (const u of users) {
    const ts = new Date(u.createdAt).getTime();
    if (!Number.isFinite(ts)) continue;
    if (ts >= startToday.getTime()) newUsersToday += 1;
    if (now - ts <= 7 * dayMs) newUsers7d += 1;
    if (now - ts <= 30 * dayMs) newUsers30d += 1;
  }

  let activeSubscriptions = 0;
  let canceledSubscriptions = 0;
  const mrrByCurrency: Record<string, number> = {};
  const revenue30dByCurrency: Record<string, number> = {};
  const totalRevenueByCurrency: Record<string, number> = {};
  const recentPayments: AdminPaymentRow[] = [];
  const campaignMap = new Map<string, AdminCampaignRow>();

  // Daily series for last 14 days
  const dailyMap = new Map<string, AdminDailyPoint>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now - i * dayMs).toISOString().slice(0, 10);
    dailyMap.set(d, { date: d, newUsers: 0, paidCount: 0 });
  }
  for (const u of users) {
    const d = new Date(u.createdAt).toISOString().slice(0, 10);
    const point = dailyMap.get(d);
    if (point) point.newUsers += 1;
  }

  if (params.stripe) {
    const [subsRes, sessionsRes] = await Promise.allSettled([
      params.stripe.subscriptions.list({ status: 'all', limit: 100 }),
      params.stripe.checkout.sessions.list({ limit: 100 }),
    ]);

    if (subsRes.status === 'fulfilled') {
      for (const sub of subsRes.value.data) {
        if (sub.status === 'active' || sub.status === 'trialing') {
          activeSubscriptions += 1;
          for (const item of sub.items.data) {
            const cur = (item.price?.currency || 'usd').toUpperCase();
            const unit = (item.price?.unit_amount || 0) / 100;
            const qty = item.quantity || 1;
            const monthly =
              item.price?.recurring?.interval === 'year' ? (unit * qty) / 12 : unit * qty;
            mrrByCurrency[cur] = roundMoney((mrrByCurrency[cur] || 0) + monthly);
          }
        } else if (sub.status === 'canceled') {
          canceledSubscriptions += 1;
        }
      }
    }

    if (sessionsRes.status === 'fulfilled') {
      for (const s of sessionsRes.value.data) {
        if (s.payment_status !== 'paid') continue;
        const cur = (s.currency || 'usd').toUpperCase();
        const amount = roundMoney((s.amount_total || 0) / 100);
        const createdMs = s.created * 1000;
        const dayKey = new Date(createdMs).toISOString().slice(0, 10);
        const dailyPoint = dailyMap.get(dayKey);
        if (dailyPoint) dailyPoint.paidCount += 1;

        totalRevenueByCurrency[cur] = roundMoney((totalRevenueByCurrency[cur] || 0) + amount);
        if (now - createdMs <= 30 * dayMs) {
          revenue30dByCurrency[cur] = roundMoney((revenue30dByCurrency[cur] || 0) + amount);
        }

        const utmSource = s.metadata?.utmSource || '';
        const utmCampaign = s.metadata?.utmCampaign || '';
        const fbclid = s.metadata?.fbclid || '';

        if (recentPayments.length < 25) {
          recentPayments.push({
            id: s.id,
            email: s.customer_details?.email || s.customer_email || s.metadata?.userId || 'Guest',
            amount,
            currency: cur,
            status: s.payment_status,
            createdAt: new Date(createdMs).toISOString(),
            utmSource: utmSource || undefined,
            utmCampaign: utmCampaign || undefined,
            fbclid: fbclid || undefined,
          });
        }

        const campKey = `${utmSource || 'direct'}::${utmCampaign || 'organic'}`;
        const existingCamp = campaignMap.get(campKey) || {
          campaign: utmCampaign || 'Organic / Direct',
          source: utmSource || (fbclid ? 'facebook' : 'direct'),
          paidCount: 0,
          revenueByCurrency: {},
        };
        existingCamp.paidCount += 1;
        existingCamp.revenueByCurrency[cur] = roundMoney(
          (existingCamp.revenueByCurrency[cur] || 0) + amount
        );
        campaignMap.set(campKey, existingCamp);
      }
    }
  }

  const proUsers = users.filter((u) => u.isPro).length;
  const totalUsers = users.length;
  const freeUsers = Math.max(0, totalUsers - proUsers);
  const conversionRate = totalUsers > 0 ? Math.round((proUsers / totalUsers) * 1000) / 10 : 0;

  return {
    adminEmail: getAdminEmail(),
    generatedAt: new Date().toISOString(),
    health: {
      stripeConfigured: Boolean(params.stripe),
      supabaseConfigured: params.sbEnv.configured,
      supabaseAdminConfigured: params.sbEnv.adminConfigured,
      supabaseSettingsTableReady: settingsRes.supabaseTableReady,
      metaPixelActive: Boolean(settingsRes.settings.metaPixelId),
      metaCapiActive: Boolean(settingsRes.settings.metaPixelId && settingsRes.settings.metaCapiToken),
    },
    stats: {
      totalUsers,
      proUsers,
      freeUsers,
      conversionRate,
      newUsersToday,
      newUsers7d,
      newUsers30d,
      activeSubscriptions,
      canceledSubscriptions,
      mrrByCurrency,
      revenue30dByCurrency,
      totalRevenueByCurrency,
      savedDesignsCount: designsCount,
      nailEventsCount: eventsCount,
      customPhotosCount: photosCount,
    },
    dailySeries: Array.from(dailyMap.values()),
    recentPayments,
    campaigns: Array.from(campaignMap.values()).sort((a, b) => b.paidCount - a.paidCount),
    settings: {
      ...toPublicSiteSettings(settingsRes.settings),
      hasMetaCapiToken: Boolean(settingsRes.settings.metaCapiToken),
      metaCapiTokenMasked: maskSecret(settingsRes.settings.metaCapiToken),
      updatedAt: settingsRes.settings.updatedAt,
    },
  };
}
