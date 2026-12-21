import fs from 'node:fs';
import path from 'node:path';
import { get } from '../db.js';

let cachedTemplate = null;
let cachedPath = null;

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function summary(value = '', length = 158) {
  const clean = String(value).replace(/\s+/g, ' ').trim();
  return clean.length > length ? `${clean.slice(0, length - 1).trim()}…` : clean;
}

function siteUrl() {
  return (process.env.SITE_URL || 'https://atelierestates.com').replace(/\/$/, '');
}

function absolute(image) {
  if (!image) return `${siteUrl()}/images/og-atelier.jpg`;
  if (/^https?:\/\//.test(image)) return image;
  return `${siteUrl()}${image}`;
}

function readTemplate() {
  const file = path.resolve('dist/index.html');
  if (!fs.existsSync(file)) return null;
  if (cachedPath !== file || !cachedTemplate) {
    cachedTemplate = fs.readFileSync(file, 'utf8');
    cachedPath = file;
  }
  return cachedTemplate;
}

function replaceMeta(html, meta) {
  const title = meta.title
    ? `${meta.title} — ATELIER ESTATES`
    : 'ATELIER ESTATES — Exceptional Properties. Extraordinary Living.';
  const description = summary(
    meta.description ||
      'An international luxury real estate practice representing exceptional homes, architectural masterpieces and private estates.',
  );
  const image = absolute(meta.image);
  const url = `${siteUrl()}${meta.path || '/'}`;

  let output = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtml(description)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtml(title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtml(description)}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtml(image)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtml(url)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${meta.noindex ? 'noindex, nofollow' : 'index, follow'}" />`,
    );

  const headExtras = [`<link rel="canonical" href="${escapeHtml(url)}" />`].join('\n    ');

  output = output.replace('</head>', `    ${headExtras}\n  </head>`);
  return { html: output, title, description };
}

function metaForPath(requestPath) {
  if (requestPath === '/' || requestPath === '') {
    return {
      path: '/',
      title: 'Exceptional Properties. Extraordinary Living.',
      description:
        'Discover exceptional homes, extraordinary architecture and remarkable places to call your own. Luxury property in London, Dubai, New York, Paris, Lagos, Abuja, Cape Town and Monaco.',
      image: '/images/og-atelier.jpg',
    };
  }

  if (requestPath === '/properties') {
    return {
      path: requestPath,
      title: 'The Property Collection',
      description:
        'Browse houses, apartments, penthouses and private estates of architectural distinction, selected by ATELIER ESTATES.',
      image: '/images/editorial/signature.webp',
    };
  }

  const propertyMatch = requestPath.match(/^\/properties\/([^/]+)$/);
  if (propertyMatch) {
    const row = get(
      `SELECT p.title, p.description, p.city, p.country, p.price, p.listing_type,
         (SELECT url FROM property_images WHERE property_id = p.id ORDER BY sort_order LIMIT 1) AS image
       FROM properties p WHERE p.slug = ? AND p.status = 'approved'`,
      [propertyMatch[1]],
    );
    if (row) {
      const price = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(row.price);
      return {
        path: requestPath,
        title: `${row.title}, ${row.city}`,
        description: `${row.title} — ${row.city}, ${row.country}. ${price}${row.listing_type === 'rent' ? ' per month' : ''}. ${row.description}`,
        image: row.image,
      };
    }
    return { path: requestPath, title: 'Residence not found', noindex: true };
  }

  if (requestPath === '/agents') {
    return {
      path: requestPath,
      title: 'Our advisors',
      description:
        'Meet the ATELIER ESTATES advisors — specialists in prime central London, architectural houses, West Africa, the Mediterranean and the Cape.',
      image: '/images/editorial/about-detail.webp',
    };
  }

  const agentMatch = requestPath.match(/^\/agents\/(\d+)$/);
  if (agentMatch) {
    const row = get(
      "SELECT name, title, bio, avatar_url FROM users WHERE id = ? AND role = 'agent'",
      [Number(agentMatch[1])],
    );
    if (row) {
      return {
        path: requestPath,
        title: `${row.name}, ${row.title}`,
        description: row.bio,
        image: row.avatar_url,
      };
    }
    return { path: requestPath, title: 'Advisor not found', noindex: true };
  }

  if (requestPath === '/developments') {
    return {
      path: requestPath,
      title: 'Developments',
      description:
        'Explore new architectural developments represented by ATELIER ESTATES in London, Dubai and New York.',
      image: '/images/developments/the-observatory.webp',
    };
  }

  const developmentMatch = requestPath.match(/^\/developments\/([^/]+)$/);
  if (developmentMatch) {
    const row = get(
      'SELECT name, city, country, description, image_url FROM developments WHERE slug = ?',
      [developmentMatch[1]],
    );
    if (row) {
      return {
        path: requestPath,
        title: `${row.name}, ${row.city}`,
        description: `${row.name} — ${row.city}, ${row.country}. ${row.description}`,
        image: row.image_url,
      };
    }
    return { path: requestPath, title: 'Development not found', noindex: true };
  }

  const staticPages = {
    '/about': {
      title: 'About the practice',
      description:
        'ATELIER ESTATES is an international real estate practice built on architectural judgement, discretion and a long view of value.',
      image: '/images/editorial/about-hero.webp',
    },
    '/contact': {
      title: 'Contact',
      description:
        'Contact ATELIER ESTATES in London, Dubai, New York, Lagos, Cape Town and Monaco.',
      image: '/images/editorial/experience.webp',
    },
    '/sell': {
      title: 'List your property',
      description:
        'Entrust ATELIER ESTATES with the sale or rental of your exceptional property. Every submission is reviewed by an editor.',
      image: '/images/editorial/experience.webp',
    },
    '/privacy': {
      title: 'Privacy policy',
      description: 'How ATELIER ESTATES collects, uses and protects personal information.',
    },
    '/terms': {
      title: 'Terms & conditions',
      description: 'Terms and conditions for using the ATELIER ESTATES website and services.',
    },
    '/credits': {
      title: 'Photography credits',
      description: 'Photography and image licensing credits for the ATELIER ESTATES demonstration website.',
    },
  };

  if (staticPages[requestPath]) {
    return { path: requestPath, ...staticPages[requestPath] };
  }

  if (
    ['/sign-in', '/register', '/forgot-password', '/reset-password', '/profile', '/admin'].some(
      (prefix) => requestPath === prefix || requestPath.startsWith(`${prefix}/`),
    )
  ) {
    return {
      path: requestPath,
      title: requestPath.startsWith('/admin') ? 'Studio' : 'Your account',
      description: 'Private access to ATELIER ESTATES.',
      noindex: true,
    };
  }

  return {
    path: requestPath,
    title: 'Page not found',
    description: 'The page you requested could not be found.',
    noindex: true,
  };
}

export function serveAppShell(req, res, next) {
  if (req.path.startsWith('/uploads') || req.path.startsWith('/api')) return next();
  const template = readTemplate();
  if (!template) return next();

  const meta = metaForPath(req.path);
  const { html } = replaceMeta(template, meta);
  const status = meta.title === 'Page not found' ? 404 : 200;
  res.status(status).type('html').send(html);
  return undefined;
}

export { metaForPath };
