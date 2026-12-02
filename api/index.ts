import crypto from 'crypto';
import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import Stripe from 'stripe';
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
} from './_adminSupport.ts';
import {
  CURRENCY_AMOUNTS as STRIPE_CURRENCY_AMOUNTS,
  fetchSupabaseProfile,
  getSubscriptionTrialEndIso,
  hasUserUsedTrial,
  LocalUserSyncAdapter,
  processStripeWebhookEvent,
  resolveStripeCustomerForUser,
  syncProfilePatchToSupabase,
} from './_stripeSupport.ts';

interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (payload: unknown) => void;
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

function cleanEnv(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '').trim();
}

function resolveSessionSecret(): string {
  const explicit = cleanEnv(process.env.SESSION_SECRET);
  if (explicit) return explicit;
  const seed =
    cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    cleanEnv(process.env.STRIPE_SECRET_KEY) ||
    cleanEnv(process.env.STRIPE_SECRET) ||
    cleanEnv(process.env.STRIPE_API_KEY) ||
    cleanEnv(process.env.SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.VITE_SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.VERCEL_PROJECT_ID) ||
    'nailcraft-vercel-session-fallback';
  return crypto.createHmac('sha256', 'nailcraft-session-v1').update(seed).digest('hex');
}

const SESSION_SECRET = resolveSessionSecret();
const USER_STORE_PATH = '/tmp/nailcraft-studio-users.json';
const SESSION_COOKIE_NAME = 'nc_session';
const PRO_RECEIPT_COOKIE_NAME = 'nc_pro_receipt';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSupabaseEnv() {
  const url = cleanEnv(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL).replace(/\/+$/, '');
  const anonKey = cleanEnv(process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY);
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return {
    url,
    anonKey,
    serviceKey,
    configured: Boolean(url && anonKey),
    adminConfigured: Boolean(url && serviceKey),
  };
}

