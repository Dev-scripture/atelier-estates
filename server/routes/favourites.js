import express from 'express';
import { get, run } from '../db.js';
import { fetchProperties } from '../lib/helpers.js';
import { requireAuth } from '../lib/auth.js';

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const properties = fetchProperties(
    `WHERE p.status = 'approved' AND p.id IN (SELECT property_id FROM favourites WHERE user_id = ?)`,
    [req.user.id],
    'p.featured DESC, p.created_at DESC',
  );
  res.json({ data: properties });
});

router.post('/:propertyId', requireAuth, (req, res) => {
  const property = get("SELECT id FROM properties WHERE id = ? AND status = 'approved'", [
    Number(req.params.propertyId),
  ]);
  if (!property) {
    return res.status(404).json({ error: { message: 'This property is not available.' } });
  }
  run('INSERT OR IGNORE INTO favourites (user_id, property_id) VALUES (?, ?)', [
    req.user.id,
    property.id,
  ]);
  res.status(201).json({ data: { saved: true, propertyId: property.id } });
});

router.delete('/:propertyId', requireAuth, (req, res) => {
  run('DELETE FROM favourites WHERE user_id = ? AND property_id = ?', [
    req.user.id,
    Number(req.params.propertyId),
  ]);
  res.json({ data: { saved: false, propertyId: Number(req.params.propertyId) } });
});

export default router;
