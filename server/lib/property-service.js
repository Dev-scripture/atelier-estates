import { get, run, transaction } from '../db.js';
import { uniqueSlug } from './helpers.js';

export function categoryExists(name) {
  return Boolean(get('SELECT id FROM categories WHERE name = ?', [name]));
}

export function replaceImages(propertyId, images, title) {
  run('DELETE FROM property_images WHERE property_id = ?', [propertyId]);
  const insert = `INSERT INTO property_images (property_id, url, alt, sort_order) VALUES (?, ?, ?, ?)`;
  images.forEach((url, index) => {
    const alt = typeof url === 'object' ? url.alt : `${title} — photograph ${index + 1}`;
    const source = typeof url === 'object' ? url.url : url;
    run(insert, [propertyId, source, alt || title, index + 1]);
  });
}

export function createPropertyRecord(data, options = {}) {
  return transaction(() => {
    const slug = uniqueSlug(options.slug || data.title, 'properties');
    const status = options.status || 'pending';
    const result = run(
      `INSERT INTO properties
        (slug, title, description, address, city, country, latitude, longitude, category, listing_type,
         price, currency, bedrooms, bathrooms, area_sqm, year_built, features, amenities, status, featured,
         signature, agent_id, submitted_by, contact_name, contact_email, contact_phone, rejection_reason,
         published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        data.title,
        data.description,
        data.address,
        data.city,
        data.country,
        data.latitude ?? null,
        data.longitude ?? null,
        data.category,
        data.listingType,
        data.price,
        data.bedrooms,
        data.bathrooms,
        data.areaSqm,
        data.yearBuilt ?? null,
        JSON.stringify(data.features || []),
        JSON.stringify(data.amenities || []),
        status,
        options.featured ? 1 : 0,
        options.signature ? 1 : 0,
        options.agentId ?? data.agentId ?? null,
        options.submittedBy ?? null,
        data.contactName || null,
        data.contactEmail || null,
        data.contactPhone || null,
        options.rejectionReason || null,
        status === 'approved' ? new Date().toISOString() : null,
      ],
    );
    const propertyId = Number(result.lastInsertRowid);
    replaceImages(propertyId, data.images, data.title);
    return get('SELECT * FROM properties WHERE id = ?', [propertyId]);
  });
}

export function updatePropertyRecord(id, data, options = {}) {
  return transaction(() => {
    const existing = get('SELECT * FROM properties WHERE id = ?', [id]);
    if (!existing) return null;
    const status = options.status || existing.status;
    run(
      `UPDATE properties SET
        title = ?, description = ?, address = ?, city = ?, country = ?, latitude = ?, longitude = ?,
        category = ?, listing_type = ?, price = ?, bedrooms = ?, bathrooms = ?, area_sqm = ?, year_built = ?,
        features = ?, amenities = ?, status = ?, featured = ?, signature = ?, agent_id = ?,
        contact_name = ?, contact_email = ?, contact_phone = ?, rejection_reason = ?,
        published_at = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        data.title,
        data.description,
        data.address,
        data.city,
        data.country,
        data.latitude ?? null,
        data.longitude ?? null,
        data.category,
        data.listingType,
        data.price,
        data.bedrooms,
        data.bathrooms,
        data.areaSqm,
        data.yearBuilt ?? null,
        JSON.stringify(data.features || []),
        JSON.stringify(data.amenities || []),
        status,
        options.featured ?? existing.featured,
        options.signature ?? existing.signature,
        options.agentId ?? data.agentId ?? existing.agent_id,
        data.contactName || null,
        data.contactEmail || null,
        data.contactPhone || null,
        options.rejectionReason ?? existing.rejection_reason,
        status === 'approved' ? existing.published_at || new Date().toISOString() : existing.published_at,
        id,
      ],
    );
    if (data.images?.length) replaceImages(id, data.images, data.title);
    return get('SELECT * FROM properties WHERE id = ?', [id]);
  });
}