async function syncProToSupabaseRest(
  userId?: string,
  customerId?: string,
  email?: string
): Promise<void> {
  const { url, serviceKey } = getSupabaseEnv();
  if (!url || !serviceKey) return;
  const cleanEmail = email?.trim().toLowerCase();

  try {
    if (userId && userId !== 'guest') {
      await fetch(`${url}/rest/v1/profiles?on_conflict=id`, {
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
      await fetch(`${url}/rest/v1/profiles?email=eq.${encodeURIComponent(cleanEmail)}`, {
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
  const { url, anonKey, serviceKey } = getSupabaseEnv();
  const apiKey = anonKey || serviceKey;
  if (!url || !apiKey || !token) return null;
  try {
    const res = await fetch(`${url}/auth/v1/user`, {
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

const CURRENCY_AMOUNTS: Record<string, { currency: string; unitAmount: number }> = {
  USD: { currency: 'usd', unitAmount: 499 },
  EUR: { currency: 'eur', unitAmount: 459 },
  GBP: { currency: 'gbp', unitAmount: 399 },
  MAD: { currency: 'mad', unitAmount: 5000 },
  SAR: { currency: 'sar', unitAmount: 1900 },
};

const usersByEmail = new Map<string, ServerUserRecord>();
const usersById = new Map<string, ServerUserRecord>();

function loadStore() {
  try {
    if (!fs.existsSync(USER_STORE_PATH)) return;
    const raw = fs.readFileSync(USER_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as ServerUserRecord[];
    if (Array.isArray(parsed)) {
      for (const u of parsed) {
        if (u && typeof u.email === 'string' && typeof u.id === 'string') {
          usersByEmail.set(u.email, u);
          usersById.set(u.id, u);
        }
      }
    }
  } catch {
    // Ignore read error
  }
}

function saveStore() {
  try {
    fs.writeFileSync(USER_STORE_PATH, JSON.stringify(Array.from(usersById.values()), null, 2), 'utf8');
  } catch {
    // Ignore write error
  }
}

loadStore();

function getUserByEmail(email: string) {
  loadStore();
  return usersByEmail.get(email);
}

function getUserById(id: string) {
  loadStore();
  return usersById.get(id);
}

function putUser(record: ServerUserRecord) {
  usersByEmail.set(record.email, record);
  usersById.set(record.id, record);
  saveStore();
}

function getAllLocalUsers(): ServerUserRecord[] {
  loadStore();
  return Array.from(usersById.values());
}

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

function parseCookieHeader(headerVal: string | string[] | undefined): Record<string, string> {
  const raw = Array.isArray(headerVal) ? headerVal.join(';') : headerVal || '';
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

function signPaidProReceipt(sessionId: string): string {
  return signPayload({
    paid: true,
    sid: sessionId,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
  });
}

function hasVerifiedProReceipt(req: VercelLikeRequest): boolean {
  const cookies = parseCookieHeader(req.headers.cookie);
  const raw = cookies[PRO_RECEIPT_COOKIE_NAME];
  if (!raw) return false;
  const parsed = verifyPayload<{ paid?: boolean; exp?: number }>(raw);
  return Boolean(parsed?.paid && parsed.exp && Date.now() < parsed.exp);
}

function isSameOriginOrAjax(req: VercelLikeRequest): boolean {
  const xrwRaw = req.headers['x-requested-with'];
  const xrw = (Array.isArray(xrwRaw) ? xrwRaw[0] : xrwRaw) || '';
  if (xrw === 'XMLHttpRequest') return true;

  const originRaw = req.headers.origin;
  const origin = Array.isArray(originRaw) ? originRaw[0] : originRaw;
  const hostRaw = req.headers['x-forwarded-host'] || req.headers.host;
  const host = (Array.isArray(hostRaw) ? hostRaw[0] : hostRaw)?.split(',')[0]?.trim();
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function getAuthenticatedUser(req: VercelLikeRequest): ServerUserRecord | null {
  const authRaw = req.headers.authorization;
  const authHeader = Array.isArray(authRaw) ? authRaw[0] : authRaw;
  let token: string | null = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookieHeader(req.headers.cookie);
    token = cookies[SESSION_COOKIE_NAME] || null;
  }

  if (!token) return null;
  const claims = verifySessionToken(token);
  if (!claims) return null;

  const existing = getUserById(claims.sub) || getUserByEmail(claims.email);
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
      for (const u of getAllLocalUsers()) {
        if (u.stripeCustomerId === customerId) {
          byCust = u;
          break;
        }
      }
    }
    const target =
      (userId ? getUserById(userId) : undefined) ||
      (cleanEmail ? getUserByEmail(cleanEmail) : undefined) ||
      byCust;
    if (!target) return;
    if (typeof patch.isPro === 'boolean') target.isPro = patch.isPro;
    if (patch.stripeCustomerId) target.stripeCustomerId = patch.stripeCustomerId;
    if (patch.stripeSubscriptionId) target.stripeSubscriptionId = patch.stripeSubscriptionId;
    if (patch.subscriptionStatus) target.subscriptionStatus = patch.subscriptionStatus;
    if (patch.trialUsed === true) target.trialUsed = true;
    if (patch.trialEnd !== undefined) target.trialEnd = patch.trialEnd;
    putUser(target);
  },
};

function getStripeClient(): Stripe | null {
  const raw =
    process.env.STRIPE_SECRET_KEY ||
    process.env.STRIPE_SECRET ||
    process.env.STRIPE_API_KEY ||
    '';
  const key = raw.trim().replace(/^["']|["']$/g, '').trim();
  return key ? new Stripe(key) : null;
}

function getSafeBaseUrl(req: VercelLikeRequest): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL' && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const protoRaw = req.headers['x-forwarded-proto'];
  const proto = (Array.isArray(protoRaw) ? protoRaw[0] : protoRaw)?.split(',')[0]?.trim() || 'https';
  const hostRaw = req.headers['x-forwarded-host'] || req.headers.host;
  const host = (Array.isArray(hostRaw) ? hostRaw[0] : hostRaw)?.split(',')[0]?.trim() || 'localhost:3000';
  return `${proto}://${host}`;
}

function parseQuery(req: VercelLikeRequest): URLSearchParams {
  const rawUrl = req.url || '/';
  const queryPart = rawUrl.includes('?') ? rawUrl.split('?')[1] : '';
  return new URLSearchParams(queryPart);
}

function resolveRoute(req: VercelLikeRequest, qs: URLSearchParams): string {
  const qRoute = req.query?.__route ?? qs.get('__route') ?? '';
  const fromQuery = (Array.isArray(qRoute) ? qRoute[0] : qRoute).replace(/^\/+|\/+$/g, '');
  if (fromQuery) return fromQuery;

  const rawUrl = (req.url || '').split('?')[0];
  return rawUrl.replace(/^\/api\/?/, '').replace(/^\/+|\/+$/g, '');
}

async function readRawBody(req: VercelLikeRequest): Promise<Buffer | string | undefined> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) return req.body;
    return JSON.stringify(req.body);
  }
  if (typeof req.on !== 'function') return undefined;
  return await new Promise<Buffer>((resolve) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer | string) => {
      chunks.push(typeof c === 'string' ? Buffer.from(c) : c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', () => resolve(Buffer.alloc(0)));
  });
}

async function readJsonBody(req: VercelLikeRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  const raw = await readRawBody(req);
  if (!raw) return {};
  try {
    const str = typeof raw === 'string' ? raw : raw.toString('utf8');
    return str ? (JSON.parse(str) as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function sendJson(res: VercelLikeResponse, statusCode: number, payload: unknown) {
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const target = res.status(statusCode);
    if (target && typeof target.json === 'function') {
      target.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  const qs = parseQuery(req);
  const route = resolveRoute(req, qs);
  const method = (req.method || 'GET').toUpperCase();

  if (route === 'health') {
    const sbEnv = getSupabaseEnv();
    return sendJson(res, 200, {
      ok: true,
      stripeConfigured: Boolean(getStripeClient()),
      supabaseConfigured: sbEnv.configured,
      sessionSecretConfigured: Boolean(process.env.SESSION_SECRET?.trim()),
      timestamp: new Date().toISOString(),
    });
  }

  if (route === 'config') {
    const sbEnv = getSupabaseEnv();
    const { settings } = await loadSiteSettings({
      url: sbEnv.url,
      serviceKey: sbEnv.serviceKey,
    });
    const publicSettings = toPublicSiteSettings(settings);
    return sendJson(res, 200, {
      supabaseUrl: sbEnv.url,
      supabaseAnonKey: sbEnv.anonKey,
      supabaseAdminConfigured: sbEnv.adminConfigured,
      ...publicSettings,
    });
  }

  if (route === 'auth/register') {
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    const body = await readJsonBody(req);
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rawName = typeof body.displayName === 'string' ? body.displayName.trim() : '';

    if (!EMAIL_RE.test(rawEmail)) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    }
    if (password.length < 6 || password.length > 128) {
      return sendJson(res, 400, { error: 'Password must be at least 6 characters.' });
    }

    const displayName = rawName.slice(0, 48) || rawEmail.split('@')[0];
    const sbEnv = getSupabaseEnv();

    if (sbEnv.adminConfigured) {
      try {
        const createRes = await fetch(`${sbEnv.url}/auth/v1/admin/users`, {
          method: 'POST',
          headers: {
            apikey: sbEnv.serviceKey,
            Authorization: `Bearer ${sbEnv.serviceKey}`,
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
          return sendJson(res, isConflict ? 409 : 400, {
            error: isConflict ? 'An account with this email already exists. Please sign in.' : errMsg,
          });
        }

        const tokenRes = await fetch(`${sbEnv.url}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: {
            apikey: sbEnv.anonKey || sbEnv.serviceKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: rawEmail, password }),
        });
        const tokenData = (await tokenRes.json().catch(() => ({}))) as {
          access_token?: string;
          refresh_token?: string;
        };

        const isPro = hasVerifiedProReceipt(req);
        await fetch(`${sbEnv.url}/rest/v1/profiles`, {
          method: 'POST',
          headers: {
            apikey: sbEnv.serviceKey,
            Authorization: `Bearer ${sbEnv.serviceKey}`,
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
        return sendJson(res, 201, {
          token,
          user: publicUserView(record),
          supabaseSession:
            tokenData?.access_token && tokenData?.refresh_token
              ? { access_token: tokenData.access_token, refresh_token: tokenData.refresh_token }
              : undefined,
        });
      } catch {
        return sendJson(res, 502, { error: 'Unable to reach Supabase authentication service.' });
      }
    }

    if (sbEnv.configured) {
      try {
        const sbRes = await fetch(`${sbEnv.url}/auth/v1/signup`, {
          method: 'POST',
          headers: {
            apikey: sbEnv.anonKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: rawEmail,
            password,
            data: { display_name: displayName },
          }),
        });
        const sbData = (await sbRes.json().catch(() => ({}))) as {
          user?: { id?: string; email?: string };
          access_token?: string;
          msg?: string;
          error_description?: string;
          message?: string;
        };
        if (!sbRes.ok || !sbData?.user?.id) {
          const rawErr = sbData?.msg || sbData?.error_description || sbData?.message || 'Registration failed.';
          const error = /rate limit/i.test(rawErr)
            ? 'Supabase email limit reached because "Confirm email" is still ON in your Supabase project. Turn OFF "Confirm email" in Supabase Dashboard (Authentication → Providers → Email → Save) or add SUPABASE_SERVICE_ROLE_KEY.'
            : rawErr;
          return sendJson(res, sbRes.status >= 400 ? sbRes.status : 400, { error });
        }
        if (!sbData.access_token) {
          return sendJson(res, 400, {
            error:
              'Instant signup requires disabling "Confirm email" in Supabase Dashboard (Authentication → Providers → Email) or adding SUPABASE_SERVICE_ROLE_KEY.',
          });
        }
        const record: ServerUserRecord = {
          id: sbData.user.id,
          email: rawEmail,
          displayName,
          passwordSalt: '',
          passwordHash: '',
          isPro: hasVerifiedProReceipt(req),
          createdAt: new Date().toISOString(),
        };
        const token = signSessionToken(record);
        res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 24 * 14));
        return sendJson(res, 201, { token, user: publicUserView(record) });
      } catch {
        return sendJson(res, 502, { error: 'Unable to reach Supabase authentication service.' });
      }
    }

    if (getUserByEmail(rawEmail)) {
      return sendJson(res, 409, { error: 'An account with this email already exists. Please sign in.' });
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

    putUser(record);
    const token = signSessionToken(record);
    res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 24 * 14));
    return sendJson(res, 201, { token, user: publicUserView(record) });
  }

  if (route === 'auth/login') {
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    const body = await readJsonBody(req);
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!EMAIL_RE.test(rawEmail) || !password) {
      return sendJson(res, 400, { error: 'Please enter both email and password.' });
    }

    const sbEnv = getSupabaseEnv();
    if (sbEnv.configured) {
      try {
        const sbRes = await fetch(`${sbEnv.url}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: {
            apikey: sbEnv.anonKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: rawEmail, password }),
        });
        const sbData = (await sbRes.json().catch(() => ({}))) as {
          access_token?: string;
          user?: { id?: string; email?: string; user_metadata?: { display_name?: string } };
          error_description?: string;
          msg?: string;
        };
        if (!sbRes.ok || !sbData?.user?.id || !sbData.access_token) {
          return sendJson(res, 401, {
            error: sbData?.error_description || sbData?.msg || 'Invalid email or password.',
          });
        }

        let isPro = hasVerifiedProReceipt(req);
        let displayName = sbData.user.user_metadata?.display_name || rawEmail.split('@')[0];
        try {
          const profRes = await fetch(
            `${sbEnv.url}/rest/v1/profiles?id=eq.${encodeURIComponent(sbData.user.id)}&select=display_name,is_pro`,
            {
              headers: {
                apikey: sbEnv.anonKey,
                Authorization: `Bearer ${sbData.access_token}`,
              },
            }
          );
          if (profRes.ok) {
            const rows = (await profRes.json()) as Array<{ display_name?: string; is_pro?: boolean }>;
            if (rows?.[0]) {
              if (rows[0].display_name) displayName = rows[0].display_name;
              if (rows[0].is_pro) isPro = true;
            }
          }
        } catch {
          // Ignore profile fetch error
        }

        const record: ServerUserRecord = {
          id: sbData.user.id,
          email: rawEmail,
          displayName,
          passwordSalt: '',
          passwordHash: '',
          isPro,
          createdAt: new Date().toISOString(),
        };
        const token = signSessionToken(record);
        res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 24 * 14));
        return sendJson(res, 200, { token, user: publicUserView(record) });
      } catch {
        return sendJson(res, 502, { error: 'Unable to reach Supabase authentication service.' });
      }
    }

    const record = getUserByEmail(rawEmail);
    if (!record || !record.passwordHash || !verifyPassword(password, record.passwordSalt, record.passwordHash)) {
      return sendJson(res, 401, { error: 'Invalid email or password.' });
    }

    const token = signSessionToken(record);
    res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 24 * 14));
    return sendJson(res, 200, { token, user: publicUserView(record) });
  }

  if (route === 'auth/logout') {
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    if (!isSameOriginOrAjax(req)) {
      return sendJson(res, 403, { error: 'Forbidden' });
    }
    res.setHeader('Set-Cookie', [
      buildCookieString(SESSION_COOKIE_NAME, '', 0),
      buildCookieString(PRO_RECEIPT_COOKIE_NAME, '', 0),
    ]);
    return sendJson(res, 200, { ok: true });
  }

  if (route === 'auth/me') {
    if (method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
    const authRaw = req.headers.authorization;
    const authHeader = Array.isArray(authRaw) ? authRaw[0] : authRaw;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    const cookieUser = getAuthenticatedUser(req);
    const sbActor = !cookieUser && bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;
    const paidPro = hasVerifiedProReceipt(req);

    if (!cookieUser && !sbActor) {
      if (paidPro) {
        return sendJson(res, 200, { user: null, paidPro: true });
      }
      return sendJson(res, 401, { error: 'Not authenticated' });
    }

    const sbEnv = getSupabaseEnv();
    const profile = await fetchSupabaseProfile(
      { url: sbEnv.url, serviceKey: sbEnv.serviceKey },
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
      if (cookieUser) putUser(user);
    }
    return sendJson(res, 200, { user: publicUserView(user), paidPro: user.isPro });
  }

  if (route === 'account/delete') {
    if (method !== 'POST' && method !== 'DELETE') return sendJson(res, 405, { error: 'Method not allowed' });
    if (!isSameOriginOrAjax(req)) {
      return sendJson(res, 403, { error: 'Forbidden' });
    }

    const authRaw = req.headers.authorization;
    const authHeader = Array.isArray(authRaw) ? authRaw[0] : authRaw;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    const sbUser = bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;
    const localUser = getAuthenticatedUser(req);
    const actor = sbUser || (localUser ? { id: localUser.id, email: localUser.email } : null);

    if (!actor) {
      return sendJson(res, 401, { error: 'Authentication required.' });
    }

    const sbEnv = getSupabaseEnv();
    if (sbUser) {
      if (!sbEnv.adminConfigured) {
        return sendJson(res, 503, {
          error: 'Account deletion requires SUPABASE_SERVICE_ROLE_KEY configured on the server.',
        });
      }
      try {
        const delRes = await fetch(`${sbEnv.url}/auth/v1/admin/users/${encodeURIComponent(actor.id)}`, {
          method: 'DELETE',
          headers: {
            apikey: sbEnv.serviceKey,
            Authorization: `Bearer ${sbEnv.serviceKey}`,
          },
        });
        if (!delRes.ok && delRes.status !== 404) {
          return sendJson(res, 502, { error: 'Unable to delete account in Supabase right now.' });
        }
      } catch {
        return sendJson(res, 502, { error: 'Unable to reach authentication service.' });
      }
    }

    loadStore();
    usersById.delete(actor.id);
    usersByEmail.delete(actor.email.trim().toLowerCase());
    saveStore();

    res.setHeader('Set-Cookie', [
      buildCookieString(SESSION_COOKIE_NAME, '', 0),
      buildCookieString(PRO_RECEIPT_COOKIE_NAME, '', 0),
    ]);
    return sendJson(res, 200, { ok: true });
  }

  if (route === 'stripe/create-checkout-session') {
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    if (!isSameOriginOrAjax(req)) {
      return sendJson(res, 403, { error: 'Forbidden' });
    }

    const stripe = getStripeClient();
    if (!stripe) {
      return sendJson(res, 503, {
        error: 'Stripe Checkout is not configured yet on this server. Add STRIPE_SECRET_KEY in your environment settings.',
      });
    }

    const authRaw = req.headers.authorization;
    const authHeader = Array.isArray(authRaw) ? authRaw[0] : authRaw;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    const body = await readJsonBody(req);
    const authUser = getAuthenticatedUser(req);
    const sbUser = !authUser && bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;
    const rawCurrency = typeof body.currency === 'string' ? body.currency.toUpperCase() : 'USD';
    const rawEmail = typeof body.email === 'string' ? body.email.trim().slice(0, 120) : '';
    const validEmail = authUser?.email || sbUser?.email || (EMAIL_RE.test(rawEmail) ? rawEmail : undefined);
    const userId =
      authUser?.id ||
      sbUser?.id ||
      (typeof body.userId === 'string' ? body.userId.trim().slice(0, 64) : 'guest');
    const pricing = STRIPE_CURRENCY_AMOUNTS[rawCurrency] ?? CURRENCY_AMOUNTS.USD;

    const sbEnv = getSupabaseEnv();
    const configuredTrialDays = Number(process.env.STRIPE_TRIAL_DAYS || 0);
    const trialCheck = await hasUserUsedTrial({
      stripe,
      sbEnv: { url: sbEnv.url, serviceKey: sbEnv.serviceKey },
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

      const rawLocale = typeof body.locale === 'string' ? body.locale.toLowerCase() : 'auto';
      const stripeLocale: Stripe.Checkout.SessionCreateParams.Locale =
        rawLocale === 'fr' || rawLocale === 'es' || rawLocale === 'de' || rawLocale === 'it' || rawLocale === 'en'
          ? rawLocale
          : 'auto';

      const attr = body.attribution && typeof body.attribution === 'object'
        ? (body.attribution as Record<string, unknown>)
        : {};
      const utmSource = typeof attr.utmSource === 'string' ? attr.utmSource.slice(0, 80) : '';
      const utmCampaign = typeof attr.utmCampaign === 'string' ? attr.utmCampaign.slice(0, 80) : '';
      const fbclid = typeof attr.fbclid === 'string' ? attr.fbclid.slice(0, 120) : '';
      const marketingConsent = body.marketingConsent === true ? 'true' : 'false';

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

      return sendJson(res, 200, {
        mode: 'stripe',
        url: session.url,
        sessionId: session.id,
        trialApplied: trialPeriodDays > 0,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to initialize Stripe Checkout';
      return sendJson(res, 500, { error: message });
    }
  }

  if (route === 'stripe/portal') {
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    if (!isSameOriginOrAjax(req)) {
      return sendJson(res, 403, { error: 'Forbidden' });
    }
    const stripe = getStripeClient();
    if (!stripe) {
      return sendJson(res, 503, { error: 'Stripe is not configured on this server.' });
    }

    const authRaw = req.headers.authorization;
    const authHeader = Array.isArray(authRaw) ? authRaw[0] : authRaw;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const serverUser = getAuthenticatedUser(req);
    const sbUser = bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;
    const actor = serverUser || sbUser;

    if (!actor) {
      return sendJson(res, 401, { error: 'Please sign in to manage your subscription.' });
    }

    const sbEnv = getSupabaseEnv();
    const customerId = await resolveStripeCustomerForUser({
      stripe,
      sbEnv: { url: sbEnv.url, serviceKey: sbEnv.serviceKey },
      userId: actor.id,
      email: actor.email,
      localCustomerId: serverUser?.stripeCustomerId,
    });

    if (!customerId) {
      return sendJson(res, 404, { error: 'No billing profile found for your account yet.' });
    }

    try {
      const portalSession = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${getSafeBaseUrl(req)}/`,
      });
      return sendJson(res, 200, { url: portalSession.url });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to open billing portal';
      return sendJson(res, 500, { error: message });
    }
  }

  if (route === 'stripe/verify-session') {
    if (method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
    const stripe = getStripeClient();
    const rawSid = req.query?.session_id ?? qs.get('session_id') ?? '';
    const sessionId = (Array.isArray(rawSid) ? rawSid[0] : rawSid).trim();

    if (!sessionId || !stripe) {
      return sendJson(res, 200, { active: false });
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
          (metaUserId && metaUserId !== 'guest' ? getUserById(metaUserId) : undefined) ||
          (sessionEmail ? getUserByEmail(sessionEmail) : undefined);

        const resolvedUserId = authUser?.id || (metaUserId && metaUserId !== 'guest' ? metaUserId : undefined);
        const cookiesToSet: string[] = [];
        if (!target && !resolvedUserId) {
          cookiesToSet.push(
            buildCookieString(PRO_RECEIPT_COOKIE_NAME, signPaidProReceipt(session.id), 60 * 60 * 24 * 30)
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
          putUser(target);
          cookiesToSet.push(buildCookieString(SESSION_COOKIE_NAME, signSessionToken(target), 60 * 60 * 24 * 14));
        }

        const sbEnvConf = getSupabaseEnv();
        await syncProfilePatchToSupabase(
          { url: sbEnvConf.url, serviceKey: sbEnvConf.serviceKey },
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

        if (session.metadata?.marketingConsent === 'true') {
          const fwdFor = req.headers['x-forwarded-for'];
          const clientIp = (Array.isArray(fwdFor) ? fwdFor[0] : fwdFor)?.split(',')[0]?.trim();
          const uaRaw = req.headers['user-agent'];
          const userAgent = Array.isArray(uaRaw) ? uaRaw[0] : uaRaw;
          const currencyUpper = (session.metadata?.currency || session.currency || 'USD').toUpperCase();
          const cfg = STRIPE_CURRENCY_AMOUNTS[currencyUpper] ?? CURRENCY_AMOUNTS.USD;

          if (isTrial) {
            await sendMetaCapiEvent({
              sbEnv: { url: sbEnvConf.url, serviceKey: sbEnvConf.serviceKey },
              eventName: 'StartTrial',
              eventId: session.id,
              email: sessionEmail || undefined,
              currency: currencyUpper,
              value: cfg.unitAmount / 100,
              clientIp,
              userAgent,
              fbclid: session.metadata?.fbclid || undefined,
              eventSourceUrl: getSafeBaseUrl(req),
            });
          } else if (amountPaid > 0 && invoiceId) {
            await sendMetaCapiEvent({
              sbEnv: { url: sbEnvConf.url, serviceKey: sbEnvConf.serviceKey },
              eventName: 'Purchase',
              eventId: invoiceId,
              email: sessionEmail || undefined,
              currency: currencyUpper,
              value: amountPaid / 100,
              clientIp,
              userAgent,
              fbclid: session.metadata?.fbclid || undefined,
              eventSourceUrl: getSafeBaseUrl(req),
            });
          }
        }

        if (cookiesToSet.length > 0) {
          res.setHeader('Set-Cookie', cookiesToSet);
        }
      }

      return sendJson(res, 200, {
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
      return sendJson(res, 400, { active: false, error: 'Invalid session ID' });
    }
  }

  if (route === 'stripe/sync-entitlement') {
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    const stripe = getStripeClient();
    const authRaw = req.headers.authorization;
    const authHeader = Array.isArray(authRaw) ? authRaw[0] : authRaw;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    const serverUser = getAuthenticatedUser(req);
    const sbUser = !serverUser && bearerToken ? await verifySupabaseAccessToken(bearerToken) : null;

    const userId = serverUser?.id || sbUser?.id;
    const email = (serverUser?.email || sbUser?.email || '').trim().toLowerCase();

    if (!userId && !email) {
      return sendJson(res, 401, { isPro: false, error: 'Not authenticated' });
    }

    const sbEnv = getSupabaseEnv();
    const profile = await fetchSupabaseProfile(
      { url: sbEnv.url, serviceKey: sbEnv.serviceKey },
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
      return sendJson(res, 200, {
        isPro: false,
        subscriptionStatus: profile?.subscription_status || 'free',
        trialUsed: Boolean(profile?.trial_used || profile?.stripe_subscription_id),
        trialEnd: profile?.trial_end ?? null,
      });
    }

    if (serverUser) {
      serverUser.isPro = true;
      if (stripeMatch.customerId) serverUser.stripeCustomerId = stripeMatch.customerId;
      putUser(serverUser);
    }

    if (!profile?.is_pro) {
      await syncProToSupabaseRest(userId, stripeMatch.customerId, email || undefined);
    }

    return sendJson(res, 200, {
      isPro: true,
      customerId: stripeMatch.customerId,
      subscriptionStatus: profile?.subscription_status || 'active',
      trialUsed: Boolean(profile?.trial_used || profile?.stripe_subscription_id),
      trialEnd: profile?.trial_end ?? null,
    });
  }

  if (route === 'stripe/webhook') {
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    const stripe = getStripeClient();
    const webhookSecret = cleanEnv(process.env.STRIPE_WEBHOOK_SECRET);
    if (!stripe || !webhookSecret) {
      return sendJson(res, 400, { error: 'Stripe webhook not configured' });
    }
    const sigRaw = req.headers['stripe-signature'];
    const sig = Array.isArray(sigRaw) ? sigRaw[0] : sigRaw;
    if (!sig) return sendJson(res, 400, { error: 'Missing Stripe signature header.' });

    try {
      const rawPayload = (await readRawBody(req)) || '';
      const event = stripe.webhooks.constructEvent(rawPayload, sig, webhookSecret);
      const sbEnv = getSupabaseEnv();
      await processStripeWebhookEvent({
        event,
        stripe,
        sbEnv: { url: sbEnv.url, serviceKey: sbEnv.serviceKey },
        localUsers: localUserSyncAdapter,
        baseUrl: getSafeBaseUrl(req),
      });
      return sendJson(res, 200, { received: true, type: event.type });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Webhook verification failed';
      return sendJson(res, 400, { error: message });
    }
  }

  if (route.startsWith('admin/')) {
    const authRaw = req.headers.authorization;
    const authHeader = Array.isArray(authRaw) ? authRaw[0] : authRaw;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    let actor: { id: string; email: string } | null = null;
    if (bearerToken) {
      const sbUser = await verifySupabaseAccessToken(bearerToken);
      if (sbUser) {
        actor = sbUser;
      } else {
        const claims = verifySessionToken(bearerToken);
        if (claims) actor = { id: claims.sub, email: claims.email };
      }
    }
    if (!actor) {
      const serverUser = getAuthenticatedUser(req);
      if (serverUser) actor = { id: serverUser.id, email: serverUser.email };
    }

    if (!actor) return sendJson(res, 401, { error: 'Authentication required.' });
    if (!isAdminEmail(actor.email)) {
      return sendJson(res, 403, { error: `Admin access restricted to ${getAdminEmail()}.` });
    }

    const sbEnv = getSupabaseEnv();

    if (route === 'admin/overview') {
      if (method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      const overview = await buildAdminOverview({
        stripe: getStripeClient(),
        sbEnv: {
          url: sbEnv.url,
          serviceKey: sbEnv.serviceKey,
          configured: sbEnv.configured,
          adminConfigured: sbEnv.adminConfigured,
        },
        localUsers: getAllLocalUsers(),
      });
      return sendJson(res, 200, overview);
    }

    if (route === 'admin/users') {
      if (method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      const users = await listAdminUsers({
        sbEnv: { url: sbEnv.url, serviceKey: sbEnv.serviceKey },
        localUsers: getAllLocalUsers(),
      });
      return sendJson(res, 200, { users });
    }

    if (route === 'admin/users/pro') {
      if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      if (!isSameOriginOrAjax(req)) return sendJson(res, 403, { error: 'Forbidden' });
      const body = await readJsonBody(req);
      const userId = typeof body.userId === 'string' ? body.userId.trim() : undefined;
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : undefined;
      const isPro = Boolean(body.isPro);
      if (!userId && !email) {
        return sendJson(res, 400, { error: 'Missing target user ID or email.' });
      }
      const ok = await adminUpdateUserPro({
        sbEnv: { url: sbEnv.url, serviceKey: sbEnv.serviceKey },
        userId,
        email,
        isPro,
        onUpdateLocal: (uid, em, nextPro) => {
          const target = (uid ? getUserById(uid) : undefined) || (em ? getUserByEmail(em) : undefined);
          if (target) {
            target.isPro = nextPro;
            putUser(target);
          }
        },
      });
      return sendJson(res, 200, { ok, isPro });
    }

    if (route === 'admin/settings') {
      if (method !== 'PUT') return sendJson(res, 405, { error: 'Method not allowed' });
      if (!isSameOriginOrAjax(req)) return sendJson(res, 403, { error: 'Forbidden' });
      const body = await readJsonBody(req);
      const sbAdminEnv = { url: sbEnv.url, serviceKey: sbEnv.serviceKey };
      const { settings: current } = await loadSiteSettings(sbAdminEnv);
      const validated = validateSiteSettingsPatch(current, body);
      if (validated.ok === false) {
        return sendJson(res, 400, { error: validated.error });
      }
      const { supabaseSaved } = await saveSiteSettings(validated.next, sbAdminEnv);
      return sendJson(res, 200, {
        ok: true,
        supabaseSaved,
        settings: {
          ...toPublicSiteSettings(validated.next),
          hasMetaCapiToken: Boolean(validated.next.metaCapiToken),
          updatedAt: validated.next.updatedAt,
        },
      });
    }
  }

  return sendJson(res, 404, { error: 'Not found' });
}
