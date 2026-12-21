import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { requireAuth } from '../lib/auth.js';

const router = express.Router();
const uploadDir = path.resolve('uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const extensions = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
};

const cloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
);

const diskStorage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDir),
  filename: (_req, file, callback) => {
    const extension = extensions[file.mimetype] || '.jpg';
    callback(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage: cloudinaryConfigured ? multer.memoryStorage() : diskStorage,
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, callback) => {
    if (!extensions[file.mimetype]) {
      const error = new Error('Only JPEG, PNG, WebP and AVIF images are accepted.');
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

async function uploadToCloudinary(file) {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'atelier-estates';
  const signature = crypto
    .createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`)
    .digest('hex');
  const body = new FormData();
  body.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);
  body.append('api_key', process.env.CLOUDINARY_API_KEY);
  body.append('timestamp', String(timestamp));
  body.append('folder', folder);
  body.append('signature', signature);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: 'POST', body },
  );
  const payload = await response.json();
  if (!response.ok || !payload.secure_url) {
    throw new Error(payload?.error?.message || 'Cloudinary upload failed.');
  }
  return payload.secure_url;
}

router.post('/', requireAuth, upload.array('images', 10), async (req, res, next) => {
  if (!req.files?.length) {
    return res.status(400).json({ error: { message: 'Choose at least one photograph to upload.' } });
  }
  try {
    const urls = cloudinaryConfigured
      ? await Promise.all(req.files.map((file) => uploadToCloudinary(file)))
      : req.files.map((file) => `/uploads/${file.filename}`);
    return res.status(201).json({
      data: { urls, storage: cloudinaryConfigured ? 'cloudinary' : 'local' },
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
