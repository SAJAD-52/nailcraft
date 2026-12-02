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
  toPublicSiteSettings,
  validateSiteSettingsPatch,
} from './api/_adminSupport.ts';
import {
  fetchSupabaseProfile,
  getStripeHealthSnapshot,
  getStripeSecretKey,
  getTrialDays,
  hasUserUsedTrial,
  LocalUserSyncAdapter,
  processStripeWebhookEvent,
  resolveStripeCustomerForUser,
  resolveValidatedCheckoutLineItem,
} from './api/_stripeSupport.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

const stripeSecret = getStripeSecretKey();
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

function computeIsProFromProfile(profile: {
  is_pro?: boolean | null;
  subscription_status?: string | null;
  past_due_since?: string | null;
}): boolean {
  const status = (profile.subscription_status || '').toLowerCase();
  if (status === 'canceled' || status === 'unpaid' || status === 'incomplete_expired') {
    return false;
  }
  if (status === 'past_due') {
    if (!profile.is_pro) return false;
    if (profile.past_due_since) {
      const elapsed = Date.now() - new Date(profile.past_due_since).getTime();
      if (Number.isFinite(elapsed) && elapsed > 3 * 24 * 60 * 60 * 1000) {
        return false;
      }
    }
    return true;
  }
  return Boolean(profile.is_pro || status === 'trialing' || status === 'active');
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
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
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
    isPro: false,
    createdAt: new Date().toISOString(),
  };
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
    currentPeriodEnd: u.currentPeriodEnd ?? null,
    cancelAtPeriodEnd: Boolean(u.cancelAtPeriodEnd),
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
    if (patch.currentPeriodEnd !== undefined) target.currentPeriodEnd = patch.currentPeriodEnd;
    if (typeof patch.cancelAtPeriodEnd === 'boolean') target.cancelAtPeriodEnd = patch.cancelAtPeriodEnd;
    usersById.set(target.id, target);
    usersByEmail.set(target.email, target);
    saveUserStore();
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

    const sbConf = getPublicSupabaseConfig();
    if ((isProd || process.env.VERCEL === '1') && (!sbConf.supabaseUrl || !sbConf.serviceKey)) {
      console.error('[stripe/webhook] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in production.');
      return res.status(500).json({ error: 'Server database configuration missing.' });
    }

    const sig = req.headers['stripe-signature'];
    if (typeof sig !== 'string') {
      return res.status(400).json({ error: 'Missing Stripe signature header.' });
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, stripeWebhookSecret);
    } catch (err) {
      console.error('[stripe/webhook/signature]', err instanceof Error ? err.message : err);
      return res.status(400).json({ error: 'Invalid webhook signature.' });
    }

    try {
      await processStripeWebhookEvent({
        event,
        stripe,
        sbEnv: { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
        localUsers: localUserSyncAdapter,
        baseUrl: getSafeBaseUrl(req),
      });
      return res.status(200).json({ received: true, type: event.type });
    } catch (err) {
      console.error('[stripe/webhook/process]', event.type, err instanceof Error ? err.message : err);
      return res.status(500).json({ error: 'Webhook processing failed.' });
    }
  });

  app.use(express.json({ limit: '256kb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, private');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const sbConfig = getPublicSupabaseConfig();
    const stripeHealth = getStripeHealthSnapshot();
    res.json({
      ok: true,
      stripeConfigured: Boolean(stripe),
      stripeMode: stripeHealth.stripeMode,
      stripeTrialDays: stripeHealth.stripeTrialDays,
      envConfigured: stripeHealth.envConfigured,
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
            is_pro: false,
            subscription_status: 'free',
            updated_at: new Date().toISOString(),
          }),
        }).catch(() => undefined);

        const record: ServerUserRecord = {
          id: createData.id,
          email: rawEmail,
          displayName,
          passwordSalt: '',
          passwordHash: '',
          isPro: false,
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
      isPro: false,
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
    res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, '', 0));
    return res.json({ ok: true });
  });

  app.get('/api/auth/me', async (req, res) => {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const cookieUser = getAuthenticatedUser(req);
    const sbActor = !cookieUser && bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;

    if (!cookieUser && !sbActor) {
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
      user.isPro = computeIsProFromProfile(profile);
      user.subscriptionStatus = profile.subscription_status || (user.isPro ? 'active' : 'free');
      user.trialUsed = Boolean(profile.trial_used || profile.stripe_subscription_id);
      user.trialEnd = profile.trial_end ?? null;
      user.currentPeriodEnd = profile.current_period_end ?? null;
      user.cancelAtPeriodEnd = Boolean(profile.cancel_at_period_end);
      if (profile.stripe_customer_id) user.stripeCustomerId = profile.stripe_customer_id;
      if (profile.stripe_subscription_id) user.stripeSubscriptionId = profile.stripe_subscription_id;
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

    res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, '', 0));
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
    const actor = authUser || sbUser;
    if (!actor) {
      return res.status(401).json({ error: 'Please sign in before starting your Pro subscription.' });
    }

    const sbConf = getPublicSupabaseConfig();
    if ((isProd || process.env.VERCEL === '1') && !sbConf.adminConfigured) {
      console.error('[stripe/create-checkout-session] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in production.');
      return res.status(503).json({ error: 'Subscription service temporarily unavailable.' });
    }

    const rawCurrency =
      typeof req.body?.currency === 'string' && req.body.currency.trim()
        ? req.body.currency.trim().toUpperCase()
        : 'USD';
    const validEmail = actor.email;
    const userId = actor.id;

    const lineItemResult = await resolveValidatedCheckoutLineItem({
      stripe,
      rawCurrency,
      stripeSecretKey: stripeSecret,
    });
    if (!lineItemResult.ok) {
      return res.status(lineItemResult.status).json({ error: lineItemResult.error });
    }
    const { upperCurrency, lineItem } = lineItemResult;

    const configuredTrialDays = getTrialDays();
    const trialCheck = await hasUserUsedTrial({
      stripe,
      sbEnv: { url: sbConf.supabaseUrl, serviceKey: sbConf.serviceKey },
      userId,
      email: validEmail,
      localTrialUsed: authUser?.trialUsed,
      localSubscriptionId: authUser?.stripeSubscriptionId,
    });
    const trialPeriodDays = !trialCheck.used && configuredTrialDays > 0 ? configuredTrialDays : 0;

    try {
      const baseUrl = getSafeBaseUrl(req);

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
          currency: upperCurrency,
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
      console.error('[stripe/create-checkout-session]', err instanceof Error ? err.message : err);
      return res.status(500).json({ error: 'Unable to initialize checkout. Please try again.' });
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
    if ((isProd || process.env.VERCEL === '1') && !sbConf.adminConfigured) {
      console.error('[stripe/portal] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in production.');
      return res.status(503).json({ error: 'Billing portal unavailable, contact support' });
    }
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
      console.error('[stripe/portal]', err instanceof Error ? err.message : err);
      return res.status(503).json({ error: 'Billing portal unavailable, contact support' });
    }
  });

  app.get('/api/stripe/verify-session', async (req, res) => {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';
    if (!sessionId || !stripe) {
      return res.json({
        status: null,
        paymentStatus: null,
        subscriptionStatus: null,
      });
    }

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['subscription'],
      });
      const subObj =
        typeof session.subscription === 'object' && session.subscription
          ? (session.subscription as Stripe.Subscription)
          : null;
      const subscriptionStatus = subObj?.status ?? null;

      return res.json({
        status: session.status ?? null,
        paymentStatus: session.payment_status ?? null,
        subscriptionStatus,
      });
    } catch {
      return res.status(400).json({
        status: null,
        paymentStatus: null,
        subscriptionStatus: null,
      });
    }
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
