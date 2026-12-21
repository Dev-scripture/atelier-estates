import express from 'express';
import bcrypt from 'bcryptjs';
import { all, get, run } from '../db.js';
import {
  fetchProperties,
  fetchPropertyBy,
  parsePositiveInt,
  serializeUser,
  slugify,
} from '../lib/helpers.js';
import { requireRole } from '../lib/auth.js';
import { adminPropertySchema, categorySchema } from '../lib/schemas.js';
import { categoryExists, createPropertyRecord, updatePropertyRecord } from '../lib/property-service.js';

const router = express.Router();
router.use(requireRole('admin'));

function withContacts(properties) {
  if (!properties.length) return properties;
  const placeholders = properties.map(() => '?').join(',');
  const rows = all(
    `SELECT id, contact_name, contact_email, contact_phone FROM properties WHERE id IN (${placeholders})`,
    properties.map((property) => property.id),
  );
  const contacts = new Map(rows.map((row) => [row.id, row]));
  return properties.map((property) => {
    const contact = contacts.get(property.id);
    return {
      ...property,
      contact: contact
        ? {
            name: contact.contact_name,
            email: contact.contact_email,
            phone: contact.contact_phone,
          }
        : null,
    };
  });
}

function monthKeys(count = 6) {
  const keys = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleString('en-US', { month: 'short' }),
    });
  }
  return keys;
}

