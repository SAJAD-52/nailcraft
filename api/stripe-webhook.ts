import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import Stripe from 'stripe';
import { LocalUserSyncAdapter, processStripeWebhookEvent } from './_stripeSupport.ts';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface WebhookRequest extends IncomingMessage {
  body?: unknown;
}

interface WebhookResponse extends ServerResponse {
  status?: (code: number) => WebhookResponse;
  json?: (payload: unknown) => void;
}

interface LocalUserRecord {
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
  pastDueSince?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
  createdAt: string;
}

const USER_STORE_PATH = '/tmp/nailcraft-studio-users.json';

function cleanEnv(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '').trim();
}

function getStripeClient(): Stripe | null {
  const key = cleanEnv(
    process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET || process.env.STRIPE_API_KEY
  );
  return key ? new Stripe(key) : null;
}

function getSupabaseEnv() {
  const url = cleanEnv(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL).replace(/\/+$/, '');
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return { url, serviceKey };
}

function getSafeBaseUrl(req: WebhookRequest): string {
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

async function readRawStreamBuffer(req: WebhookRequest): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body, 'utf8');

  return await new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', (err) => reject(err));
  });
}

const localUsersAdapter: LocalUserSyncAdapter = {
  updateUser: (userId, email, customerId, patch) => {
    try {
      if (!fs.existsSync(USER_STORE_PATH)) return;
      const raw = fs.readFileSync(USER_STORE_PATH, 'utf8');
      const users = JSON.parse(raw) as LocalUserRecord[];
      if (!Array.isArray(users)) return;

      const cleanEmail = email?.trim().toLowerCase();
      const target = users.find(
        (u) =>
          (userId && u.id === userId) ||
          (cleanEmail && u.email === cleanEmail) ||
          (customerId && u.stripeCustomerId === customerId)
      );
      if (!target) return;

      if (typeof patch.isPro === 'boolean') target.isPro = patch.isPro;
      if (patch.stripeCustomerId) target.stripeCustomerId = patch.stripeCustomerId;
      if (patch.stripeSubscriptionId) target.stripeSubscriptionId = patch.stripeSubscriptionId;
      if (patch.subscriptionStatus) target.subscriptionStatus = patch.subscriptionStatus;
      if (patch.trialUsed === true) target.trialUsed = true;
      if (patch.trialEnd !== undefined) target.trialEnd = patch.trialEnd;
      if (patch.pastDueSince !== undefined) target.pastDueSince = patch.pastDueSince;
      if (patch.currentPeriodEnd !== undefined) target.currentPeriodEnd = patch.currentPeriodEnd;
      if (typeof patch.cancelAtPeriodEnd === 'boolean') target.cancelAtPeriodEnd = patch.cancelAtPeriodEnd;

      fs.writeFileSync(USER_STORE_PATH, JSON.stringify(users, null, 2), 'utf8');
    } catch {
      // Non-blocking fallback store update
    }
  },
};

function sendJson(res: WebhookResponse, statusCode: number, payload: unknown) {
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

export default async function handler(req: WebhookRequest, res: WebhookResponse) {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const stripe = getStripeClient();
  const webhookSecret = cleanEnv(process.env.STRIPE_WEBHOOK_SECRET);
  if (!stripe || !webhookSecret) {
    return sendJson(res, 400, { error: 'Stripe webhook not configured' });
  }

  const sbEnv = getSupabaseEnv();
  if (!sbEnv.url || !sbEnv.serviceKey) {
    console.error('[stripe-webhook] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY; refusing to fail open.');
    return sendJson(res, 500, { error: 'Server database configuration missing.' });
  }

  const sigRaw = req.headers['stripe-signature'];
  const sig = Array.isArray(sigRaw) ? sigRaw[0] : sigRaw;
  if (!sig) {
    return sendJson(res, 400, { error: 'Missing Stripe signature header.' });
  }

  let event: Stripe.Event;
  try {
    const rawBuffer = await readRawStreamBuffer(req);
    event = stripe.webhooks.constructEvent(rawBuffer, sig, webhookSecret);
  } catch (err) {
    console.error('[stripe-webhook/signature]', err instanceof Error ? err.message : err);
    return sendJson(res, 400, { error: 'Invalid webhook signature.' });
  }

  try {
    const result = await processStripeWebhookEvent({
      event,
      stripe,
      sbEnv,
      localUsers: localUsersAdapter,
      baseUrl: getSafeBaseUrl(req),
    });
    return sendJson(res, 200, {
      received: true,
      type: event.type,
      deduplicated: result.deduplicated,
    });
  } catch (err) {
    console.error('[stripe-webhook/process]', event.type, err instanceof Error ? err.message : err);
    return sendJson(res, 500, { error: 'Webhook processing failed.' });
  }
}
