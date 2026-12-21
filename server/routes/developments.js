import express from 'express';
import { all, get } from '../db.js';

const router = express.Router();

function serialize(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    city: row.city,
    country: row.country,
    location: `${row.city}, ${row.country}`,
    developer: row.developer,
    completionStatus: row.completion_status,
    completionDate: row.completion_date,
    availableUnits: row.available_units,
    totalUnits: row.total_units,
    startingPrice: row.starting_price,
    description: row.description,
    imageUrl: row.image_url,
    latitude: row.latitude,
    longitude: row.longitude,
    featured: Boolean(row.featured),
  };
}

router.get('/', (_req, res) => {
  const rows = all('SELECT * FROM developments ORDER BY featured DESC, id ASC');
  res.json({ data: rows.map(serialize) });
});

router.get('/:slug', (req, res) => {
  const row = get('SELECT * FROM developments WHERE slug = ?', [req.params.slug]);
  if (!row) {
    return res.status(404).json({ error: { message: 'This development could not be found.' } });
  }
  res.json({ data: serialize(row) });
});

export default router;
