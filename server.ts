import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';
import {
  adminUpdateUserPro,
  buildAdminOverview,
  getAdminEmail,
  isAdminEmail,
  listAdminUsers,
  loadSiteSettings,
  saveSiteSettings,
  sendMetaCapiEvent,
  toPublicSiteSettings,
  validateSiteSettingsPatch,
} from './api/_adminSupport.ts';
import {
  CURRENCY_AMOUNTS as STRIPE_CURRENCY_AMOUNTS,
  fetchSupabaseProfile,
  getSubscriptionTrialEndIso,
  hasUserUsedTrial,
  LocalUserSyncAdapter,
  processStripeWebhookEvent,
  resolveStripeCustomerForUser,
  syncProfilePatchToSupabase,
} from './api/_stripeSupport.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

const stripeSecret = (
  process.env.STRIPE_SECRET_KEY ||
  process.env.STRIPE_SECRET ||
  process.env.STRIPE_API_KEY ||
  ''
)
  .trim()
  .replace(/^["']|["']$/g, '')
  .trim();
const stripeWebhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || '')
  .trim()
  .replace(/^["']|["']$/g, '')
  .trim();
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

const DATA_DIR = path.join(__dirname, '.data');
const SESSION_SECRET_PATH = path.join(DATA_DIR, 'session-secret');
const USER_STORE_PATH = path.join(DATA_DIR, 'users.json');
const LEGACY_TMP_USER_STORE_PATH = '/tmp/nailcraft-studio-users.json';

function cleanEnvValue(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '').trim();
}

function resolvePersistentSessionSecret(): string {
  const fromEnv = cleanEnvValue(process.env.SESSION_SECRET);
  if (fromEnv) return fromEnv;

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(SESSION_SECRET_PATH)) {
      const existing = fs.readFileSync(SESSION_SECRET_PATH, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SESSION_SECRET_PATH, generated, { encoding: 'utf8', mode: 0o600 });
    return generated;
  } catch {
    const seed =
      cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
      stripeSecret ||
      cleanEnvValue(process.env.SUPABASE_ANON_KEY) ||
      cleanEnvValue(process.env.VITE_SUPABASE_ANON_KEY) ||
      'nailcraft-studio-persistent-fallback';
    return crypto.createHmac('sha256', 'nailcraft-session-v1').update(seed).digest('hex');
  }
}

const SESSION_SECRET = resolvePersistentSessionSecret();
const SESSION_COOKIE_NAME = 'nc_session';
const PRO_RECEIPT_COOKIE_NAME = 'nc_pro_receipt';

function getPublicSupabaseConfig() {
  const supabaseUrl = cleanEnvValue(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL).replace(/\/+$/, '');
  const supabaseAnonKey = cleanEnvValue(process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY);
  const serviceKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return {
    supabaseUrl,
    supabaseAnonKey,
    serviceKey,
    configured: Boolean(supabaseUrl && supabaseAnonKey),
    adminConfigured: Boolean(supabaseUrl && serviceKey),
  };
}

async function syncProToSupabaseRest(
  userId?: string,
  customerId?: string,
  email?: string
): Promise<void> {
  const supabaseUrl = cleanEnvValue(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL).replace(/\/+$/, '');
  const serviceKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!supabaseUrl || !serviceKey) return;

  const cleanEmail = email?.trim().toLowerCase();

  try {
    if (userId && userId !== 'guest') {
      await fetch(`${supabaseUrl}/rest/v1/profiles?on_conflict=id`, {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          id: userId,
          ...(cleanEmail ? { email: cleanEmail } : {}),
          is_pro: true,
          ...(customerId ? { stripe_customer_id: customerId } : {}),
          subscription_status: 'active',
          updated_at: new Date().toISOString(),
        }),
      });
    } else if (cleanEmail) {
      await fetch(`${supabaseUrl}/rest/v1/profiles?email=eq.${encodeURIComponent(cleanEmail)}`, {
        method: 'PATCH',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_pro: true,
          ...(customerId ? { stripe_customer_id: customerId } : {}),
          subscription_status: 'active',
          updated_at: new Date().toISOString(),
        }),
      });
    }
  } catch {
    // Non-blocking fallback
  }
}

