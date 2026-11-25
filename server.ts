import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

const stripeSecret = process.env.STRIPE_SECRET_KEY?.trim() || '';
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const USER_STORE_PATH = '/tmp/nailcraft-studio-users.json';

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

const usersByEmail = new Map<string, ServerUserRecord>();
const usersById = new Map<string, ServerUserRecord>();

function loadUserStore(): void {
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
    // Ignore corrupted temporary store
  }
}

function saveUserStore(): void {
  try {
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

function signSessionToken(userId: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 14; // 14 days
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): string | null {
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

function getAuthenticatedUser(req: express.Request): ServerUserRecord | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const userId = verifySessionToken(token);
  if (!userId) return null;
  return usersById.get(userId) || null;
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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CURRENCY_AMOUNTS: Record<string, { currency: string; unitAmount: number }> = {
  USD: { currency: 'usd', unitAmount: 600 },
  EUR: { currency: 'eur', unitAmount: 550 },
  GBP: { currency: 'gbp', unitAmount: 499 },
  MAD: { currency: 'mad', unitAmount: 6000 },
  SAR: { currency: 'sar', unitAmount: 2200 },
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
  app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), (req, res) => {
    if (!stripe || !stripeWebhookSecret) {
      return res.status(200).json({ received: true, mode: 'demo' });
    }

    const sig = req.headers['stripe-signature'];
    if (typeof sig !== 'string') {
      return res.status(400).json({ error: 'Missing Stripe signature header.' });
    }

    try {
      const event = stripe.webhooks.constructEvent(req.body, sig, stripeWebhookSecret);
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        if (userId && usersById.has(userId)) {
          const user = usersById.get(userId)!;
          user.isPro = true;
          if (typeof session.customer === 'string') {
            user.stripeCustomerId = session.customer;
          }
          saveUserStore();
        }
      }
      return res.status(200).json({ received: true, type: event.type });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Webhook verification failed';
      return res.status(400).json({ error: message });
    }
  });

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      stripeConfigured: Boolean(stripe),
      timestamp: new Date().toISOString(),
    });
  });

  // Server-backed Registration & Sign-In endpoints
  app.post('/api/auth/register', (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rawName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';

    if (!EMAIL_RE.test(rawEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (usersByEmail.has(rawEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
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
      isPro: false,
      createdAt: new Date().toISOString(),
    };

    usersByEmail.set(rawEmail, record);
    usersById.set(id, record);
    saveUserStore();

    const token = signSessionToken(id);
    return res.status(201).json({ token, user: publicUserView(record) });
  });

  app.post('/api/auth/login', (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_RE.test(rawEmail) || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const record = usersByEmail.get(rawEmail);
    if (!record || !verifyPassword(password, record.passwordSalt, record.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signSessionToken(record.id);
    return res.json({ token, user: publicUserView(record) });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    return res.json({ user: publicUserView(user) });
  });

  app.post('/api/auth/pro-demo', (req, res) => {
    const user = getAuthenticatedUser(req);
    const isPro = Boolean(req.body?.isPro);
    if (user) {
      user.isPro = isPro;
      saveUserStore();
      return res.json({ ok: true, user: publicUserView(user) });
    }
    return res.json({ ok: true, isPro });
  });

  // Stripe Checkout Session Creation
  app.post('/api/stripe/create-checkout-session', async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    const rawCurrency = typeof req.body?.currency === 'string' ? req.body.currency.toUpperCase() : 'USD';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().slice(0, 120) : '';
    const validEmail = authUser?.email || (EMAIL_RE.test(rawEmail) ? rawEmail : undefined);
    const userId = authUser?.id || (typeof req.body?.userId === 'string' ? req.body.userId.trim().slice(0, 64) : 'guest');
    const pricing = CURRENCY_AMOUNTS[rawCurrency] ?? CURRENCY_AMOUNTS.USD;

    if (!stripe) {
      return res.status(200).json({
        mode: 'demo',
        message: 'Stripe key not configured on server; demo Pro activation available.',
        currency: rawCurrency,
      });
    }

    try {
      const baseUrl = getSafeBaseUrl(req);
      const priceId = process.env.STRIPE_PRO_PRICE_ID?.trim();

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

      return res.json({ mode: 'stripe', url: session.url, sessionId: session.id });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to initialize Stripe Checkout';
      return res.status(500).json({ error: message });
    }
  });

  app.get('/api/stripe/verify-session', async (req, res) => {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';
    if (!sessionId || !stripe) {
      return res.json({ active: false, mode: stripe ? 'stripe' : 'demo' });
    }

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const active = session.payment_status === 'paid' || session.status === 'complete';

      if (active) {
        const authUser = getAuthenticatedUser(req);
        const metaUserId = session.metadata?.userId;
        const target = authUser || (metaUserId ? usersById.get(metaUserId) : undefined);
        if (target) {
          target.isPro = true;
          if (typeof session.customer === 'string') {
            target.stripeCustomerId = session.customer;
          }
          saveUserStore();
        }
      }

      return res.json({
        active,
        status: session.status,
        paymentStatus: session.payment_status,
        mode: 'stripe',
        customerId: session.customer,
      });
    } catch {
      return res.status(400).json({ active: false, error: 'Invalid session ID' });
    }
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
    console.log(`NailCraft Studio server listening on http://localhost:${PORT}`);
  });
}

startServer();
