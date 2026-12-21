import express from 'express';
import { get, run, all } from '../db.js';
import { enquirySchema, viewingSchema } from '../lib/schemas.js';
import { requireAuth } from '../lib/auth.js';

const router = express.Router();

router.post('/enquiries', (req, res) => {
  const data = enquirySchema.parse(req.body);
  let property = null;
  if (data.propertyId) {
    property = get("SELECT id, agent_id FROM properties WHERE id = ? AND status = 'approved'", [
      data.propertyId,
    ]);
    if (!property) {
      return res.status(404).json({ error: { message: 'This property is not available.' } });
    }
  }
  let agentId = data.agentId || property?.agent_id || null;
  if (agentId) {
    const agent = get("SELECT id FROM users WHERE id = ? AND role = 'agent'", [agentId]);
    if (!agent) agentId = null;
  }
  const result = run(
    `INSERT INTO enquiries (property_id, agent_id, user_id, name, email, phone, message, type)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      property?.id || null,
      agentId,
      req.user?.id || null,
      data.name,
      data.email.toLowerCase(),
      data.phone || null,
      data.message,
      data.type,
    ],
  );
  res.status(201).json({
    data: {
      id: Number(result.lastInsertRowid),
      message: 'Thank you. Your enquiry has reached our team and an advisor will respond personally.',
    },
  });
});

router.post('/viewings', (req, res) => {
  const data = viewingSchema.parse(req.body);
  const property = get(
    "SELECT id, agent_id FROM properties WHERE id = ? AND status = 'approved'",
    [data.propertyId],
  );
  if (!property) {
    return res.status(404).json({ error: { message: 'This property is not available.' } });
  }
  const today = new Date().toISOString().slice(0, 10);
  if (data.preferredDate < today) {
    return res.status(400).json({ error: { message: 'Please choose a future date for your viewing.' } });
  }
  const result = run(
    `INSERT INTO viewings
      (property_id, user_id, agent_id, name, email, phone, preferred_date, preferred_time, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      property.id,
      req.user?.id || null,
      property.agent_id,
      data.name,
      data.email.toLowerCase(),
      data.phone || null,
      data.preferredDate,
      data.preferredTime,
      data.notes || null,
    ],
  );
  res.status(201).json({
    data: {
      id: Number(result.lastInsertRowid),
      message: 'Your viewing request has been received. We will confirm the appointment by email.',
    },
  });
});

router.get('/viewings/mine', requireAuth, (req, res) => {
  const rows = all(
    `SELECT v.*, p.title AS property_title, p.slug AS property_slug, p.city, p.country,
       (SELECT url FROM property_images WHERE property_id = p.id ORDER BY sort_order LIMIT 1) AS image
     FROM viewings v
     JOIN properties p ON p.id = v.property_id
     WHERE v.user_id = ?
     ORDER BY v.preferred_date DESC, v.created_at DESC`,
    [req.user.id],
  );
  res.json({
    data: rows.map((row) => ({
      id: row.id,
      status: row.status,
      preferredDate: row.preferred_date,
      preferredTime: row.preferred_time,
      notes: row.notes,
      createdAt: row.created_at,
      property: {
        title: row.property_title,
        slug: row.property_slug,
        location: `${row.city}, ${row.country}`,
        image: row.image,
      },
    })),
  });
});

router.patch('/viewings/:id/cancel', requireAuth, (req, res) => {
  const viewing = get('SELECT * FROM viewings WHERE id = ? AND user_id = ?', [
    Number(req.params.id),
    req.user.id,
  ]);
  if (!viewing) {
    return res.status(404).json({ error: { message: 'This viewing could not be found.' } });
  }
  if (viewing.status === 'confirmed' && new Date(viewing.preferred_date) < new Date()) {
    return res.status(400).json({ error: { message: 'This viewing has already taken place.' } });
  }
  run("UPDATE viewings SET status = 'cancelled' WHERE id = ?", [viewing.id]);
  res.json({ data: { message: 'Your viewing request has been cancelled.' } });
});

router.get('/enquiries/mine', requireAuth, (req, res) => {
  const rows = all(
    `SELECT e.*, p.title AS property_title, p.slug AS property_slug,
       u.name AS agent_name, u.avatar_url AS agent_avatar
     FROM enquiries e
     LEFT JOIN properties p ON p.id = e.property_id
     LEFT JOIN users u ON u.id = e.agent_id
     WHERE e.user_id = ?
     ORDER BY e.created_at DESC`,
    [req.user.id],
  );
  res.json({
    data: rows.map((row) => ({
      id: row.id,
      message: row.message,
      type: row.type,
      status: row.status,
      createdAt: row.created_at,
      property: row.property_title
        ? { title: row.property_title, slug: row.property_slug }
        : null,
      agent: row.agent_name ? { name: row.agent_name, avatarUrl: row.agent_avatar } : null,
    })),
  });
});

export default router;