router.get('/stats', (_req, res) => {
  const propertyCounts = get(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected,
      SUM(CASE WHEN featured = 1 THEN 1 ELSE 0 END) AS featured,
      SUM(CASE WHEN status = 'approved' AND listing_type = 'buy' THEN price ELSE 0 END) AS portfolio_value
    FROM properties
  `);
  const userCounts = get(`
    SELECT COUNT(*) AS total,
      SUM(CASE WHEN role = 'agent' THEN 1 ELSE 0 END) AS agents,
      SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) AS clients
    FROM users
  `);
  const enquiryCounts = get(`
    SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new
    FROM enquiries
  `);
  const viewingCounts = get(`
    SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending
    FROM viewings
  `);

  const months = monthKeys(6);
  const propertyByMonth = new Map(
    all(
      `SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS count FROM properties
       WHERE created_at >= date('now', '-6 months') GROUP BY month`,
    ).map((row) => [row.month, row.count]),
  );
  const enquiryByMonth = new Map(
    all(
      `SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS count FROM enquiries
       WHERE created_at >= date('now', '-6 months') GROUP BY month`,
    ).map((row) => [row.month, row.count]),
  );

  const recentProperties = withContacts(
    fetchProperties('', [], 'p.created_at DESC LIMIT 5'),
  );
  const recentEnquiries = all(
    `SELECT e.*, p.title AS property_title, p.slug AS property_slug
     FROM enquiries e LEFT JOIN properties p ON p.id = e.property_id
     ORDER BY e.created_at DESC LIMIT 5`,
  ).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    type: row.type,
    status: row.status,
    createdAt: row.created_at,
    property: row.property_title ? { title: row.property_title, slug: row.property_slug } : null,
  }));

  res.json({
    data: {
      properties: {
        total: propertyCounts.total || 0,
        approved: propertyCounts.approved || 0,
        pending: propertyCounts.pending || 0,
        rejected: propertyCounts.rejected || 0,
        featured: propertyCounts.featured || 0,
        portfolioValue: propertyCounts.portfolio_value || 0,
      },
      users: {
        total: userCounts.total || 0,
        agents: userCounts.agents || 0,
        clients: userCounts.clients || 0,
      },
      enquiries: { total: enquiryCounts.total || 0, new: enquiryCounts.new || 0 },
      viewings: { total: viewingCounts.total || 0, pending: viewingCounts.pending || 0 },
      activity: months.map((month) => ({
        ...month,
        properties: propertyByMonth.get(month.key) || 0,
        enquiries: enquiryByMonth.get(month.key) || 0,
      })),
      categories: all(
        `SELECT c.name, COUNT(p.id) AS count FROM categories c
         LEFT JOIN properties p ON p.category = c.name AND p.status = 'approved'
         GROUP BY c.id ORDER BY count DESC`,
      ),
      cities: all(
        `SELECT city AS name, COUNT(*) AS count FROM properties WHERE status = 'approved'
         GROUP BY city ORDER BY count DESC LIMIT 6`,
      ),
      recentProperties,
      recentEnquiries,
    },
  });
});

router.get('/properties', (req, res) => {
  const page = Math.max(1, parsePositiveInt(req.query.page, 1) || 1);
  const limit = Math.min(50, Math.max(1, parsePositiveInt(req.query.limit, 20) || 20));
  const conditions = [];
  const params = [];
  if (req.query.status && ['pending', 'approved', 'rejected', 'archived'].includes(req.query.status)) {
    conditions.push('p.status = ?');
    params.push(req.query.status);
  }
  if (req.query.q) {
    conditions.push('(p.title LIKE ? OR p.city LIKE ? OR p.address LIKE ?)');
    const term = `%${String(req.query.q).slice(0, 100)}%`;
    params.push(term, term, term);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const total = get(`SELECT COUNT(*) AS count FROM properties p ${where}`, params).count;
  const pages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, pages);
  const properties = withContacts(
    fetchProperties(where, params, 'p.created_at DESC LIMIT ? OFFSET ?', [
      limit,
      (safePage - 1) * limit,
    ]),
  );
  res.json({ data: properties, meta: { total, page: safePage, pages, limit } });
});

router.post('/properties', (req, res) => {
  const data = adminPropertySchema.parse(req.body);
  if (!categoryExists(data.category)) {
    return res.status(400).json({ error: { message: 'Choose a valid property category.' } });
  }
  if (data.agentId) {
    const agent = get("SELECT id FROM users WHERE id = ? AND role = 'agent'", [data.agentId]);
    if (!agent) return res.status(400).json({ error: { message: 'Choose a valid agent.' } });
  }
  const property = createPropertyRecord(data, {
    status: data.status,
    featured: data.featured,
    signature: data.signature,
    agentId: data.agentId,
    submittedBy: req.user.id,
    rejectionReason: data.rejectionReason,
  });
  res.status(201).json({ data: property });
});

router.patch('/properties/:id', (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!get('SELECT id FROM properties WHERE id = ?', [id])) {
    return res.status(404).json({ error: { message: 'This property could not be found.' } });
  }
  const data = adminPropertySchema.parse(req.body);
  if (!categoryExists(data.category)) {
    return res.status(400).json({ error: { message: 'Choose a valid property category.' } });
  }
  const property = updatePropertyRecord(id, data, {
    status: data.status,
    featured: data.featured,
    signature: data.signature,
    agentId: data.agentId,
    rejectionReason: data.rejectionReason,
  });
  res.json({ data: property });
});

router.patch('/properties/:id/status', (req, res) => {
  const id = parsePositiveInt(req.params.id);
  const { status, rejectionReason } = req.body;
  if (!['pending', 'approved', 'rejected', 'archived'].includes(status)) {
    return res.status(400).json({ error: { message: 'Choose a valid property status.' } });
  }
  if (!get('SELECT id FROM properties WHERE id = ?', [id])) {
    return res.status(404).json({ error: { message: 'This property could not be found.' } });
  }
  run(
    `UPDATE properties SET status = ?, rejection_reason = ?,
      published_at = CASE WHEN ? = 'approved' THEN COALESCE(published_at, datetime('now')) ELSE published_at END,
      updated_at = datetime('now') WHERE id = ?`,
    [status, rejectionReason || null, status, id],
  );
  res.json({ data: { message: `Listing ${status}.` } });
});

router.patch('/properties/:id/featured', (req, res) => {
  const id = parsePositiveInt(req.params.id);
  const featured = req.body.featured ? 1 : 0;
  const signature = req.body.signature ? 1 : 0;
  const result = run('UPDATE properties SET featured = ?, signature = ? WHERE id = ?', [
    featured,
    signature,
    id,
  ]);
  if (!result.changes) {
    return res.status(404).json({ error: { message: 'This property could not be found.' } });
  }
  res.json({ data: { featured: Boolean(featured), signature: Boolean(signature) } });
});

router.delete('/properties/:id', (req, res) => {
  const result = run('DELETE FROM properties WHERE id = ?', [Number(req.params.id)]);
  if (!result.changes) {
    return res.status(404).json({ error: { message: 'This property could not be found.' } });
  }
  res.json({ data: { message: 'Property deleted.' } });
});

router.get('/users', (req, res) => {
  const q = req.query.q ? `%${String(req.query.q).slice(0, 100)}%` : null;
  const rows = all(
    `SELECT u.*,
       (SELECT COUNT(*) FROM properties p WHERE p.submitted_by = u.id OR p.agent_id = u.id) AS property_count,
       (SELECT COUNT(*) FROM enquiries e WHERE e.agent_id = u.id) AS enquiry_count
     FROM users u
     ${q ? 'WHERE u.name LIKE ? OR u.email LIKE ?' : ''}
     ORDER BY CASE u.role WHEN 'admin' THEN 0 WHEN 'agent' THEN 1 ELSE 2 END, u.created_at DESC`,
    q ? [q, q] : [],
  );
  res.json({
    data: rows.map((row) => ({
      ...serializeUser(row),
      propertyCount: row.property_count,
      enquiryCount: row.enquiry_count,
    })),
  });
});

router.post('/users', async (req, res) => {
  const { name, email, password, role = 'agent', phone, title, bio, specialization, location, avatarUrl } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: { message: 'Name, email and password are required.' } });
  }
  if (!['user', 'agent', 'admin'].includes(role)) {
    return res.status(400).json({ error: { message: 'Choose a valid role.' } });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: { message: 'The password must be at least 8 characters.' } });
  }
  if (get('SELECT id FROM users WHERE email = ?', [String(email).toLowerCase()])) {
    return res.status(409).json({ error: { message: 'A user with that email already exists.' } });
  }
  const hash = await bcrypt.hash(String(password), 12);
  const result = run(
    `INSERT INTO users (name, email, password_hash, role, phone, avatar_url, title, bio, specialization, location)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(name).trim(),
      String(email).toLowerCase().trim(),
      hash,
      role,
      phone || null,
      avatarUrl || null,
      title || null,
      bio || null,
      specialization || null,
      location || null,
    ],
  );
  res.status(201).json({
    data: { id: Number(result.lastInsertRowid), name, email, role },
  });
});

