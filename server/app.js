import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { ZodError } from 'zod';
import { MulterError } from 'multer';
import { get } from './db.js';
import { optionalAuth } from './lib/auth.js';
import { serveAppShell } from './lib/seo.js';
import authRoutes from './routes/auth.js';
import propertyRoutes from './routes/properties.js';
import favouriteRoutes from './routes/favourites.js';
import enquiryRoutes from './routes/enquiries.js';
import agentRoutes from './routes/agents.js';
import developmentRoutes from './routes/developments.js';
import locationRoutes from './routes/locations.js';
import newsletterRoutes from './routes/newsletter.js';
import uploadRoutes from './routes/uploads.js';
import adminRoutes from './routes/admin.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://res.cloudinary.com',
          'https://*.tile.openstreetmap.org',
          'https://tile.openstreetmap.org',
        ],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'", 'https://*.tile.openstreetmap.org'],
        upgradeInsecureRequests: null,
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-site' },
  }),
);
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());

const allowedOrigins = new Set(
  [
    process.env.CLIENT_ORIGIN,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4100',
    'http://127.0.0.1:4100',
  ].filter(Boolean),
);

app.use((req, res, next) => {
  if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) return next();
  const sameOrigin = `${req.protocol}://${req.get('host')}`;
  if (allowedOrigins.has(origin) || origin === sameOrigin) return next();
  return res.status(403).json({ error: { message: 'Request origin is not permitted.' } });
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 900,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many requests. Please try again shortly.' } },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many attempts. Please wait fifteen minutes and try again.' } },
});
const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many submissions. Please try again later.' } },
});

app.use('/api', apiLimiter, optionalAuth);

app.get('/api/health', (_req, res) => {
  const database = get('SELECT 1 AS ok');
  res.json({
    data: {
      status: 'ok',
      database: database?.ok === 1 ? 'connected' : 'unavailable',
      time: new Date().toISOString(),
    },
  });
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/reset-password', authLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/favourites', favouriteRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/developments', developmentRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/newsletter', formLimiter, newsletterRoutes);
app.use('/api/uploads', formLimiter, uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', formLimiter, enquiryRoutes);

const uploadsDir = path.resolve('uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', fallthrough: true }));

const distDir = path.resolve('dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1h', index: false }));
  app.get(/.*/, (req, res, next) => {
    if (!req.accepts('html')) return next();
    return serveAppShell(req, res, next);
  });
}

app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: { message: 'API endpoint not found.' } });
  }
  return res.status(404).send('Not found');
});

app.use((error, req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: {
        message: error.issues[0]?.message || 'Please check the information you entered.',
        details: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
  }
  if (error instanceof MulterError) {
    return res.status(400).json({
      error: {
        message:
          error.code === 'LIMIT_FILE_SIZE'
            ? 'Each photograph must be smaller than 8MB.'
            : 'The upload could not be completed.',
      },
    });
  }
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'The request body was not valid JSON.' } });
  }
  const status = error.status || 500;
  if (status >= 500) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, error);
  }
  if (res.headersSent) return undefined;
  return res.status(status).json({
    error: {
      message:
        status >= 500
          ? 'Something went wrong at our end. Please try again shortly.'
          : error.message || 'The request could not be completed.',
    },
  });
});

export default app;
