import jwt from 'jsonwebtoken';
import { get } from '../db.js';
import { serializeUser } from './helpers.js';

const COOKIE_NAME = 'atelier_session';
const secret = () => process.env.JWT_SECRET || 'development-only-secret-change-me';

export function signSession(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, secret(), {
    expiresIn: '7d',
    issuer: 'atelier-estates',
    audience: 'atelier-estates-web',
  });
}

export function setSessionCookie(res, user) {
  res.cookie(COOKIE_NAME, signSession(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

export function optionalAuth(req, _res, next) {
  req.user = null;
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, secret(), {
      issuer: 'atelier-estates',
      audience: 'atelier-estates-web',
    });
    const user = get('SELECT * FROM users WHERE id = ?', [Number(payload.sub)]);
    if (user) req.user = serializeUser(user);
  } catch {
    req.user = null;
  }
  return next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: { message: 'Please sign in to continue.' } });
  }
  return next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Please sign in to continue.' } });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: { message: 'You do not have permission to do that.' } });
    }
    return next();
  };
}

export function currentUserWithFavourites(userId) {
  const user = get('SELECT * FROM users WHERE id = ?', [userId]);
  if (!user) return null;
  const favouriteIds = get('SELECT COUNT(*) AS count FROM favourites WHERE user_id = ?', [userId]);
  return { ...serializeUser(user), favouriteCount: favouriteIds.count };
}
