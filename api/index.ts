import crypto from 'crypto';
import Stripe from 'stripe';
import {
  ApiRequest,
  ApiResponse,
  buildCookieString,
  buildSessionCookie,
  clearSessionCookie,
  CURRENCY_AMOUNTS,
  EMAIL_RE,
  getAuthenticatedUser,
  getSafeBaseUrl,
  getStripeClient,
  getUserByEmail,
  getUserById,
  hashPassword,
  hasVerifiedProReceipt,
  isSameOriginOrAjax,
  PRO_RECEIPT_COOKIE_NAME,
  publicUserView,
  putUser,
  ServerUserRecord,
  signPaidProReceipt,
  signSessionToken,
  verifyPassword,
} from './_lib/store';

function resolveRoute(req: ApiRequest): string {
  const qRoute = req.query?.__route;
  const fromQuery = (Array.isArray(qRoute) ? qRoute[0] : qRoute || '').replace(/^\/+|\/+$/g, '');
  if (fromQuery) return fromQuery;

  const rawUrl = (req.url || '').split('?')[0];
  return rawUrl.replace(/^\/api\/?/, '').replace(/^\/+|\/+$/g, '');
}

function getBodyObject(req: ApiRequest): Record<string, unknown> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const route = resolveRoute(req);
  const method = (req.method || 'GET').toUpperCase();

  if (route === 'health') {
    return res.status(200).json({
      ok: true,
      stripeConfigured: Boolean(getStripeClient()),
      timestamp: new Date().toISOString(),
    });
  }

  if (route === 'auth/register') {
    if (method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = getBodyObject(req);
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rawName = typeof body.displayName === 'string' ? body.displayName.trim() : '';

    if (!EMAIL_RE.test(rawEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (getUserByEmail(rawEmail)) {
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
      isPro: hasVerifiedProReceipt(req),
      createdAt: new Date().toISOString(),
    };

    putUser(record);
    const token = signSessionToken(record);
    res.setHeader('Set-Cookie', buildSessionCookie(token));
    return res.status(201).json({ token, user: publicUserView(record) });
  }

  if (route === 'auth/login') {
    if (method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = getBodyObject(req);
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!EMAIL_RE.test(rawEmail) || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const record = getUserByEmail(rawEmail);
    if (!record || !record.passwordHash || !verifyPassword(password, record.passwordSalt, record.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signSessionToken(record);
    res.setHeader('Set-Cookie', buildCookieString('nc_session', token, 60 * 60 * 24 * 14));
    return res.status(200).json({ token, user: publicUserView(record) });
  }

  if (route === 'auth/logout') {
    if (method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!isSameOriginOrAjax(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.setHeader('Set-Cookie', clearSessionCookie());
    return res.status(200).json({ ok: true });
  }

  if (route === 'auth/me') {
    if (method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const user = getAuthenticatedUser(req);
    const paidPro = hasVerifiedProReceipt(req);
    if (!user) {
      if (paidPro) {
        return res.status(200).json({ user: null, paidPro: true });
      }
      return res.status(401).json({ error: 'Not authenticated' });
    }
    if (paidPro && !user.isPro) {
      user.isPro = true;
      putUser(user);
    }
    return res.status(200).json({ user: publicUserView(user), paidPro: user.isPro });
  }

  if (route === 'stripe/create-checkout-session') {
    if (method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!isSameOriginOrAjax(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const stripe = getStripeClient();
    if (!stripe) {
      return res.status(503).json({
        error: 'Stripe Checkout is not configured yet on this server. Add STRIPE_SECRET_KEY in your environment settings.',
      });
    }

    const body = getBodyObject(req);
    const authUser = getAuthenticatedUser(req);
    const rawCurrency = typeof body.currency === 'string' ? body.currency.toUpperCase() : 'USD';
    const rawEmail = typeof body.email === 'string' ? body.email.trim().slice(0, 120) : '';
    const validEmail = authUser?.email || (EMAIL_RE.test(rawEmail) ? rawEmail : undefined);
    const userId = authUser?.id || (typeof body.userId === 'string' ? body.userId.trim().slice(0, 64) : 'guest');
    const pricing = CURRENCY_AMOUNTS[rawCurrency] ?? CURRENCY_AMOUNTS.USD;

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

      return res.status(200).json({ mode: 'stripe', url: session.url, sessionId: session.id });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to initialize Stripe Checkout';
      return res.status(500).json({ error: message });
    }
  }

  if (route === 'stripe/verify-session') {
    if (method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const stripe = getStripeClient();
    const rawSid = req.query?.session_id;
    const sessionId = (Array.isArray(rawSid) ? rawSid[0] : rawSid || '').trim();

    if (!sessionId || !stripe) {
      return res.status(200).json({ active: false });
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
          cookiesToSet.push(buildSessionCookie(signSessionToken(target)));
        }

        res.setHeader('Set-Cookie', cookiesToSet);
      }

      return res.status(200).json({
        active,
        status: session.status,
        paymentStatus: session.payment_status,
        customerId: session.customer,
      });
    } catch {
      return res.status(400).json({ active: false, error: 'Invalid session ID' });
    }
  }

  if (route === 'stripe/webhook') {
    if (method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const stripe = getStripeClient();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    if (!stripe || !webhookSecret) {
      return res.status(400).json({ error: 'Stripe webhook not configured' });
    }
    const sigRaw = req.headers['stripe-signature'];
    const sig = Array.isArray(sigRaw) ? sigRaw[0] : sigRaw;
    if (!sig) return res.status(400).json({ error: 'Missing Stripe signature header.' });

    try {
      const rawPayload =
        typeof req.body === 'string' || Buffer.isBuffer(req.body)
          ? req.body
          : JSON.stringify(req.body || {});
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
      return res.status(200).json({ received: true, type: event.type });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Webhook verification failed';
      return res.status(400).json({ error: message });
    }
  }

  return res.status(404).json({ error: 'Not found' });
}
