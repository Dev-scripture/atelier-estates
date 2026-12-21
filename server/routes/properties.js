import express from 'express';
import { get, run } from '../db.js';
import { fetchProperties, fetchPropertyBy, parsePositiveInt } from '../lib/helpers.js';
import { propertySchema } from '../lib/schemas.js';
import { requireAuth } from '../lib/auth.js';
import {
  categoryExists,
  createPropertyRecord,
  updatePropertyRecord,
} from '../lib/property-service.js';

const router = express.Router();

const sortOptions = {
  featured: 'p.featured DESC, p.signature DESC, p.created_at DESC',
  newest: 'p.created_at DESC',
  'price-asc': 'p.price ASC',
  'price-desc': 'p.price DESC',
  'area-desc': 'p.area_sqm DESC',
};

function resolveLocation(value) {
  if (!value) return null;
  const bySlug = get('SELECT name FROM locations WHERE slug = ?', [value]);
  return bySlug ? bySlug.name : value;
}

router.get('/', (req, res) => {
  const page = Math.max(1, parsePositiveInt(req.query.page, 1) || 1);
  const limit = Math.min(24, Math.max(1, parsePositiveInt(req.query.limit, 9) || 9));
  const conditions = ["p.status = 'approved'"];
  const params = [];

  if (req.query.q) {
    const term = `%${String(req.query.q).trim().slice(0, 100)}%`;
    conditions.push(
      '(p.title LIKE ? OR p.description LIKE ? OR p.address LIKE ? OR p.city LIKE ? OR p.country LIKE ?)',
    );
    params.push(term, term, term, term, term);
  }
  if (req.query.location) {
    conditions.push('(p.city = ? COLLATE NOCASE OR p.country = ? COLLATE NOCASE)');
    const location = resolveLocation(String(req.query.location));
    params.push(location, location);
  }
  if (req.query.listingType && ['buy', 'rent'].includes(req.query.listingType)) {
    conditions.push('p.listing_type = ?');
    params.push(req.query.listingType);
  }
  if (req.query.category) {
    conditions.push('p.category = ?');
    params.push(String(req.query.category));
  }
  if (req.query.minPrice) {
    conditions.push('p.price >= ?');
    params.push(parsePositiveInt(req.query.minPrice, 0));
  }
  if (req.query.maxPrice) {
    conditions.push('p.price <= ?');
    params.push(parsePositiveInt(req.query.maxPrice, 2_000_000_000));
  }
  if (req.query.bedrooms) {
    conditions.push('p.bedrooms >= ?');
    params.push(parsePositiveInt(req.query.bedrooms, 0));
  }
  if (req.query.bathrooms) {
    conditions.push('p.bathrooms >= ?');
    params.push(Number(req.query.bathrooms));
  }
  if (req.query.minArea) {
    conditions.push('p.area_sqm >= ?');
    params.push(parsePositiveInt(req.query.minArea, 0));
  }
  if (req.query.maxArea) {
    conditions.push('p.area_sqm <= ?');
    params.push(parsePositiveInt(req.query.maxArea, 100000));
  }
  if (req.query.featured === 'true' || req.query.featured === '1') {
    conditions.push('p.featured = 1');
  }
  if (req.query.signature === 'true' || req.query.signature === '1') {
    conditions.push('p.signature = 1');
  }
  if (req.query.exclude) {
    conditions.push('p.id != ?');
    params.push(parsePositiveInt(req.query.exclude, 0));
  }

  const where = `WHERE ${conditions.join(' AND ')}`;
  const totalRow = get(`SELECT COUNT(*) AS count FROM properties p ${where}`, params);
  const total = totalRow.count;
  const pages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, pages);
  const order = sortOptions[req.query.sort] || sortOptions.featured;
  const properties = fetchProperties(where, params, `${order} LIMIT ? OFFSET ?`, [
    limit,
    (safePage - 1) * limit,
  ]);

  res.json({
    data: properties,
    meta: {
      total,
      page: safePage,
      pages,
      limit,
      sort: req.query.sort || 'featured',
      priceRange: get(
        "SELECT MIN(price) AS min, MAX(price) AS max FROM properties WHERE status = 'approved'",
      ),
    },
  });
});

router.get('/mine', requireAuth, (req, res) => {
  const rows = fetchProperties(
    'WHERE p.submitted_by = ? OR p.agent_id = ?',
    [req.user.id, req.user.id],
    'p.created_at DESC',
  );
  res.json({ data: rows });
});

