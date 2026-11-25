import crypto from 'crypto';
import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import Stripe from 'stripe';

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
const SESSION_COOKIE_NAME = 'nc_session';
const PRO_RECEIPT_COOKIE_NAME = 'nc_pro_receipt';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    isDemo: false,
  };
}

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
    return sendJson(res, 200, {
      ok: true,
      stripeConfigured: Boolean(getStripeClient()),
      sessionSecretConfigured: Boolean(process.env.SESSION_SECRET?.trim()),
      timestamp: new Date().toISOString(),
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
    if (getUserByEmail(rawEmail)) {
      return sendJson(res, 409, { error: 'An account with this email already exists. Please sign in.' });
    }

    const { salt, hash } = hashPassword(password);
    const id = crypto.randomUUID();
    const displayName = rawName.slice(0, 48) || rawEmail.split('@')[0];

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
    res.setHeader('Set-Cookie', buildCookieString(SESSION_COOKIE_NAME, '', 0));
    return sendJson(res, 200, { ok: true });
  }

  if (route === 'auth/me') {
    if (method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
    const user = getAuthenticatedUser(req);
    const paidPro = hasVerifiedProReceipt(req);
    if (!user) {
      if (paidPro) {
        return sendJson(res, 200, { user: null, paidPro: true });
      }
      return sendJson(res, 401, { error: 'Not authenticated' });
    }
    if (paidPro && !user.isPro) {
      user.isPro = true;
      putUser(user);
    }
    return sendJson(res, 200, { user: publicUserView(user), paidPro: user.isPro });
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

    const body = await readJsonBody(req);
    const authUser = getAuthenticatedUser(req);
    const rawCurrency = typeof body.currency === 'string' ? body.currency.toUpperCase() : 'USD';
    const rawEmail = typeof body.email === 'string' ? body.email.trim().slice(0, 120) : '';
    const validEmail = authUser?.email || (EMAIL_RE.test(rawEmail) ? rawEmail : undefined);
    const userId = authUser?.id || (typeof body.userId === 'string' ? body.userId.trim().slice(0, 64) : 'guest');
    const pricing = CURRENCY_AMOUNTS[rawCurrency] ?? CURRENCY_AMOUNTS.USD;

    try {
      const baseUrl = getSafeBaseUrl(req);
      const rawPriceId = process.env.STRIPE_PRO_PRICE_ID?.trim() || '';
      const priceId = rawPriceId.startsWith('price_') ? rawPriceId : '';

      const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = priceId
        ? { price: priceId, quantity: 1 }
        : {
            price_data: {
              currency: pricing.currency,
              product_data: {
                name: 'NailCraft Studio Pro',
                description: 'Unlimited access to all 10 interactive nail studio tools & cloud wardrobe sync.',
              },
              unit_amount: pricing.unitAmount,
              recurring: { interval: 'month' },
            },
            quantity: 1,
          };

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer_email: validEmail,
        line_items: [lineItem],
        metadata: { userId, plan: 'pro_monthly', currency: rawCurrency },
        success_url: `${baseUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/?checkout=canceled`,
      });

      return sendJson(res, 200, { mode: 'stripe', url: session.url, sessionId: session.id });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to initialize Stripe Checkout';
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
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const active = session.payment_status === 'paid';

      if (active) {
        const authUser = getAuthenticatedUser(req);
        const metaUserId = session.metadata?.userId;
        const target =
          authUser ||
          (metaUserId && metaUserId !== 'guest' ? getUserById(metaUserId) : undefined);

        const cookiesToSet: string[] = [
          buildCookieString(PRO_RECEIPT_COOKIE_NAME, signPaidProReceipt(session.id), 60 * 60 * 24 * 30),
        ];

        if (target) {
          target.isPro = true;
          if (typeof session.customer === 'string') {
            target.stripeCustomerId = session.customer;
          }
          putUser(target);
          cookiesToSet.push(buildCookieString(SESSION_COOKIE_NAME, signSessionToken(target), 60 * 60 * 24 * 14));
        }

        res.setHeader('Set-Cookie', cookiesToSet);
      }

      return sendJson(res, 200, {
        active,
        status: session.status,
        paymentStatus: session.payment_status,
        customerId: session.customer,
      });
    } catch {
      return sendJson(res, 400, { active: false, error: 'Invalid session ID' });
    }
  }

  if (route === 'stripe/webhook') {
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    const stripe = getStripeClient();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    if (!stripe || !webhookSecret) {
      return sendJson(res, 400, { error: 'Stripe webhook not configured' });
    }
    const sigRaw = req.headers['stripe-signature'];
    const sig = Array.isArray(sigRaw) ? sigRaw[0] : sigRaw;
    if (!sig) return sendJson(res, 400, { error: 'Missing Stripe signature header.' });

    try {
      const rawPayload = (await readRawBody(req)) || '';
      const event = stripe.webhooks.constructEvent(rawPayload, sig, webhookSecret);
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const target = userId ? getUserById(userId) : undefined;
        if (target && session.payment_status === 'paid') {
          target.isPro = true;
          if (typeof session.customer === 'string') {
            target.stripeCustomerId = session.customer;
          }
          putUser(target);
        }
      }
      return sendJson(res, 200, { received: true, type: event.type });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Webhook verification failed';
      return sendJson(res, 400, { error: message });
    }
  }

  return sendJson(res, 404, { error: 'Not found' });
}
