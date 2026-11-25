import { ApiRequest, ApiResponse, getAuthenticatedUser, publicUserView } from '../_lib/store';

export default function handler(req: ApiRequest, res: ApiResponse) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  return res.status(200).json({ user: publicUserView(user) });
}
