import express from 'express';
import { all, get } from '../db.js';
import { fetchProperties, serializeAgent } from '../lib/helpers.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const rows = all(
    `SELECT u.*, COUNT(p.id) AS property_count
     FROM users u
     LEFT JOIN properties p ON p.agent_id = u.id AND p.status = 'approved'
     WHERE u.role = 'agent'
     GROUP BY u.id
     ORDER BY u.id ASC`,
  );
  res.json({ data: rows.map(serializeAgent) });
});

router.get('/:id', (req, res) => {
  const row = get(
    `SELECT u.*, COUNT(p.id) AS property_count
     FROM users u
     LEFT JOIN properties p ON p.agent_id = u.id AND p.status = 'approved'
     WHERE u.id = ? AND u.role = 'agent'
     GROUP BY u.id`,
    [Number(req.params.id)],
  );
  if (!row) {
    return res.status(404).json({ error: { message: 'This advisor could not be found.' } });
  }
  const properties = fetchProperties(
    "WHERE p.agent_id = ? AND p.status = 'approved'",
    [row.id],
    'p.featured DESC, p.created_at DESC',
  );
  res.json({ data: { ...serializeAgent(row), properties } });
});

export default router;