async function findActiveStripePro(
  stripeClient: Stripe | null,
  email?: string,
  userId?: string
): Promise<{ active: boolean; customerId?: string }> {
  if (!stripeClient) return { active: false };
  const cleanEmail = email?.trim().toLowerCase();

  try {
    if (cleanEmail) {
      const customers = await stripeClient.customers.list({ email: cleanEmail, limit: 10 });
      for (const customer of customers.data) {
        const subs = await stripeClient.subscriptions.list({
          customer: customer.id,
          status: 'all',
          limit: 10,
        });
        if (subs.data.some((s) => s.status === 'active' || s.status === 'trialing')) {
          return { active: true, customerId: customer.id };
        }
        const sessions = await stripeClient.checkout.sessions.list({
          customer: customer.id,
          limit: 10,
        });
        if (sessions.data.some((s) => s.payment_status === 'paid')) {
          return { active: true, customerId: customer.id };
        }
      }
    }

    const recentSessions = await stripeClient.checkout.sessions.list({ limit: 40 });
    for (const s of recentSessions.data) {
      if (s.payment_status !== 'paid') continue;
      const sessionEmail = (s.customer_details?.email || s.customer_email || '').trim().toLowerCase();
      const matchesEmail = Boolean(cleanEmail && sessionEmail === cleanEmail);
      const matchesUserId = Boolean(userId && userId !== 'guest' && s.metadata?.userId === userId);
      if (matchesEmail || matchesUserId) {
        return {
          active: true,
          customerId: typeof s.customer === 'string' ? s.customer : undefined,
        };
      }
    }
  } catch {
    // Ignore transient Stripe API lookup error
  }

  return { active: false };
}

