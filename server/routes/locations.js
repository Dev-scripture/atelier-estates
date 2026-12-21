import express from 'express';
import { all } from '../db.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const rows = all(
    `SELECT l.*,
      (SELECT COUNT(*) FROM properties p WHERE p.city = l.name AND p.status = 'approved') AS property_count
     FROM locations l
     ORDER BY l.sort_order ASC, l.id ASC`,
  );
  res.json({
    data: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      country: row.country,
      imageUrl: row.image_url,
      description: row.description,
      propertyCount: row.property_count,
    })),
  });
});

export default router;
