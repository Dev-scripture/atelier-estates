import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import app from '../server/app.js';

const unique = Date.now();
const clientEmail = `qa.client.${unique}@example.com`;
const propertyTitle = `QA Courtyard Residence ${unique}`;
let clientAgent;
let adminAgent;
let createdPropertyId;
let createdCategoryId;
let createdUserId;
let uploadedImagePath;

test('health endpoint reports a connected database', async () => {
  const response = await request(app).get('/api/health').expect(200);
  assert.equal(response.body.data.status, 'ok');
  assert.equal(response.body.data.database, 'connected');
});

test('guest session is null and public collection is available', async () => {
  const session = await request(app).get('/api/auth/me').expect(200);
  assert.equal(session.body.data.user, null);

  const properties = await request(app).get('/api/properties?limit=3').expect(200);
  assert.equal(properties.body.data.length, 3);
  assert.ok(properties.body.meta.total >= 12);

  const filtered = await request(app)
    .get('/api/properties?location=dubai&listingType=buy')
    .expect(200);
  assert.ok(filtered.body.data.every((property) => property.city === 'Dubai'));
});

test('property detail, similar and agents endpoints work', async () => {
  const detail = await request(app).get('/api/properties/meridian-house').expect(200);
  assert.equal(detail.body.data.title, 'The Meridian House');
  assert.equal(detail.body.data.images.length, 5);

  const similar = await request(app).get('/api/properties/meridian-house/similar').expect(200);
  assert.ok(Array.isArray(similar.body.data));

  const agents = await request(app).get('/api/agents').expect(200);
  assert.ok(agents.body.data.length >= 6);
  assert.ok(agents.body.data[0].propertyCount >= 1);
});

test('client can register, sign in, save a favourite and enquire', async () => {
  clientAgent = request.agent(app);
  const register = await clientAgent
    .post('/api/auth/register')
    .send({ name: 'QA Client', email: clientEmail, password: 'Atelier!QA2026' })
    .expect(201);
  createdUserId = register.body.data.user.id;
  assert.equal(register.body.data.user.email, clientEmail);

  const me = await clientAgent.get('/api/auth/me').expect(200);
  assert.equal(me.body.data.user.name, 'QA Client');

  await clientAgent.post('/api/favourites/1').expect(201);
  const favourites = await clientAgent.get('/api/favourites').expect(200);
  assert.ok(favourites.body.data.some((property) => property.id === 1));
  await clientAgent.delete('/api/favourites/1').expect(200);

  const enquiry = await clientAgent
    .post('/api/enquiries')
    .send({
      propertyId: 1,
      name: 'QA Client',
      email: clientEmail,
      phone: '+44 7700 900 000',
      message: 'I would like to arrange a private viewing of this residence next week.',
      type: 'property',
    })
    .expect(201);
  assert.ok(enquiry.body.data.id);

  const viewing = await clientAgent
    .post('/api/viewings')
    .send({
      propertyId: 1,
      name: 'QA Client',
      email: clientEmail,
      preferredDate: '2027-06-10',
      preferredTime: '11:00',
      notes: 'Automated QA viewing.',
    })
    .expect(201);
  assert.ok(viewing.body.data.id);

  const mine = await clientAgent.get('/api/viewings/mine').expect(200);
  assert.ok(mine.body.data.some((item) => item.id === viewing.body.data.id));
});

test('client can upload photography and submit a property that waits for approval', async () => {
  const upload = await clientAgent
    .post('/api/uploads')
    .attach('images', path.resolve('public/images/properties/meridian-house/01-900.webp'))
    .expect(201);
  assert.equal(upload.body.data.urls.length, 1);
  const uploadedUrl = upload.body.data.urls[0];
  uploadedImagePath = path.resolve(`.${uploadedUrl}`);
  assert.ok(fs.existsSync(uploadedImagePath));

  const response = await clientAgent
    .post('/api/properties')
    .send({
      title: propertyTitle,
      description:
        'A quiet courtyard residence used by the automated test suite to verify the complete submission and editorial approval workflow.',
      address: '1 QA Square, London',
      city: 'London',
      country: 'United Kingdom',
      latitude: 51.5,
      longitude: -0.12,
      category: 'Contemporary Houses',
      listingType: 'buy',
      price: 3500000,
      bedrooms: 4,
      bathrooms: 3,
      areaSqm: 320,
      yearBuilt: 2020,
      features: ['Courtyard', 'Study'],
      amenities: ['Garden', 'Parking'],
      images: [uploadedUrl],
      contactName: 'QA Client',
      contactEmail: clientEmail,
      contactPhone: '+44 7700 900 000',
    })
    .expect(201);
  createdPropertyId = response.body.data.id;
  assert.equal(response.body.data.status, 'pending');

  const publicList = await request(app).get(`/api/properties?q=${encodeURIComponent(propertyTitle)}`).expect(200);
  assert.equal(publicList.body.meta.total, 0);

  const mine = await clientAgent.get('/api/properties/mine').expect(200);
  assert.ok(mine.body.data.some((property) => property.id === createdPropertyId));
});