router.patch('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = get('SELECT * FROM users WHERE id = ?', [id]);
  if (!user) return res.status(404).json({ error: { message: 'User not found.' } });
  const role = req.body.role ?? user.role;
  if (!['user', 'agent', 'admin'].includes(role)) {
    return res.status(400).json({ error: { message: 'Choose a valid role.' } });
  }
  if (user.id === req.user.id && role !== 'admin') {
    return res.status(400).json({ error: { message: 'You cannot remove your own administrator access.' } });
  }
  run(
    `UPDATE users SET name = ?, role = ?, phone = ?, avatar_url = ?, title = ?, bio = ?, specialization = ?, location = ?,
      updated_at = datetime('now') WHERE id = ?`,
    [
      req.body.name || user.name,
      role,
      req.body.phone ?? user.phone,
      req.body.avatarUrl ?? user.avatar_url,
      req.body.title ?? user.title,
      req.body.bio ?? user.bio,
      req.body.specialization ?? user.specialization,
      req.body.location ?? user.location,
      id,
    ],
  );
  res.json({ data: { message: 'User updated.' } });
});

router.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) {
    return res.status(400).json({ error: { message: 'You cannot delete your own account.' } });
  }
  const user = get('SELECT id FROM users WHERE id = ?', [id]);
  if (!user) return res.status(404).json({ error: { message: 'User not found.' } });
  run('DELETE FROM users WHERE id = ?', [id]);
  res.json({ data: { message: 'User removed.' } });
});

router.get('/enquiries', (req, res) => {
  const conditions = [];
  const params = [];
  if (req.query.status && ['new', 'contacted', 'closed'].includes(req.query.status)) {
    conditions.push('e.status = ?');
    params.push(req.query.status);
  }
  const rows = all(
    `SELECT e.*, p.title AS property_title, p.slug AS property_slug,
       a.name AS agent_name, u.name AS account_name
     FROM enquiries e
     LEFT JOIN properties p ON p.id = e.property_id
     LEFT JOIN users a ON a.id = e.agent_id
     LEFT JOIN users u ON u.id = e.user_id
     ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
     ORDER BY CASE e.status WHEN 'new' THEN 0 WHEN 'contacted' THEN 1 ELSE 2 END, e.created_at DESC`,
    params,
  );
  res.json({
    data: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      message: row.message,
      type: row.type,
      status: row.status,
      createdAt: row.created_at,
      accountName: row.account_name,
      agentName: row.agent_name,
      property: row.property_title ? { title: row.property_title, slug: row.property_slug } : null,
    })),
  });
});

