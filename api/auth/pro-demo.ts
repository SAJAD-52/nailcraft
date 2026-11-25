import { ApiRequest, ApiResponse, getAuthenticatedUser, publicUserView, putUser } from '../_lib/store';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const user = getAuthenticatedUser(req);
  const isPro = Boolean(req.body?.isPro);
  if (user) {
    user.isPro = isPro;
    putUser(user);
    return res.status(200).json({ ok: true, user: publicUserView(user) });
  }
  return res.status(200).json({ ok: true, isPro });
}
