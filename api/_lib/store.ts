import crypto from 'crypto';
import fs from 'fs';
import Stripe from 'stripe';

export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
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

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const USER_STORE_PATH = '/tmp/nailcraft-studio-users.json';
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

export function signSessionToken(userId: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 14;
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!parsed.sub || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed.sub;
  } catch {
    return null;
  }
}

export function getAuthenticatedUser(req: ApiRequest): ServerUserRecord | null {
  const raw = req.headers.authorization;
  const header = Array.isArray(raw) ? raw[0] : raw;
  if (!header || !header.startsWith('Bearer ')) return null;
  const userId = verifySessionToken(header.slice(7).trim());
  if (!userId) return null;
  return getUserById(userId) || null;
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
