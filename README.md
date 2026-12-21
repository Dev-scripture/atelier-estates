# ATELIER ESTATES

**Exceptional Properties. Extraordinary Living.**

[![CI](https://github.com/Dev-scripture/atelier-estates/actions/workflows/ci.yml/badge.svg)](https://github.com/Dev-scripture/atelier-estates/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-171A18?logo=react)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-5-203B32?logo=express)](https://expressjs.com)
[![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-B79A70?logo=sqlite)](https://nodejs.org/api/sqlite.html)

**[Live static preview →](https://dev-scripture.github.io/atelier-estates/)**

> The GitHub Pages preview is a read-only demo of the collection. Accounts, enquiries, uploads and the admin studio require the Node API. Run the full application locally with the quick-start below, or connect a hosted API.

A complete full-stack luxury real estate marketplace: editorial front end, Express API, SQLite database, secure authentication, property submissions with editorial approval, favourites, enquiries, viewing appointments, interactive maps and a protected administrative studio.

The visual direction is deliberately restrained: warm ivory, deep forest, charcoal and champagne; Cormorant Garamond and Manrope; architectural photography; generous whitespace; measured motion.

![ATELIER ESTATES homepage](docs/atelier-home.jpg)

| Property detail | Admin studio |
| --- | --- |
| ![Property detail](docs/atelier-property.jpg) | ![Admin studio](docs/atelier-studio.jpg) |

---

## Stack

| Layer | Choice |
| --- | --- |
| Front end | React 19, Vite 7, React Router 7, custom CSS, GSAP + ScrollTrigger |
| Back end | Node.js 22+, Express 5 |
| Database | SQLite through Node's built-in `node:sqlite` (`DatabaseSync`) |
| Auth | JWT in an HTTP-only cookie, bcrypt password hashing, role-based access control |
| Maps | Leaflet + React Leaflet with OpenStreetMap tiles (no API key required) |
| Images | Local uploads by default; optional Cloudinary storage via environment variables |
| Email | Optional Resend integration for password reset emails; development reset link fallback |
| Tests | Node test runner + Supertest API integration suite; Puppeteer used for browser QA during development |

---

## Quick start

Requirements: Node.js 24+ (tested on 24.22), npm 10+.

```bash
cd atelier-estates
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run seed
npm run dev
```

- Front end: http://localhost:5173
- API: http://localhost:4100
- Health check: http://localhost:4100/api/health

The Vite dev server proxies `/api` and `/uploads` to the API. The API port is `4100` rather than `4000` because the host environment may already use `4000`.

### GitHub Pages preview

The repository includes `.github/workflows/deploy-pages.yml`, which builds the static front end for `https://dev-scripture.github.io/atelier-estates/` and deploys it to GitHub Pages.

That build sets `VITE_DEMO_MODE=true`, so the site uses a bundled read-only snapshot of the collection for browsing. Accounts, enquiries, viewing requests, uploads, newsletter signup and the admin studio are deliberately disabled there because GitHub Pages cannot run Express or SQLite. The static preview shows a clear notice and links back to this README.

To reproduce the GitHub Pages build locally:

```bash
GITHUB_PAGES=true VITE_DEMO_MODE=true npm run build
cp dist/index.html dist/404.html
```

On Windows PowerShell:

```powershell
$env:GITHUB_PAGES="true"; $env:VITE_DEMO_MODE="true"; npm run build
Copy-Item dist\index.html dist\404.html
```

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Client | `demo@atelierestates.com` | `Atelier!Demo2026` |
| Administrator | `admin@atelierestates.com` | `Atelier!Admin2026` |
| Advisor | `isabella@atelierestates.com` | `Agent!2026` |

Advisor accounts exist for all six advisors; the seed prints the addresses. The sign-in page exposes the client and administrator demo buttons in development only.

To reset the database to the original editorial collection:

```bash
npm run seed -- --force
```

---

## What is implemented

### Public experience

- Cinematic homepage with GSAP text and image reveals, working property search, featured collection, eight location cards, editorial brand story, interactive Signature Collection, property experience section, developments, testimonial carousel, newsletter signup and a full footer.
- Property collection at `/properties` with URL-driven filters: search, location, buy/rent, category, min/max price, bedrooms, bathrooms, min/max area, sorting, grid/list view, map view and pagination.
- Interactive Leaflet map with custom champagne markers and a property preview card.
- Individual property pages at `/properties/:slug` with a mosaic gallery, keyboard-accessible lightbox, full description, features, amenities, location map, agent card, similar residences, save/share, enquiry form and viewing scheduler.
- Agents directory and individual advisor profiles with portfolios and contact forms.
- Developments directory and detail pages with completion status, availability, starting price, progress and brochure enquiry.
- About, Contact, Privacy, Terms, Photography Credits and a designed 404 page.
- Newsletter subscription and general enquiries are persisted in SQLite.

### Accounts

- Register, sign in, sign out, edit profile, change password.
- Forgot/reset password with hashed, single-use, expiring reset tokens.
- Saved properties, enquiry history and viewing appointments in the account area.
- Secure session cookie (`httpOnly`, `sameSite=lax`, `secure` in production), bcrypt hashing and rate limiting.

### Sell / list a property

- Authenticated, three-step submission form at `/sell`.
- Property details, address, coordinates, size, features, amenities, contact information and up to ten photographs.
- Images are uploaded through the API; local disk by default, Cloudinary when configured.
- Every submission enters `pending` status and is invisible to the public until an administrator approves it.
- The submitter can preview a pending listing and see its status.

### Admin studio

Protected at `/admin` by server-side `admin` role checks and a protected client route.

- Overview: portfolio value, live/pending counts, users, enquiries, viewings, six-month activity chart, category distribution, review queue and recent correspondence.
- Properties: search/filter, create, edit, delete, approve/reject, feature and Signature Collection flags.
- Users & agents: create users/advisors, edit profiles, change roles, remove accounts.
- Enquiries: filter and update status (`new`, `contacted`, `closed`).
- Viewings: confirm, cancel or reopen appointments.
- Categories: create, edit and delete categories with in-use protection.

---

## Project structure

```
atelier-estates/
├── server/
│   ├── app.js                 Express application and security middleware
│   ├── index.js               HTTP server
│   ├── db.js                  SQLite schema and query helpers
│   ├── seed.js                Editorial seed data
│   ├── lib/
│   │   ├── auth.js            JWT/session middleware
│   │   ├── helpers.js         Serializers and slug utilities
│   │   ├── property-service.js
│   │   ├── schemas.js         Zod request validation
│   │   └── seo.js             Server-injected page metadata for crawlers
│   └── routes/                auth, properties, favourites, enquiries,
│                              agents, developments, locations, newsletter,
│                              uploads, admin
├── src/
│   ├── components/            Layout, header, footer, cards, forms, map,
│   │                          gallery, lightbox, SEO, motion helpers
│   ├── context/               Auth and toast providers
│   ├── pages/                 Public pages and admin studio
│   ├── lib/                   API client and formatting helpers
│   └── styles/                base, layout, components, pages, admin
├── public/images/             Optimised local photography
├── uploads/                   Local user-uploaded images (gitignored)
├── data/                      SQLite database (gitignored)
└── tests/api.test.js          API integration tests
```

---

## Environment variables

Copy `.env.example` to `.env` and set:

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | API port, default `4100` |
| `NODE_ENV` | No | `development` or `production` |
| `CLIENT_ORIGIN` | Yes in production | Allowed browser origin |
| `SITE_URL` | Yes in production | Public site URL for canonical/OG metadata |
| `JWT_SECRET` | Yes | Long random signing secret |
| `DATABASE_PATH` | No | SQLite file path, default `data/atelier.db` |
| `VITE_DEMO_MODE` | No | `true` for the read-only GitHub Pages build |
| `GITHUB_PAGES` | No | `true` to build with the `/atelier-estates/` base path |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seed only | Bootstrap administrator |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | No | Store uploads in Cloudinary instead of local disk |
| `RESEND_API_KEY` / `EMAIL_FROM` | No | Send real password-reset emails |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Map

The map uses OpenStreetMap tiles via Leaflet and needs no API key. Attribution is displayed. To use a hosted Mapbox style, replace the `TileLayer` URL in `src/components/MapView.jsx` and keep the token server-side or in a build-time `VITE_` variable; never commit a secret token.

### Image storage

Local uploads live in `uploads/` and are served at `/uploads/...`. In production, mount that folder on persistent storage. To use Cloudinary, set the three Cloudinary variables; new uploads will be stored there and their secure URLs saved in SQLite. Existing local seed images remain under `public/images`.

### Password reset email

Set `RESEND_API_KEY` and `EMAIL_FROM` for real email delivery. Without it, the API returns a development-only `devResetUrl` and the forgot-password screen displays a secure link. In production no reset token is returned to the browser.

---

## API overview

All responses are JSON. Errors use:

```json
{ "error": { "message": "Human-readable message" } }
```

Public:

```
GET    /api/health
GET    /api/properties
GET    /api/properties/:slug
GET    /api/properties/:slug/similar
GET    /api/locations
GET    /api/agents
GET    /api/agents/:id
GET    /api/developments
GET    /api/developments/:slug
POST   /api/newsletter
POST   /api/enquiries
POST   /api/viewings
```

Authenticated:

```
POST   /api/auth/register | login | logout | forgot-password | reset-password
GET    /api/auth/me
PATCH  /api/auth/profile
POST   /api/auth/change-password
GET    /api/favourites
POST   /api/favourites/:propertyId
DELETE /api/favourites/:propertyId
POST   /api/uploads
POST   /api/properties
GET    /api/properties/mine
PATCH  /api/properties/:id
DELETE /api/properties/:id
GET    /api/enquiries/mine
GET    /api/viewings/mine
PATCH  /api/viewings/:id/cancel
```

Administrator:

```
GET    /api/admin/stats
GET    /api/admin/properties
GET    /api/admin/properties/:id
POST   /api/admin/properties
PATCH  /api/admin/properties/:id
PATCH  /api/admin/properties/:id/status
PATCH  /api/admin/properties/:id/featured
DELETE /api/admin/properties/:id
GET    /api/admin/users
POST   /api/admin/users
PATCH  /api/admin/users/:id
DELETE /api/admin/users/:id
GET    /api/admin/enquiries
PATCH  /api/admin/enquiries/:id
GET    /api/admin/viewings
PATCH  /api/admin/viewings/:id
GET    /api/admin/categories
POST   /api/admin/categories
PATCH  /api/admin/categories/:id
DELETE /api/admin/categories/:id
GET    /api/admin/newsletter
```

---

## Security and SEO

- Helmet CSP, HSTS in production, no sniffing, frame denial.
- Same-origin check on state-changing requests.
- Zod validation on all write payloads; parameterised SQL throughout.
- bcrypt (cost 12), JWT with issuer/audience, HTTP-only cookie.
- Role middleware on every admin route; client routes are additionally guarded.
- Auth and form rate limits.
- Upload MIME and size restrictions.
- Semantic landmarks, skip link, accessible labels, keyboard lightbox and modal controls, reduced-motion support.
- SEO-friendly URLs, per-page titles/descriptions/OG metadata, canonical URLs, `robots.txt`, `sitemap.xml`, lazy loading and local optimised WebP images.
- In production, `server/lib/seo.js` injects page-specific metadata into the built HTML shell for crawlers and social previews.

---

## Testing

```bash
npm test          # API integration suite (Node test runner + Supertest)
npm run build     # Production front-end build
```

The API suite covers health, public collection/filtering, property detail, agents, registration, authentication, favourites, enquiries, viewings, uploads, pending submissions, password reset, admin access control, approval, users, agents, enquiries, viewings, categories and newsletter. It cleans up its temporary records.

Browser verification was performed with Chrome/Puppeteer during development across desktop and mobile: homepage, search, filters, map markers, gallery/lightbox, authentication, favourites, enquiries, viewings, sell flow, admin approval and admin property creation. The shipped test suite is the API suite above.

---

## Production

```bash
npm install
npm run build
NODE_ENV=production node server/index.js
```

On Windows PowerShell:

```powershell
$env:NODE_ENV="production"; node server/index.js
```

Set `CLIENT_ORIGIN`, `SITE_URL`, `JWT_SECRET`, and ideally Cloudinary and Resend credentials. The Express server serves `dist/`, the API, `/uploads` and the SEO-injected HTML shell.

Recommended deployment notes:

- Persist `data/` and `uploads/` (or use Cloudinary).
- Terminate TLS at the reverse proxy and forward HTTPS.
- Set `NODE_ENV=production` so the session cookie is `secure`.
- Back up the SQLite file, or migrate the schema to PostgreSQL for multi-instance deployment.
- Set a real domain in `SITE_URL`, `public/robots.txt`, `public/sitemap.xml` and `index.html`.

---

## Photography and content

Property names, descriptions, prices, addresses and client narratives are fictional demonstration content. Testimonials are explicitly labelled as illustrative narratives, not verified reviews.

Photography is sourced from Unsplash and Wikimedia Commons under their respective licences and stored locally. See `/credits`, `PHOTOGRAPHY.md` and `public/images` for the complete source notes. The city images for Lagos, Abuja, Cape Town and Monaco are from Wikimedia Commons.

## Licence

This is a demonstration project. Third-party photography and fonts retain their original licences. The application code may be used as a portfolio reference; replace the demo brand, content and imagery before any commercial use.