router.get('/:slug', (req, res) => {
  const property = fetchPropertyBy('WHERE p.slug = ?', [req.params.slug]);
  if (!property) {
    return res.status(404).json({ error: { message: 'This property could not be found.' } });
  }
  const canPreview =
    property.status === 'approved' ||
    (req.user &&
      (req.user.role === 'admin' ||
        property.submittedBy === req.user.id ||
        property.agent?.id === req.user.id));
  if (!canPreview) {
    return res.status(404).json({ error: { message: 'This property could not be found.' } });
  }
  if (req.user) {
    property.isFavourite = Boolean(
      get('SELECT 1 AS saved FROM favourites WHERE user_id = ? AND property_id = ?', [
        req.user.id,
        property.id,
      ]),
    );
  }
  return res.json({ data: property });
});

router.get('/:slug/similar', (req, res) => {
  const property = fetchPropertyBy('WHERE p.slug = ? AND p.status = ?', [req.params.slug, 'approved']);
  if (!property) return res.json({ data: [] });
  const rows = fetchProperties(
    "WHERE p.status = 'approved' AND p.id != ? AND (p.city = ? OR p.category = ?)",
    [property.id, property.city, property.category],
    'CASE WHEN p.city = ? THEN 0 ELSE 1 END, p.featured DESC, p.created_at DESC LIMIT 3',
    [property.city],
  );
  res.json({ data: rows });
});

router.post('/', requireAuth, (req, res) => {
  const data = propertySchema.parse(req.body);
  if (!categoryExists(data.category)) {
    return res.status(400).json({ error: { message: 'Choose a valid property category.' } });
  }
  if (req.user.role !== 'admin' && data.images.some((image) => image.startsWith('/images/'))) {
    return res.status(400).json({
      error: { message: 'Please upload your own photographs for this submission.' },
    });
  }
  const agentId = req.user.role === 'agent' ? req.user.id : data.agentId || null;
  const property = createPropertyRecord(
    {
      ...data,
      contactName: data.contactName || req.user.name,
      contactEmail: data.contactEmail || req.user.email,
    },
    {
      submittedBy: req.user.id,
      agentId,
      status: 'pending',
    },
  );
  res.status(201).json({
    data: {
      ...property,
      message:
        'Your property has been submitted for review. An ATELIER ESTATES editor will be in touch.',
    },
  });
});

router.patch('/:id', requireAuth, (req, res) => {
  const id = parsePositiveInt(req.params.id);
  const existing = get('SELECT * FROM properties WHERE id = ?', [id]);
  if (!existing) {
    return res.status(404).json({ error: { message: 'This property could not be found.' } });
  }
  const isOwner = existing.submitted_by === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ error: { message: 'You cannot edit this property.' } });
  }
  if (isOwner && req.user.role !== 'admin' && existing.status === 'approved') {
    return res.status(400).json({
      error: { message: 'Approved listings cannot be edited here. Please contact your agent.' },
    });
  }
  const data = propertySchema.parse(req.body);
  if (!categoryExists(data.category)) {
    return res.status(400).json({ error: { message: 'Choose a valid property category.' } });
  }
  if (req.user.role !== 'admin' && data.images.some((image) => image.startsWith('/images/'))) {
    return res.status(400).json({
      error: { message: 'Please upload your own photographs for this submission.' },
    });
  }
  updatePropertyRecord(id, data, {
    agentId: req.user.role === 'agent' ? req.user.id : existing.agent_id,
    status: req.user.role === 'admin' ? existing.status : 'pending',
  });
  res.json({ data: { message: 'Your changes have been saved and returned for review.' } });
});

router.delete('/:id', requireAuth, (req, res) => {
  const id = parsePositiveInt(req.params.id);
  const existing = get('SELECT * FROM properties WHERE id = ?', [id]);
  if (!existing) {
    return res.status(404).json({ error: { message: 'This property could not be found.' } });
  }
  const isOwner = existing.submitted_by === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ error: { message: 'You cannot remove this property.' } });
  }
  if (isOwner && existing.status === 'approved' && req.user.role !== 'admin') {
    return res.status(400).json({
      error: { message: 'Please contact your agent to withdraw an approved listing.' },
    });
  }
  run('DELETE FROM properties WHERE id = ?', [id]);
  res.json({ data: { message: 'The listing has been removed.' } });
});

export default router;
