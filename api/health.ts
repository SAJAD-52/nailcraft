import { ApiRequest, ApiResponse, getStripeClient } from './_lib/store';

export default function handler(_req: ApiRequest, res: ApiResponse) {
  return res.status(200).json({
    ok: true,
    stripeConfigured: Boolean(getStripeClient()),
    timestamp: new Date().toISOString(),
  });
}
