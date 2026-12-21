import demoData from '../data/demo-data.json';

function unavailable(action) {
  const error = new Error(
    `This GitHub Pages preview is read-only. ${action} needs the Node API — run the full app locally or connect the backend.`,
  );
  error.status = 503;
  return error;
}

function splitPath(rawPath) {
  const [pathname, search = ''] = rawPath.split('?');
  return { pathname, params: new URLSearchParams(search) };
}

function numberParam(params, key, fallback = null) {
  const value = params.get(key);
  if (value === null || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function filterProperties(params) {
  let items = [...demoData.properties];
  const q = (params.get('q') || '').trim().toLowerCase();
  if (q) {
    items = items.filter((property) =>
      [property.title, property.description, property.address, property.city, property.country]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }
  const location = params.get('location');
  if (location) {
    const match = demoData.locations.find(
      (item) => item.slug === location || item.name.toLowerCase() === location.toLowerCase(),
    );
    const city = match?.name || location;
    items = items.filter((property) => property.city.toLowerCase() === city.toLowerCase());
  }
  const listingType = params.get('listingType');
  if (listingType === 'buy' || listingType === 'rent') {
    items = items.filter((property) => property.listingType === listingType);
  }
  const category = params.get('category');
  if (category) items = items.filter((property) => property.category === category);
  const minPrice = numberParam(params, 'minPrice');
  if (minPrice !== null) items = items.filter((property) => property.price >= minPrice);
  const maxPrice = numberParam(params, 'maxPrice');
  if (maxPrice !== null) items = items.filter((property) => property.price <= maxPrice);
  const bedrooms = numberParam(params, 'bedrooms');
  if (bedrooms !== null) items = items.filter((property) => property.bedrooms >= bedrooms);
  const bathrooms = numberParam(params, 'bathrooms');
  if (bathrooms !== null) items = items.filter((property) => property.bathrooms >= bathrooms);
  const minArea = numberParam(params, 'minArea');
  if (minArea !== null) items = items.filter((property) => property.areaSqm >= minArea);
  const maxArea = numberParam(params, 'maxArea');
  if (maxArea !== null) items = items.filter((property) => property.areaSqm <= maxArea);
  if (params.get('featured') === 'true' || params.get('featured') === '1') {
    items = items.filter((property) => property.featured);
  }
  if (params.get('signature') === 'true' || params.get('signature') === '1') {
    items = items.filter((property) => property.signature);
  }
  const exclude = numberParam(params, 'exclude');
  if (exclude !== null) items = items.filter((property) => property.id !== exclude);

  const sort = params.get('sort') || 'featured';
  const sorters = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || Number(b.signature) - Number(a.signature),
    newest: (a, b) => b.id - a.id,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'area-desc': (a, b) => b.areaSqm - a.areaSqm,
  };
  items.sort(sorters[sort] || sorters.featured);

  const page = Math.max(1, numberParam(params, 'page', 1));
  const limit = Math.min(24, Math.max(1, numberParam(params, 'limit', 9)));
  const pages = Math.max(1, Math.ceil(items.length / limit));
  const safePage = Math.min(page, pages);
  return {
    data: items.slice((safePage - 1) * limit, safePage * limit),
    meta: {
      total: items.length,
      page: safePage,
      pages,
      limit,
      sort,
      priceRange: {
        min: Math.min(...demoData.properties.map((property) => property.price)),
        max: Math.max(...demoData.properties.map((property) => property.price)),
      },
    },
  };
}

function withCounts() {
  return demoData.agents.map((agent) => ({
    ...agent,
    propertyCount: demoData.properties.filter((property) => property.agent?.id === agent.id).length,
  }));
}

function locationData() {
  return demoData.locations.map((location) => ({
    ...location,
    propertyCount: demoData.properties.filter((property) => property.city === location.name).length,
  }));
}

export async function demoApi(rawPath) {
  const { pathname, params } = splitPath(rawPath);

  if (pathname === '/api/auth/me') {
    return { data: { user: null, favouriteIds: [] } };
  }
  if (pathname === '/api/auth/logout') {
    return { data: { message: 'Static preview.' } };
  }
  if (pathname === '/api/properties') return filterProperties(params);
  if (pathname === '/api/properties/mine') return { data: [] };
  if (pathname === '/api/favourites') return { data: [] };
  if (pathname === '/api/enquiries/mine' || pathname === '/api/viewings/mine') return { data: [] };

  const similarMatch = pathname.match(/^\/api\/properties\/([^/]+)\/similar$/);
  if (similarMatch) {
    const property = demoData.properties.find((item) => item.slug === similarMatch[1]);
    if (!property) return { data: [] };
    return {
      data: demoData.properties
        .filter(
          (item) =>
            item.id !== property.id &&
            (item.city === property.city || item.category === property.category),
        )
        .slice(0, 3),
    };
  }

  const propertyMatch = pathname.match(/^\/api\/properties\/([^/]+)$/);
  if (propertyMatch) {
    const property = demoData.properties.find((item) => item.slug === propertyMatch[1]);
    if (!property) {
      const error = new Error('This property could not be found.');
      error.status = 404;
      throw error;
    }
    return { data: { ...property, isFavourite: false } };
  }

  if (pathname === '/api/agents') return { data: withCounts() };
  const agentMatch = pathname.match(/^\/api\/agents\/(\d+)$/);
  if (agentMatch) {
    const agent = withCounts().find((item) => item.id === Number(agentMatch[1]));
    if (!agent) {
      const error = new Error('This advisor could not be found.');
      error.status = 404;
      throw error;
    }
    return {
      data: {
        ...agent,
        properties: demoData.properties.filter((property) => property.agent?.id === agent.id),
      },
    };
  }

  if (pathname === '/api/locations') return { data: locationData() };
  if (pathname === '/api/developments') return { data: demoData.developments };
  const developmentMatch = pathname.match(/^\/api\/developments\/([^/]+)$/);
  if (developmentMatch) {
    const development = demoData.developments.find((item) => item.slug === developmentMatch[1]);
    if (!development) {
      const error = new Error('This development could not be found.');
      error.status = 404;
      throw error;
    }
    return { data: development };
  }

  if (pathname === '/api/enquiries') throw unavailable('Sending an enquiry');
  if (pathname === '/api/viewings') throw unavailable('Scheduling a viewing');
  if (pathname === '/api/newsletter') throw unavailable('Newsletter subscriptions');
  if (pathname === '/api/uploads') throw unavailable('Uploading photographs');
  if (pathname.startsWith('/api/admin')) throw unavailable('The admin studio');
  if (pathname.startsWith('/api/auth')) throw unavailable('Accounts and authentication');
  if (pathname.startsWith('/api/properties')) throw unavailable('Submitting a property');

  const error = new Error('This endpoint is not available in the static preview.');
  error.status = 404;
  throw error;
}
