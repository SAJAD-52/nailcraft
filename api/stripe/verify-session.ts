import {
  ApiRequest,
  ApiResponse,
  getAuthenticatedUser,
  getStripeClient,
  getUserById,
  putUser,
} from '../_lib/store';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const stripe = getStripeClient();
  const rawSid = req.query?.session_id;
  const sessionId = (Array.isArray(rawSid) ? rawSid[0] : rawSid || '').trim();

  if (!sessionId || !stripe) {
    return res.status(200).json({ active: false, mode: stripe ? 'stripe' : 'demo' });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const active = session.payment_status === 'paid' || session.status === 'complete';

    if (active) {
      const authUser = getAuthenticatedUser(req);
      const metaUserId = session.metadata?.userId;
      const target = authUser || (metaUserId ? getUserById(metaUserId) : undefined);
      if (target) {
        target.isPro = true;
        if (typeof session.customer === 'string') {
          target.stripeCustomerId = session.customer;
        }
        putUser(target);
      }
    }

    return res.status(200).json({
      active,
      status: session.status,
      paymentStatus: session.payment_status,
      mode: 'stripe',
      customerId: session.customer,
    });
  } catch {
    return res.status(400).json({ active: false, error: 'Invalid session ID' });
  }
}