router.patch('/enquiries/:id', (req, res) => {
  const { status } = req.body;
  if (!['new', 'contacted', 'closed'].includes(status)) {
    return res.status(400).json({ error: { message: 'Choose a valid enquiry status.' } });
  }
  const result = run('UPDATE enquiries SET status = ? WHERE id = ?', [status, Number(req.params.id)]);
  if (!result.changes) return res.status(404).json({ error: { message: 'Enquiry not found.' } });
  res.json({ data: { message: 'Enquiry updated.' } });
});

router.get('/viewings', (_req, res) => {
  const rows = all(
    `SELECT v.*, p.title AS property_title, p.slug AS property_slug,
       a.name AS agent_name, u.name AS account_name
     FROM viewings v
     JOIN properties p ON p.id = v.property_id
     LEFT JOIN users a ON a.id = v.agent_id
     LEFT JOIN users u ON u.id = v.user_id
     ORDER BY CASE v.status WHEN 'pending' THEN 0 WHEN 'confirmed' THEN 1 ELSE 2 END,
       v.preferred_date ASC, v.preferred_time ASC`,
  );
  res.json({
    data: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      preferredDate: row.preferred_date,
      preferredTime: row.preferred_time,
      notes: row.notes,
      status: row.status,
      createdAt: row.created_at,
      agentName: row.agent_name,
      accountName: row.account_name,
      property: { title: row.property_title, slug: row.property_slug },
    })),
  });
});

router.patch('/viewings/:id', (req, res) => {
  const { status } = req.body;
  if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: { message: 'Choose a valid viewing status.' } });
  }
  const result = run('UPDATE viewings SET status = ? WHERE id = ?', [status, Number(req.params.id)]);
  if (!result.changes) return res.status(404).json({ error: { message: 'Viewing not found.' } });
  res.json({ data: { message: 'Viewing updated.' } });
});

router.get('/categories', (_req, res) => {
  const rows = all(
    `SELECT c.*, (SELECT COUNT(*) FROM properties p WHERE p.category = c.name) AS property_count
     FROM categories c ORDER BY c.sort_order ASC, c.name ASC`,
  );
  res.json({ data: rows });
});

router.post('/categories', (req, res) => {
  const data = categorySchema.parse(req.body);
  const slug = slugify(data.name);
  if (get('SELECT id FROM categories WHERE name = ? OR slug = ?', [data.name, slug])) {
    return res.status(409).json({ error: { message: 'That category already exists.' } });
  }
  const result = run(
    'INSERT INTO categories (name, slug, description, sort_order) VALUES (?, ?, ?, ?)',
    [data.name, slug, data.description || null, data.sortOrder],
  );
  res.status(201).json({ data: { id: Number(result.lastInsertRowid), name: data.name, slug } });
});

router.patch('/categories/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = get('SELECT * FROM categories WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: { message: 'Category not found.' } });
  const data = categorySchema.parse(req.body);
  const slug = slugify(data.name);
  run('UPDATE categories SET name = ?, slug = ?, description = ?, sort_order = ? WHERE id = ?', [
    data.name,
    slug,
    data.description || null,
    data.sortOrder,
    id,
  ]);
  if (existing.name !== data.name) {
    run('UPDATE properties SET category = ? WHERE category = ?', [data.name, existing.name]);
  }
  res.json({ data: { message: 'Category updated.' } });
});

router.delete('/categories/:id', (req, res) => {
  const category = get('SELECT * FROM categories WHERE id = ?', [Number(req.params.id)]);
  if (!category) return res.status(404).json({ error: { message: 'Category not found.' } });
  const inUse = get('SELECT COUNT(*) AS count FROM properties WHERE category = ?', [category.name]);
  if (inUse.count > 0) {
    return res.status(400).json({
      error: { message: 'This category is in use. Reassign its properties before deleting it.' },
    });
  }
  run('DELETE FROM categories WHERE id = ?', [category.id]);
  res.json({ data: { message: 'Category deleted.' } });
});

router.get('/newsletter', (_req, res) => {
  res.json({
    data: all('SELECT id, email, created_at AS createdAt FROM newsletter_subscribers ORDER BY created_at DESC'),
  });
});

router.get('/properties/:id', (req, res) => {
  const property = fetchPropertyBy('WHERE p.id = ?', [Number(req.params.id)]);
  if (!property) return res.status(404).json({ error: { message: 'Property not found.' } });
  const contact = get('SELECT contact_name, contact_email, contact_phone FROM properties WHERE id = ?', [
    property.id,
  ]);
  res.json({
    data: {
      ...property,
      contact: contact
        ? { name: contact.contact_name, email: contact.contact_email, phone: contact.contact_phone }
        : null,
    },
  });
});

export default router;
