import {
  ApiRequest,
  ApiResponse,
  EMAIL_RE,
  getUserByEmail,
  publicUserView,
  signSessionToken,
  verifyPassword,
} from '../_lib/store';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!EMAIL_RE.test(rawEmail) || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  const record = getUserByEmail(rawEmail);
  if (!record || !verifyPassword(password, record.passwordSalt, record.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signSessionToken(record.id);
  return res.status(200).json({ token, user: publicUserView(record) });
}