async function verifySupabaseAccessToken(
  token: string
): Promise<{ id: string; email: string } | null> {
  const sbConfig = getPublicSupabaseConfig();
  if (!sbConfig.supabaseUrl || !token) return null;
  const apiKey = sbConfig.supabaseAnonKey || sbConfig.serviceKey;
  if (!apiKey) return null;
  try {
    const res = await fetch(`${sbConfig.supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: string; email?: string };
    if (!data?.id || !data?.email) return null;
    return { id: data.id, email: data.email.trim().toLowerCase() };
  } catch {
    return null;
  }
}

interface ServerUserRecord {
  id: string;
  email: string;
  displayName: string;
  passwordSalt: string;
  passwordHash: string;
  isPro: boolean;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionStatus?: string;
  trialUsed?: boolean;
  trialEnd?: string | null;
  createdAt: string;
}

interface SessionClaims {
  sub: string;
  email: string;
  displayName: string;
  isPro: boolean;
  exp: number;
}

const usersByEmail = new Map<string, ServerUserRecord>();
const usersById = new Map<string, ServerUserRecord>();

function mergeUsersFromFile(filePath: string): boolean {
  let loadedAny = false;
  try {
    if (!fs.existsSync(filePath)) return false;
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as ServerUserRecord[];
    if (Array.isArray(parsed)) {
      for (const u of parsed) {
        if (u && typeof u.email === 'string' && typeof u.id === 'string') {
          if (!usersByEmail.has(u.email) && !usersById.has(u.id)) {
            usersByEmail.set(u.email, u);
            usersById.set(u.id, u);
            loadedAny = true;
          }
        }
      }
    }
  } catch {
    // Ignore corrupted temporary store
  }
  return loadedAny;
}

function loadUserStore(): void {
  mergeUsersFromFile(USER_STORE_PATH);
  const migratedFromTmp = mergeUsersFromFile(LEGACY_TMP_USER_STORE_PATH);
  if (migratedFromTmp) {
    saveUserStore();
  }
}

function saveUserStore(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(USER_STORE_PATH, JSON.stringify(Array.from(usersById.values()), null, 2), 'utf8');
  } catch {
    // Ignore write failure in read-only environments
  }
}

loadUserStore();

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signPayload(data: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyPayload<T>(token: string): T | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

function signSessionToken(user: Pick<ServerUserRecord, 'id' | 'email' | 'displayName' | 'isPro'>): string {
  return signPayload({
    sub: user.id,
    email: user.email,
    displayName: user.displayName,
    isPro: Boolean(user.isPro),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 14,
  });
}

function verifySessionToken(token: string): SessionClaims | null {
  const parsed = verifyPayload<Partial<SessionClaims>>(token);
  if (!parsed?.sub || !parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
  return {
    sub: parsed.sub,
    email: parsed.email,
    displayName: parsed.displayName || parsed.email.split('@')[0],
    isPro: Boolean(parsed.isPro),
    exp: parsed.exp,
  };
}

function parseCookies(req: express.Request): Record<string, string> {
  const raw = req.headers.cookie || '';
  const out: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function buildCookieString(name: string, value: string, maxAgeSeconds: number): string {
  return `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=None; Partitioned`;
}

function isSameOriginOrAjax(req: express.Request): boolean {
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function getAuthenticatedUser(req: express.Request): ServerUserRecord | null {
  const authHeader = req.headers.authorization;
  let token: string | null = null;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req);
    token = cookies[SESSION_COOKIE_NAME] || null;
  }

  if (!token) return null;
  const claims = verifySessionToken(token);
  if (!claims) return null;

  const existing = usersById.get(claims.sub) || usersByEmail.get(claims.email);
  if (existing) return existing;

  return {
    id: claims.sub,
    email: claims.email,
    displayName: claims.displayName,
    passwordSalt: '',
    passwordHash: '',
    isPro: claims.isPro,
    createdAt: new Date().toISOString(),
  };
}

function hasVerifiedProReceipt(req: express.Request): boolean {
  const cookies = parseCookies(req);
  const raw = cookies[PRO_RECEIPT_COOKIE_NAME];
  if (!raw) return false;
  const parsed = verifyPayload<{ paid?: boolean; exp?: number }>(raw);
  return Boolean(parsed?.paid && parsed.exp && Date.now() < parsed.exp);
}

function publicUserView(u: ServerUserRecord) {
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    isPro: u.isPro,
    subscriptionStatus: u.subscriptionStatus || (u.isPro ? 'active' : 'free'),
    trialUsed: Boolean(u.trialUsed),
    trialEnd: u.trialEnd ?? null,
    isDemo: false,
  };
}

const localUserSyncAdapter: LocalUserSyncAdapter = {
  updateUser: (userId, email, customerId, patch) => {
    const cleanEmail = email?.trim().toLowerCase();
    let byCust: ServerUserRecord | undefined;
    if (customerId) {
      for (const u of usersById.values()) {
        if (u.stripeCustomerId === customerId) {
          byCust = u;
          break;
        }
      }
    }
    const target =
      (userId ? usersById.get(userId) : undefined) ||
      (cleanEmail ? usersByEmail.get(cleanEmail) : undefined) ||
      byCust;
    if (!target) return;
    if (typeof patch.isPro === 'boolean') target.isPro = patch.isPro;
    if (patch.stripeCustomerId) target.stripeCustomerId = patch.stripeCustomerId;
    if (patch.stripeSubscriptionId) target.stripeSubscriptionId = patch.stripeSubscriptionId;
    if (patch.subscriptionStatus) target.subscriptionStatus = patch.subscriptionStatus;
    if (patch.trialUsed === true) target.trialUsed = true;
    if (patch.trialEnd !== undefined) target.trialEnd = patch.trialEnd;
    usersById.set(target.id, target);
    usersByEmail.set(target.email, target);
    saveUserStore();
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CURRENCY_AMOUNTS: Record<string, { currency: string; unitAmount: number }> = {
  USD: { currency: 'usd', unitAmount: 499 },
  EUR: { currency: 'eur', unitAmount: 459 },
  GBP: { currency: 'gbp', unitAmount: 399 },
  MAD: { currency: 'mad', unitAmount: 5000 },
  SAR: { currency: 'sar', unitAmount: 1900 },
};

function getSafeBaseUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL' && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Stripe webhook requires raw body verification
  app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    if (!stripe || !stripeWebhookSecret) {
      return res.status(400).json({ error: 'Stripe webhook not configured' });
    }

    const sig = req.headers['stripe-signature'];
    if (typeof sig !== 'string') {
      return res.status(400).json({ error: 'Missing Stripe signature header.' });
    }

    try {
      const event = stripe.webhooks.constructEvent(req.body, sig, stripeWebhookSecret);
      const sbConf = getPublicSupabaseConfig();
      await processStripeWebhookEvent({
        event,
        stripe,
        sbEnv: { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
        localUsers: localUserSyncAdapter,
        baseUrl: getSafeBaseUrl(req),
      });
      return res.status(200).json({ received: true, type: event.type });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Webhook verification failed';
      return res.status(400).json({ error: message });
    }
  });

  app.use(express.json({ limit: '256kb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, private');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const sbConfig = getPublicSupabaseConfig();
    res.json({
      ok: true,
      stripeConfigured: Boolean(stripe),
      supabaseConfigured: sbConfig.configured,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/config', async (_req, res) => {
    const sbConfig = getPublicSupabaseConfig();
    const { settings } = await loadSiteSettings({
      url: sbConfig.supabaseUrl,
      serviceKey: sbConfig.serviceKey,
    });
    const publicSettings = toPublicSiteSettings(settings);
    res.json({
      supabaseUrl: sbConfig.supabaseUrl,
      supabaseAnonKey: sbConfig.supabaseAnonKey,
      supabaseAdminConfigured: sbConfig.adminConfigured,
      ...publicSettings,
    });
  });

  // Server-backed Registration & Sign-In endpoints with persistent HttpOnly session cookie
  app.post('/api/auth/register', async (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rawName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';

    if (!EMAIL_RE.test(rawEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const displayName = rawName.slice(0, 48) || rawEmail.split('@')[0];
    const sbConfig = getPublicSupabaseConfig();

    if (sbConfig.adminConfigured) {
      try {
        const createRes = await fetch(`${sbConfig.supabaseUrl}/auth/v1/admin/users`, {
          method: 'POST',
          headers: {
            apikey: sbConfig.serviceKey,
            Authorization: `Bearer ${sbConfig.serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: rawEmail,
            password,
            email_confirm: true,
            user_metadata: { display_name: displayName },
          }),
        });
        const createData = (await createRes.json().catch(() => ({}))) as {
          id?: string;
          msg?: string;
          message?: string;
          error_code?: string;
        };
        if (!createRes.ok || !createData?.id) {
          const errMsg = createData?.msg || createData?.message || 'Registration failed.';
          const isConflict =
            createRes.status === 422 ||
            createData?.error_code === 'email_exists' ||
            /already/i.test(errMsg);
          return res.status(isConflict ? 409 : 400).json({
            error: isConflict ? 'An account with this email already exists. Please sign in.' : errMsg,
          });
        }

        const tokenRes = await fetch(`${sbConfig.supabaseUrl}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: {
            apikey: sbConfig.supabaseAnonKey || sbConfig.serviceKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: rawEmail, password }),
        });
        const tokenData = (await tokenRes.json().catch(() => ({}))) as {
          access_token?: string;
          refresh_token?: string;
        };

        const isPro = hasVerifiedProReceipt(req);
        await fetch(`${sbConfig.supabaseUrl}/rest/v1/profiles`, {
          method: 'POST',
          headers: {
            apikey: sbConfig.serviceKey,
            Authorization: `Bearer ${sbConfig.serviceKey}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates',
          },
          body: JSON.stringify({
            id: createData.id,
            email: rawEmail,
            display_name: displayName,
            is_pro: isPro,
            subscription_status: isPro ? 'active' : 'free',
            updated_at: new Date().toISOString(),
          }),
        }).catch(() => undefined);

        const record: ServerUserRecord = {
          id: createData.id,
          email: rawEmail,
          displayName,
          passwordSalt: '',
          passwordHash: '',
          isPro,
          createdAt: new Date().toISOString(),
        };
        const token = signSessionToken(record);
        res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 24 * 14));
        return res.status(201).json({
          token,
          user: publicUserView(record),
          supabaseSession:
            tokenData?.access_token && tokenData?.refresh_token
              ? { access_token: tokenData.access_token, refresh_token: tokenData.refresh_token }
              : undefined,
        });
      } catch {
        return res.status(502).json({ error: 'Unable to reach Supabase authentication service.' });
      }
    }

    if (usersByEmail.has(rawEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const { salt, hash } = hashPassword(password);
    const id = crypto.randomUUID();

    const record: ServerUserRecord = {
      id,
      email: rawEmail,
      displayName,
      passwordSalt: salt,
      passwordHash: hash,
      isPro: hasVerifiedProReceipt(req),
      createdAt: new Date().toISOString(),
    };

    usersByEmail.set(rawEmail, record);
    usersById.set(id, record);
    saveUserStore();

    const token = signSessionToken(record);
    res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 24 * 14));
    return res.status(201).json({ token, user: publicUserView(record) });
  });

  app.post('/api/auth/login', (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_RE.test(rawEmail) || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const record = usersByEmail.get(rawEmail);
    if (!record || !record.passwordHash || !verifyPassword(password, record.passwordSalt, record.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signSessionToken(record);
    res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 24 * 14));
    return res.json({ token, user: publicUserView(record) });
  });

  app.post('/api/auth/logout', (req, res) => {
    if (!isSameOriginOrAjax(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.setHeader('Set-Cookie', [
      buildCookieString(SESSION_COOKIE_NAME, '', 0),
      buildCookieString(PRO_RECEIPT_COOKIE_NAME, '', 0),
    ]);
    return res.json({ ok: true });
  });

  app.get('/api/auth/me', async (req, res) => {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const cookieUser = getAuthenticatedUser(req);
    const sbActor = !cookieUser && bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;
    const paidPro = hasVerifiedProReceipt(req);

    if (!cookieUser && !sbActor) {
      if (paidPro) {
        return res.json({ user: null, paidPro: true });
      }
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const sbConf = getPublicSupabaseConfig();
    const profile = await fetchSupabaseProfile(
      { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
      { userId: cookieUser?.id || sbActor?.id, email: cookieUser?.email || sbActor?.email }
    );

    const user: ServerUserRecord = cookieUser || {
      id: sbActor!.id,
      email: sbActor!.email,
      displayName: profile?.display_name || sbActor!.email.split('@')[0],
      passwordSalt: '',
      passwordHash: '',
      isPro: false,
      createdAt: new Date().toISOString(),
    };

    if (profile) {
      user.isPro = Boolean(profile.is_pro || profile.subscription_status === 'trialing' || profile.subscription_status === 'active');
      user.subscriptionStatus = profile.subscription_status || (user.isPro ? 'active' : 'free');
      user.trialUsed = Boolean(profile.trial_used || profile.stripe_subscription_id);
      user.trialEnd = profile.trial_end ?? null;
      if (profile.stripe_customer_id) user.stripeCustomerId = profile.stripe_customer_id;
      if (profile.stripe_subscription_id) user.stripeSubscriptionId = profile.stripe_subscription_id;
    }

    if (paidPro && !user.isPro) {
      user.isPro = true;
      if (cookieUser) saveUserStore();
    }
    return res.json({ user: publicUserView(user), paidPro: user.isPro });
  });

  app.post('/api/account/delete', async (req, res) => {
    if (!isSameOriginOrAjax(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    const sbUser = bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;
    const localUser = getAuthenticatedUser(req);
    const actor = sbUser || (localUser ? { id: localUser.id, email: localUser.email } : null);

    if (!actor) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const sbConfig = getPublicSupabaseConfig();
    if (sbUser) {
      if (!sbConfig.adminConfigured) {
        return res.status(503).json({
          error: 'Account deletion requires SUPABASE_SERVICE_ROLE_KEY configured on the server.',
        });
      }
      try {
        const delRes = await fetch(
          `${sbConfig.supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(actor.id)}`,
          {
            method: 'DELETE',
            headers: {
              apikey: sbConfig.serviceKey,
              Authorization: `Bearer ${sbConfig.serviceKey}`,
            },
          }
        );
        if (!delRes.ok && delRes.status !== 404) {
          return res.status(502).json({ error: 'Unable to delete account in Supabase right now.' });
        }
      } catch {
        return res.status(502).json({ error: 'Unable to reach authentication service.' });
      }
    }

    usersById.delete(actor.id);
    usersByEmail.delete(actor.email.trim().toLowerCase());
    saveUserStore();

    res.setHeader('Set-Cookie', [
      buildCookieString(SESSION_COOKIE_NAME, '', 0),
      buildCookieString(PRO_RECEIPT_COOKIE_NAME, '', 0),
    ]);
    return res.json({ ok: true });
  });

  // Stripe Checkout Session Creation (5-day card-required trial + one trial per user)
  app.post('/api/stripe/create-checkout-session', async (req, res) => {
    if (!isSameOriginOrAjax(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    if (!stripe) {
      return res.status(503).json({
        error: 'Stripe Checkout is not configured yet on this server. Add STRIPE_SECRET_KEY in your environment settings.',
      });
    }

    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const authUser = getAuthenticatedUser(req);
    const sbUser = !authUser && bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;

    const rawCurrency = typeof req.body?.currency === 'string' ? req.body.currency.toUpperCase() : 'USD';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().slice(0, 120) : '';
    const validEmail = authUser?.email || sbUser?.email || (EMAIL_RE.test(rawEmail) ? rawEmail : undefined);
    const userId =
      authUser?.id ||
      sbUser?.id ||
      (typeof req.body?.userId === 'string' ? req.body.userId.trim().slice(0, 64) : 'guest');
    const pricing = STRIPE_CURRENCY_AMOUNTS[rawCurrency] ?? CURRENCY_AMOUNTS.USD;

    const sbConf = getPublicSupabaseConfig();
    const configuredTrialDays = Number(process.env.STRIPE_TRIAL_DAYS || 0);
    const trialCheck = await hasUserUsedTrial({
      stripe,
      sbEnv: { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
      userId,
      email: validEmail,
      localTrialUsed: authUser?.trialUsed,
      localSubscriptionId: authUser?.stripeSubscriptionId,
    });
    const trialPeriodDays =
      !trialCheck.used && Number.isFinite(configuredTrialDays) && configuredTrialDays > 0
        ? Math.floor(configuredTrialDays)
        : 0;

    try {
      const baseUrl = getSafeBaseUrl(req);
      const rawPriceId = (
        process.env[`STRIPE_PRICE_${rawCurrency}_MONTHLY`] ||
        process.env.STRIPE_PRO_PRICE_ID ||
        process.env.STRIPE_PRICE_PRO_MONTHLY ||
        ''
      ).trim();
      const priceId = rawPriceId.startsWith('price_') ? rawPriceId : '';

      const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = priceId
        ? { price: priceId, quantity: 1 }
        : {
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
          };

      const rawLocale = typeof req.body?.locale === 'string' ? req.body.locale.toLowerCase() : 'auto';
      const stripeLocale: Stripe.Checkout.SessionCreateParams.Locale =
        rawLocale === 'fr' || rawLocale === 'es' || rawLocale === 'de' || rawLocale === 'it' || rawLocale === 'en'
          ? rawLocale
          : 'auto';

      const attr = req.body?.attribution && typeof req.body.attribution === 'object' ? req.body.attribution : {};
      const utmSource = typeof attr.utmSource === 'string' ? attr.utmSource.slice(0, 80) : '';
      const utmCampaign = typeof attr.utmCampaign === 'string' ? attr.utmCampaign.slice(0, 80) : '';
      const fbclid = typeof attr.fbclid === 'string' ? attr.fbclid.slice(0, 120) : '';
      const marketingConsent = req.body?.marketingConsent === true ? 'true' : 'false';

      let reusableCustomerId: string | undefined;
      if (trialCheck.existingCustomerId) {
        try {
          const cust = await stripe.customers.retrieve(trialCheck.existingCustomerId);
          if (!('deleted' in cust && cust.deleted)) {
            reusableCustomerId = cust.id;
          }
        } catch {
          reusableCustomerId = undefined;
        }
      }

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        locale: stripeLocale,
        allow_promotion_codes: true,
        billing_address_collection: 'auto',
        payment_method_collection: 'always',
        ...(reusableCustomerId ? { customer: reusableCustomerId } : { customer_email: validEmail }),
        line_items: [lineItem],
        ...(trialPeriodDays > 0
          ? {
              subscription_data: {
                trial_period_days: trialPeriodDays,
                trial_settings: {
                  end_behavior: {
                    missing_payment_method: 'cancel',
                  },
                },
                metadata: {
                  userId,
                  marketingConsent,
                  ...(fbclid ? { fbclid } : {}),
                },
              },
            }
          : {
              subscription_data: {
                metadata: {
                  userId,
                  marketingConsent,
                  ...(fbclid ? { fbclid } : {}),
                },
              },
            }),
        metadata: {
          userId,
          plan: 'pro_monthly',
          currency: rawCurrency,
          marketingConsent,
          trialApplied: trialPeriodDays > 0 ? 'true' : 'false',
          ...(utmSource ? { utmSource } : {}),
          ...(utmCampaign ? { utmCampaign } : {}),
          ...(fbclid ? { fbclid } : {}),
        },
        success_url: `${baseUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/?checkout=canceled`,
      });

      return res.json({
        mode: 'stripe',
        url: session.url,
        sessionId: session.id,
        trialApplied: trialPeriodDays > 0,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to initialize Stripe Checkout';
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/stripe/portal', async (req, res) => {
    if (!isSameOriginOrAjax(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe is not configured on this server.' });
    }

    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const serverUser = getAuthenticatedUser(req);
    const sbUser = bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;
    const actor = serverUser || sbUser;

    if (!actor) {
      return res.status(401).json({ error: 'Please sign in to manage your subscription.' });
    }

    const sbConf = getPublicSupabaseConfig();
    const customerId = await resolveStripeCustomerForUser({
      stripe,
      sbEnv: { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
      userId: actor.id,
      email: actor.email,
      localCustomerId: serverUser?.stripeCustomerId,
    });

    if (!customerId) {
      return res.status(404).json({ error: 'No billing profile found for your account yet.' });
    }

    try {
      const portalSession = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${getSafeBaseUrl(req)}/`,
      });
      return res.json({ url: portalSession.url });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to open billing portal';
      return res.status(500).json({ error: message });
    }
  });

  app.get('/api/stripe/verify-session', async (req, res) => {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';
    if (!sessionId || !stripe) {
      return res.json({ active: false });
    }

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['subscription', 'invoice'],
      });
      const subObj =
        typeof session.subscription === 'object' && session.subscription
          ? (session.subscription as Stripe.Subscription)
          : null;
      const invObj =
        typeof session.invoice === 'object' && session.invoice
          ? (session.invoice as Stripe.Invoice)
          : null;

      const subStatus = subObj?.status || (session.payment_status === 'no_payment_required' ? 'trialing' : 'active');
      const isTrial =
        subStatus === 'trialing' ||
        (session.mode === 'subscription' && session.payment_status === 'no_payment_required');
      const subActive = subObj ? subObj.status === 'active' || subObj.status === 'trialing' : false;
      const active =
        session.payment_status === 'paid' ||
        (session.status === 'complete' &&
          (subActive || (session.mode === 'subscription' && session.payment_status === 'no_payment_required')));

      const trialEndIso = getSubscriptionTrialEndIso(subObj);
      const invoiceId = invObj?.id || (typeof session.invoice === 'string' ? session.invoice : undefined);
      const amountPaid = invObj?.amount_paid ?? session.amount_total ?? 0;

      if (active) {
        const authUser = getAuthenticatedUser(req);
        const metaUserId = session.metadata?.userId;
        const sessionEmail = (session.customer_details?.email || session.customer_email || authUser?.email || '')
          .trim()
          .toLowerCase();
        const target =
          authUser ||
          (metaUserId && metaUserId !== 'guest' ? usersById.get(metaUserId) : undefined) ||
          (sessionEmail ? usersByEmail.get(sessionEmail) : undefined);

        const resolvedUserId = authUser?.id || (metaUserId && metaUserId !== 'guest' ? metaUserId : undefined);
        const cookiesToSet: string[] = [];
        if (!target && !resolvedUserId) {
          cookiesToSet.push(
            buildCookieString(
              PRO_RECEIPT_COOKIE_NAME,
              signPayload({ paid: true, sid: session.id, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 }),
              60 * 60 * 24 * 30
            )
          );
        }

        if (target) {
          target.isPro = true;
          target.subscriptionStatus = subStatus;
          if (isTrial) target.trialUsed = true;
          if (trialEndIso) target.trialEnd = trialEndIso;
          if (typeof session.customer === 'string') {
            target.stripeCustomerId = session.customer;
          }
          if (subObj?.id) {
            target.stripeSubscriptionId = subObj.id;
          }
          usersById.set(target.id, target);
          usersByEmail.set(target.email, target);
          saveUserStore();
          cookiesToSet.push(buildCookieString(SESSION_COOKIE_NAME, signSessionToken(target), 60 * 60 * 24 * 14));
        }

        const sbConf = getPublicSupabaseConfig();
        await syncProfilePatchToSupabase(
          { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
          {
            userId: resolvedUserId,
            email: sessionEmail || undefined,
            customerId: typeof session.customer === 'string' ? session.customer : undefined,
            subscriptionId: subObj?.id,
          },
          {
            is_pro: true,
            stripe_customer_id: typeof session.customer === 'string' ? session.customer : undefined,
            stripe_subscription_id: subObj?.id,
            subscription_status: subStatus,
            ...(isTrial ? { trial_used: true, trial_end: trialEndIso } : {}),
            preferred_currency: (session.metadata?.currency || session.currency || 'USD').toUpperCase(),
          }
        );

        // Fire StartTrial (not Purchase) when subscription starts with a trial;
        // Paid invoices fire Purchase via invoice.paid / invoiceId dedup.
        if (session.metadata?.marketingConsent === 'true') {
          const currencyUpper = (session.metadata?.currency || session.currency || 'USD').toUpperCase();
          const cfg = STRIPE_CURRENCY_AMOUNTS[currencyUpper] ?? CURRENCY_AMOUNTS.USD;
          if (isTrial) {
            void sendMetaCapiEvent({
              sbEnv: { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
              eventName: 'StartTrial',
              eventId: session.id,
              email: sessionEmail || undefined,
              currency: currencyUpper,
              value: cfg.unitAmount / 100,
              clientIp: req.ip,
              userAgent: req.get('user-agent') || undefined,
              fbclid: session.metadata?.fbclid || undefined,
              eventSourceUrl: getSafeBaseUrl(req),
            });
          } else if (amountPaid > 0 && invoiceId) {
            void sendMetaCapiEvent({
              sbEnv: { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
              eventName: 'Purchase',
              eventId: invoiceId,
              email: sessionEmail || undefined,
              currency: currencyUpper,
              value: amountPaid / 100,
              clientIp: req.ip,
              userAgent: req.get('user-agent') || undefined,
              fbclid: session.metadata?.fbclid || undefined,
              eventSourceUrl: getSafeBaseUrl(req),
            });
          }
        }

        if (cookiesToSet.length > 0) {
          res.setHeader('Set-Cookie', cookiesToSet);
        }
      }

      return res.json({
        active,
        isTrial,
        subscriptionStatus: subStatus,
        trialEnd: trialEndIso,
        invoiceId,
        amountPaid,
        currency: (session.currency || 'usd').toUpperCase(),
        status: session.status,
        paymentStatus: session.payment_status,
        customerId: session.customer,
      });
    } catch {
      return res.status(400).json({ active: false, error: 'Invalid session ID' });
    }
  });

  app.post('/api/stripe/sync-entitlement', async (req, res) => {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    const serverUser = getAuthenticatedUser(req);
    const sbUser = !serverUser && bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;

    const userId = serverUser?.id || sbUser?.id;
    const email = (serverUser?.email || sbUser?.email || '').trim().toLowerCase();

    if (!userId && !email) {
      return res.status(401).json({ isPro: false, error: 'Not authenticated' });
    }

    const sbConf = getPublicSupabaseConfig();
    const profile = await fetchSupabaseProfile(
      { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
      { userId, email }
    );

    const receiptActive =
      hasVerifiedProReceipt(req) ||
      Boolean(serverUser?.isPro) ||
      Boolean(profile?.is_pro || profile?.subscription_status === 'trialing' || profile?.subscription_status === 'active');
    const stripeMatch = receiptActive
      ? { active: true, customerId: serverUser?.stripeCustomerId || profile?.stripe_customer_id || undefined }
      : await findActiveStripePro(stripe, email || undefined, userId);

    if (!stripeMatch.active) {
      return res.json({
        isPro: false,
        subscriptionStatus: profile?.subscription_status || 'free',
        trialUsed: Boolean(profile?.trial_used || profile?.stripe_subscription_id),
        trialEnd: profile?.trial_end ?? null,
      });
    }

    if (serverUser) {
      serverUser.isPro = true;
      if (stripeMatch.customerId) serverUser.stripeCustomerId = stripeMatch.customerId;
      usersById.set(serverUser.id, serverUser);
      usersByEmail.set(serverUser.email, serverUser);
      saveUserStore();
    }

    if (!profile?.is_pro) {
      await syncProToSupabaseRest(userId, stripeMatch.customerId, email || undefined);
    }

    return res.json({
      isPro: true,
      customerId: stripeMatch.customerId,
      subscriptionStatus: profile?.subscription_status || 'active',
      trialUsed: Boolean(profile?.trial_used || profile?.stripe_subscription_id),
      trialEnd: profile?.trial_end ?? null,
    });
  });

  async function requireAdminActor(req: express.Request): Promise<{ id: string; email: string } | null> {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (bearerToken) {
      const sbUser = await verifySupabaseAccessToken(bearerToken);
      if (sbUser) return sbUser;
      const claims = verifySessionToken(bearerToken);
      if (claims) return { id: claims.sub, email: claims.email };
    }

    const serverUser = getAuthenticatedUser(req);
    if (serverUser) return { id: serverUser.id, email: serverUser.email };
    return null;
  }

  app.get('/api/admin/overview', async (req, res) => {
    const actor = await requireAdminActor(req);
    if (!actor) return res.status(401).json({ error: 'Authentication required.' });
    if (!isAdminEmail(actor.email)) {
      return res.status(403).json({ error: `Admin access restricted to ${getAdminEmail()}.` });
    }

    const sbConfig = getPublicSupabaseConfig();
    const overview = await buildAdminOverview({
      stripe,
      sbEnv: {
        url: sbConfig.supabaseUrl,
        serviceKey: sbConfig.serviceKey,
        configured: sbConfig.configured,
        adminConfigured: sbConfig.adminConfigured,
      },
      localUsers: Array.from(usersById.values()),
    });
    return res.json(overview);
  });

  app.get('/api/admin/users', async (req, res) => {
    const actor = await requireAdminActor(req);
    if (!actor) return res.status(401).json({ error: 'Authentication required.' });
    if (!isAdminEmail(actor.email)) {
      return res.status(403).json({ error: `Admin access restricted to ${getAdminEmail()}.` });
    }

    const sbConfig = getPublicSupabaseConfig();
    const users = await listAdminUsers({
      sbEnv: { url: sbConfig.supabaseUrl, serviceKey: sbConfig.serviceKey },
      localUsers: Array.from(usersById.values()),
    });
    return res.json({ users });
  });

  app.post('/api/admin/users/pro', async (req, res) => {
    if (!isSameOriginOrAjax(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const actor = await requireAdminActor(req);
    if (!actor) return res.status(401).json({ error: 'Authentication required.' });
    if (!isAdminEmail(actor.email)) {
      return res.status(403).json({ error: `Admin access restricted to ${getAdminEmail()}.` });
    }

    const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : undefined;
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : undefined;
    const isPro = Boolean(req.body?.isPro);
    if (!userId && !email) {
      return res.status(400).json({ error: 'Missing target user ID or email.' });
    }

    const sbConfig = getPublicSupabaseConfig();
    const ok = await adminUpdateUserPro({
      sbEnv: { url: sbConfig.supabaseUrl, serviceKey: sbConfig.serviceKey },
      userId,
      email,
      isPro,
      onUpdateLocal: (uid, em, nextPro) => {
        const target = (uid ? usersById.get(uid) : undefined) || (em ? usersByEmail.get(em) : undefined);
        if (target) {
          target.isPro = nextPro;
          usersById.set(target.id, target);
          usersByEmail.set(target.email, target);
          saveUserStore();
        }
      },
    });
    return res.json({ ok, isPro });
  });

  app.put('/api/admin/settings', async (req, res) => {
    if (!isSameOriginOrAjax(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const actor = await requireAdminActor(req);
    if (!actor) return res.status(401).json({ error: 'Authentication required.' });
    if (!isAdminEmail(actor.email)) {
      return res.status(403).json({ error: `Admin access restricted to ${getAdminEmail()}.` });
    }

    const sbConfig = getPublicSupabaseConfig();
    const sbEnv = { url: sbConfig.supabaseUrl, serviceKey: sbConfig.serviceKey };
    const { settings: current } = await loadSiteSettings(sbEnv);
    const validated = validateSiteSettingsPatch(current, (req.body || {}) as Record<string, unknown>);
    if (validated.ok === false) {
      return res.status(400).json({ error: validated.error });
    }

    const { supabaseSaved } = await saveSiteSettings(validated.next, sbEnv);
    return res.json({
      ok: true,
      supabaseSaved,
      settings: {
        ...toPublicSiteSettings(validated.next),
        hasMetaCapiToken: Boolean(validated.next.metaCapiToken),
        updatedAt: validated.next.updatedAt,
      },
    });
  });

  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build artifacts not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Ime Beauty server listening on http://localhost:${PORT}`);
  });
}

startServer();
