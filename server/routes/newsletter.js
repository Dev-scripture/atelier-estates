import express from 'express';
import { get, run } from '../db.js';
import { newsletterSchema } from '../lib/schemas.js';

const router = express.Router();

router.post('/', (req, res) => {
  const data = newsletterSchema.parse(req.body);
  const email = data.email.toLowerCase();
  const existing = get('SELECT id FROM newsletter_subscribers WHERE email = ?', [email]);
  if (!existing) {
    run('INSERT INTO newsletter_subscribers (email) VALUES (?)', [email]);
  }
  res.status(existing ? 200 : 201).json({
    data: {
      message: existing
        ? 'You are already on the list. We look forward to sharing what comes next.'
        : 'You are on the list. Exceptional addresses, delivered occasionally.',
    },
  });
});

export default router;
