import crypto from 'crypto';
import {
  ApiRequest,
  ApiResponse,
  EMAIL_RE,
  getUserByEmail,
  hashPassword,
  publicUserView,
  putUser,
  ServerUserRecord,
  signSessionToken,
} from '../_lib/store';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const rawName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';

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
    isPro: false,
    createdAt: new Date().toISOString(),
  };

  putUser(record);
  const token = signSessionToken(id);
  return res.status(201).json({ token, user: publicUserView(record) });
}
