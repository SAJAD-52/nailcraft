import 'dotenv/config';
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
      // In production, update Supabase profiles.is_pro via service role client here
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

  app.post('/api/stripe/create-checkout-session', async (req, res) => {
    const rawCurrency = typeof req.body?.currency === 'string' ? req.body.currency.toUpperCase() : 'USD';
    const userEmail = typeof req.body?.email === 'string' ? req.body.email.trim().slice(0, 120) : undefined;
    const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim().slice(0, 64) : 'guest';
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
        customer_email: userEmail || undefined,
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
      return res.json({ active, mode: 'stripe', customerId: session.customer });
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
