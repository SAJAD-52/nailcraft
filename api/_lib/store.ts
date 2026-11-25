import crypto from 'crypto';
import fs from 'fs';
import Stripe from 'stripe';

export interface ApiRequest {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string | string[]) => void;
}

export interface ServerUserRecord {
  id: string;
  email: string;
  displayName: string;
  passwordSalt: string;
  passwordHash: string;
  isPro: boolean;
  stripeCustomerId?: string;
  createdAt: string;
}

interface SessionClaims {
  sub: string;
  email: string;
  displayName: string;
  isPro: boolean;
  exp: number;
}

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const USER_STORE_PATH = '/tmp/nailcraft-studio-users.json';
export const SESSION_COOKIE_NAME = 'nc_session';
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export function saveStore() {
  try {
    fs.writeFileSync(USER_STORE_PATH, JSON.stringify(Array.from(usersById.values()), null, 2), 'utf8');
  } catch {
    // Ignore write error
  }
}

loadStore();

export function getUserByEmail(email: string) {
  loadStore();
  return usersByEmail.get(email);
}

export function getUserById(id: string) {
  loadStore();
  return usersById.get(id);
}

export function putUser(record: ServerUserRecord) {
  usersByEmail.set(record.email, record);
  usersById.set(record.id, record);
  saveStore();
}

export function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signSessionToken(user: Pick<ServerUserRecord, 'id' | 'email' | 'displayName' | 'isPro'>): string {
  const claims: SessionClaims = {
    sub: user.id,
    email: user.email,
    displayName: user.displayName,
    isPro: Boolean(user.isPro),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 14,
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): SessionClaims | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Partial<SessionClaims>;
    if (!parsed.sub || !parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    return {
      sub: parsed.sub,
      email: parsed.email,
      displayName: parsed.displayName || parsed.email.split('@')[0],
      isPro: Boolean(parsed.isPro),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function parseCookieHeader(headerVal: string | string[] | undefined): Record<string, string> {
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

export const PRO_RECEIPT_COOKIE_NAME = 'nc_pro_receipt';

export function buildCookieString(name: string, value: string, maxAgeSeconds: number): string {
  return `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function buildSessionCookie(token: string): string {
  return buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 24 * 14);
}

export function clearSessionCookie(): string {
  return buildCookieString(SESSION_COOKIE_NAME, '', 0);
}

export function signPaidProReceipt(sessionId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ paid: true, sid: sessionId, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function hasVerifiedProReceipt(req: ApiRequest): boolean {
  const cookies = parseCookieHeader(req.headers.cookie);
  const raw = cookies[PRO_RECEIPT_COOKIE_NAME];
  if (!raw) return false;
  const parts = raw.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      paid?: boolean;
      exp?: number;
    };
    return Boolean(parsed.paid && parsed.exp && Date.now() < parsed.exp);
  } catch {
    return false;
  }
}

export function isSameOriginOrAjax(req: ApiRequest): boolean {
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

export function getAuthenticatedUser(req: ApiRequest): ServerUserRecord | null {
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

  // Rehydrate signed session across serverless cold starts when SESSION_SECRET matches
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

export function publicUserView(u: ServerUserRecord) {
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    isPro: u.isPro,
    isDemo: false,
  };
}

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return key ? new Stripe(key) : null;
}

export const CURRENCY_AMOUNTS: Record<string, { currency: string; unitAmount: number }> = {
  USD: { currency: 'usd', unitAmount: 600 },
  EUR: { currency: 'eur', unitAmount: 550 },
  GBP: { currency: 'gbp', unitAmount: 499 },
  MAD: { currency: 'mad', unitAmount: 6000 },
  SAR: { currency: 'sar', unitAmount: 2200 },
};

export function getSafeBaseUrl(req: ApiRequest): string {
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
