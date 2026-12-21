import { all, get } from '../db.js';

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 90);
}

export function safeJson(value, fallback = []) {
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function serializeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    title: row.title,
    bio: row.bio,
    specialization: row.specialization,
    location: row.location,
    createdAt: row.created_at,
  };
}

export function serializeAgent(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    title: row.title,
    email: row.email,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    specialization: row.specialization,
    location: row.location,
    propertyCount: row.property_count ?? undefined,
  };
}

export function serializeProperty(row, images = []) {
  if (!row) return null;
  const agent = row.agent_name
    ? {
        id: row.agent_id,
        name: row.agent_name,
        title: row.agent_title,
        email: row.agent_email,
        phone: row.agent_phone,
        avatarUrl: row.agent_avatar,
        specialization: row.agent_specialization,
      }
    : null;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    address: row.address,
    city: row.city,
    country: row.country,
    location: `${row.city}, ${row.country}`,
    latitude: row.latitude,
    longitude: row.longitude,
    category: row.category,
    listingType: row.listing_type,
    price: row.price,
    currency: row.currency,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqm: row.area_sqm,
    yearBuilt: row.year_built,
    features: safeJson(row.features),
    amenities: safeJson(row.amenities),
    status: row.status,
    featured: Boolean(row.featured),
    signature: Boolean(row.signature),
    agent,
    submittedBy: row.submitted_by,
    rejectionReason: row.rejection_reason,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
    images,
  };
}

const propertySelect = `
  SELECT p.*,
    u.name AS agent_name, u.title AS agent_title, u.email AS agent_email,
    u.phone AS agent_phone, u.avatar_url AS agent_avatar,
    u.specialization AS agent_specialization
  FROM properties p
  LEFT JOIN users u ON u.id = p.agent_id
`;

export function fetchProperties(
  where = '',
  params = [],
  order = 'p.featured DESC, p.created_at DESC',
  orderParams = [],
) {
  const rows = all(`${propertySelect} ${where} ORDER BY ${order}`, [...params, ...orderParams]);
  return hydrateProperties(rows);
}

export function fetchPropertyBy(where, params = []) {
  const row = get(`${propertySelect} ${where}`, params);
  if (!row) return null;
  return hydrateProperties([row])[0];
}

export function hydrateProperties(rows) {
  if (!rows.length) return [];
  const ids = rows.map((row) => row.id);
  const placeholders = ids.map(() => '?').join(',');
  const images = all(
    `SELECT property_id, url, alt, sort_order FROM property_images
     WHERE property_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
    ids,
  );
  const byProperty = new Map();
  for (const image of images) {
    if (!byProperty.has(image.property_id)) byProperty.set(image.property_id, []);
    byProperty.get(image.property_id).push({ url: image.url, alt: image.alt });
  }
  return rows.map((row) => serializeProperty(row, byProperty.get(row.id) || []));
}

export function parsePositiveInt(value, fallback = null) {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(value || '').trim());
}

export function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function uniqueSlug(base, table, id = null) {
  let slug = slugify(base);
  if (!slug) slug = `property-${Date.now()}`;
  let candidate = slug;
  let counter = 2;
  while (true) {
    const row = id
      ? get(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`, [candidate, id])
      : get(`SELECT id FROM ${table} WHERE slug = ?`, [candidate]);
    if (!row) return candidate;
    candidate = `${slug}-${counter++}`;
  }
}
