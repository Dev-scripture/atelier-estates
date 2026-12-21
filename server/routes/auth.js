import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import { all, get, run } from '../db.js';
import { serializeUser } from '../lib/helpers.js';
import {
  clearSessionCookie,
  requireAuth,
  setSessionCookie,
} from '../lib/auth.js';
import {
  changePasswordSchema,
  forgotSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetSchema,
} from '../lib/schemas.js';

const router = express.Router();

function sessionPayload(userId) {
  const user = get('SELECT * FROM users WHERE id = ?', [userId]);
  const favouriteIds = all('SELECT property_id FROM favourites WHERE user_id = ?', [userId]).map(
    (row) => row.property_id,
  );
  return { user: serializeUser(user), favouriteIds };
}

router.post('/register', async (req, res) => {
  const data = registerSchema.parse(req.body);
  const email = data.email.toLowerCase();
  if (get('SELECT id FROM users WHERE email = ?', [email])) {
    return res.status(409).json({
      error: { message: 'An account with this email already exists. Please sign in instead.' },
    });
  }
  const passwordHash = await bcrypt.hash(data.password, 12);
  const result = run(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [data.name, email, passwordHash, 'user'],
  );
  const userId = Number(result.lastInsertRowid);
  const user = get('SELECT * FROM users WHERE id = ?', [userId]);
  setSessionCookie(res, user);
  return res.status(201).json({ data: { ...sessionPayload(userId), message: 'Your account is ready.' } });
});

router.post('/login', async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = get('SELECT * FROM users WHERE email = ?', [data.email.toLowerCase()]);
  const valid = user ? await bcrypt.compare(data.password, user.password_hash) : false;
  if (!valid) {
    return res.status(401).json({ error: { message: 'The email or password is incorrect.' } });
  }
  setSessionCookie(res, user);
  return res.json({ data: sessionPayload(user.id) });
});

router.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ data: { message: 'You have been signed out.' } });
});

router.get('/me', (req, res) => {
  if (!req.user) {
    return res.json({ data: { user: null, favouriteIds: [] } });
  }
  return res.json({ data: sessionPayload(req.user.id) });
});

router.patch('/profile', requireAuth, (req, res) => {
  const data = profileSchema.parse(req.body);
  run(
    `UPDATE users SET name = ?, phone = ?, bio = ?, location = ?, updated_at = datetime('now')
     WHERE id = ?`,
    [data.name, data.phone || null, data.bio || null, data.location || null, req.user.id],
  );
  res.json({ data: sessionPayload(req.user.id) });
});

router.post('/change-password', requireAuth, async (req, res) => {
  const data = changePasswordSchema.parse(req.body);
  const user = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  const valid = await bcrypt.compare(data.currentPassword, user.password_hash);
  if (!valid) {
    return res.status(400).json({ error: { message: 'Your current password is incorrect.' } });
  }
  const hash = await bcrypt.hash(data.newPassword, 12);
  run("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?", [
    hash,
    req.user.id,
  ]);
  res.json({ data: { message: 'Your password has been updated.' } });
});

router.post('/forgot-password', async (req, res) => {
  const data = forgotSchema.parse(req.body);
  const user = get('SELECT id, name, email FROM users WHERE email = ?', [data.email.toLowerCase()]);
  const generic = {
    message: 'If an account exists for that email, a password reset link has been created.',
  };
  if (!user) return res.json({ data: generic });

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  run('DELETE FROM password_resets WHERE user_id = ?', [user.id]);
  run(
    'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [user.id, tokenHash, expiresAt],
  );

  const resetUrl = `${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}/reset-password?token=${token}`;
  let delivered = false;
  if (process.env.RESEND_API_KEY) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'ATELIER ESTATES <concierge@atelierestates.com>',
          to: [user.email],
          subject: 'Reset your ATELIER ESTATES password',
          html: `<p>Dear ${user.name},</p><p>Use the link below to choose a new password. It expires in one hour.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this message.</p>`,
        }),
      });
      delivered = response.ok;
    } catch {
      delivered = false;
    }
  }

  const payload = { ...generic };
  if (process.env.NODE_ENV !== 'production' && !delivered) {
    payload.devResetUrl = resetUrl;
  }
  return res.json({ data: payload });
});

router.post('/reset-password', async (req, res) => {
  const data = resetSchema.parse(req.body);
  const tokenHash = crypto.createHash('sha256').update(data.token).digest('hex');
  const reset = get(
    `SELECT * FROM password_resets
     WHERE token_hash = ? AND used = 0 AND expires_at > datetime('now')`,
    [tokenHash],
  );
  if (!reset) {
    return res.status(400).json({
      error: { message: 'This reset link is invalid or has expired. Please request a new one.' },
    });
  }
  const hash = await bcrypt.hash(data.password, 12);
  run("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?", [
    hash,
    reset.user_id,
  ]);
  run('UPDATE password_resets SET used = 1 WHERE id = ?', [reset.id]);
  return res.json({ data: { message: 'Your password has been reset. You can now sign in.' } });
});

export default router;