test('password reset issues a working single-use token', async () => {
  const forgot = await request(app)
    .post('/api/auth/forgot-password')
    .send({ email: clientEmail })
    .expect(200);
  const resetUrl = forgot.body.data.devResetUrl;
  assert.ok(resetUrl, 'development reset URL should be returned without an email provider');
  const token = new URL(resetUrl).searchParams.get('token');
  assert.ok(token);

  await request(app)
    .post('/api/auth/reset-password')
    .send({ token, password: 'Atelier!Reset2026' })
    .expect(200);

  const agent = request.agent(app);
  await agent
    .post('/api/auth/login')
    .send({ email: clientEmail, password: 'Atelier!Reset2026' })
    .expect(200);

  await request(app)
    .post('/api/auth/reset-password')
    .send({ token, password: 'Atelier!Reset2027' })
    .expect(400);
});

test('ordinary clients cannot access the admin studio', async () => {
  await clientAgent.get('/api/admin/stats').expect(403);
});

test('admin can review listings, manage users and categories', async () => {
  adminAgent = request.agent(app);
  await adminAgent
    .post('/api/auth/login')
    .send({ email: 'admin@atelierestates.com', password: 'Atelier!Admin2026' })
    .expect(200);

  const stats = await adminAgent.get('/api/admin/stats').expect(200);
  assert.ok(stats.body.data.properties.total >= 14);

  const pending = await adminAgent.get('/api/admin/properties?status=pending').expect(200);
  assert.ok(pending.body.data.some((property) => property.id === createdPropertyId));

  await adminAgent
    .patch(`/api/admin/properties/${createdPropertyId}/status`)
    .send({ status: 'approved' })
    .expect(200);

  const publicDetail = await request(app).get(`/api/properties/${propertyTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`).expect(200);
  assert.equal(publicDetail.body.data.status, 'approved');

  const category = await adminAgent
    .post('/api/admin/categories')
    .send({ name: `QA Category ${unique}`, description: 'Temporary test category.' })
    .expect(201);
  createdCategoryId = category.body.data.id;
  await adminAgent.delete(`/api/admin/categories/${createdCategoryId}`).expect(200);

  const users = await adminAgent.get('/api/admin/users').expect(200);
  assert.ok(users.body.data.some((user) => user.id === createdUserId));

  await adminAgent
    .patch(`/api/admin/users/${createdUserId}`)
    .send({ role: 'agent', title: 'QA Advisor', specialization: 'Testing' })
    .expect(200);

  const createdAgent = await adminAgent
    .post('/api/admin/users')
    .send({
      name: 'QA Advisor',
      email: `qa.advisor.${unique}@example.com`,
      password: 'Atelier!Advisor2026',
      role: 'agent',
      title: 'QA Advisor',
      specialization: 'Testing',
      location: 'London',
    })
    .expect(201);
  await adminAgent.delete(`/api/admin/users/${createdAgent.body.data.id}`).expect(200);

  const enquiries = await adminAgent.get('/api/admin/enquiries').expect(200);
  assert.ok(enquiries.body.data.length >= 1);
  await adminAgent
    .patch(`/api/admin/enquiries/${enquiries.body.data[0].id}`)
    .send({ status: 'contacted' })
    .expect(200);

  const viewings = await adminAgent.get('/api/admin/viewings').expect(200);
  assert.ok(viewings.body.data.length >= 1);
  await adminAgent
    .patch(`/api/admin/viewings/${viewings.body.data[0].id}`)
    .send({ status: 'confirmed' })
    .expect(200);

  await request(app)
    .post('/api/newsletter')
    .send({ email: `qa.newsletter.${unique}@example.com` })
    .expect(201);
});

test('cleanup temporary test records', async () => {
  if (createdPropertyId) {
    await adminAgent.delete(`/api/admin/properties/${createdPropertyId}`).expect(200);
  }
  if (createdUserId) {
    await adminAgent.delete(`/api/admin/users/${createdUserId}`).expect(200);
  }
  if (uploadedImagePath && fs.existsSync(uploadedImagePath)) {
    fs.unlinkSync(uploadedImagePath);
  }
  await clientAgent.post('/api/auth/logout').expect(200);
  await adminAgent.post('/api/auth/logout').expect(200);
});
