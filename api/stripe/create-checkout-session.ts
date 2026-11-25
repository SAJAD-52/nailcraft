import Stripe from 'stripe';
import {
  ApiRequest,
  ApiResponse,
  CURRENCY_AMOUNTS,
  EMAIL_RE,
  getAuthenticatedUser,
  getSafeBaseUrl,
  getStripeClient,
} from '../_lib/store';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const stripe = getStripeClient();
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

    return res.status(200).json({ mode: 'stripe', url: session.url, sessionId: session.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to initialize Stripe Checkout';
    return res.status(500).json({ error: message });
  }
}
