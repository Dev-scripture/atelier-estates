import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db, run, get, transaction } from './db.js';

const force = process.argv.includes('--force');
const existing = get('SELECT COUNT(*) AS count FROM properties');
if (existing.count > 0 && !force) {
  console.log('Database already contains properties. Use `npm run seed -- --force` to reseed.');
  process.exit(0);
}

if (force) {
  db.exec(`
    DELETE FROM viewings;
    DELETE FROM enquiries;
    DELETE FROM favourites;
    DELETE FROM property_images;
    DELETE FROM properties;
    DELETE FROM developments;
    DELETE FROM locations;
    DELETE FROM categories;
    DELETE FROM newsletter_subscribers;
    DELETE FROM password_resets;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);
}

const adminEmail = process.env.ADMIN_EMAIL || 'admin@atelierestates.com';
const adminPassword = process.env.ADMIN_PASSWORD || 'Atelier!Admin2026';
const hash = (password) => bcrypt.hashSync(password, 12);

const agents = [
  {
    name: 'Isabella Moreau',
    email: 'isabella@atelierestates.com',
    password: 'Agent!2026',
    phone: '+44 20 7946 0182',
    avatar_url: '/images/agents/isabella-moreau.webp',
    title: 'Senior Partner, Prime Central London',
    specialization: 'Prime Central London & Country Estates',
    location: 'London',
    bio: 'Isabella has spent eighteen years representing exceptional townhouses, garden squares and private country estates. She is known for a discreet, research-led approach and for matching architecture with the people who will care for it.',
  },
  {
    name: 'Julian Hart',
    email: 'julian@atelierestates.com',
    password: 'Agent!2026',
    phone: '+1 212 555 0188',
    avatar_url: '/images/agents/julian-hart.webp',
    title: 'Director, Architectural Collections',
    specialization: 'Architectural Houses & Penthouse Living',
    location: 'New York',
    bio: 'Julian works with architects, collectors and private clients across New York and the Hudson Valley. His practice is built on a deep knowledge of twentieth-century architecture and a belief that the best homes are never simply listed — they are understood.',
  },
  {
    name: 'Amara Okafor',
    email: 'amara@atelierestates.com',
    password: 'Agent!2026',
    phone: '+234 1 460 2280',
    avatar_url: '/images/agents/amara-okafor.webp',
    title: 'Partner, Africa & International',
    specialization: 'Lagos, Abuja & West African Prime',
    location: 'Lagos',
    bio: 'Amara advises families, developers and international investors on prime residential property across West Africa. She brings a precise understanding of title, design and long-term value to every instruction.',
  },
  {
    name: 'Rafael Ventura',
    email: 'rafael@atelierestates.com',
    password: 'Agent!2026',
    phone: '+377 97 70 28 40',
    avatar_url: '/images/agents/rafael-ventura.webp',
    title: 'Director, Mediterranean & Waterfront',
    specialization: 'Monaco, Côte d’Azur & Waterfront Residences',
    location: 'Monaco',
    bio: 'Rafael represents waterfront villas and residences along the Mediterranean coast. Fluent in French, Italian and Spanish, he works closely with private offices and families seeking a rare address with enduring provenance.',
  },
  {
    name: 'Eleanor Vance',
    email: 'eleanor@atelierestates.com',
    password: 'Agent!2026',
    phone: '+27 21 555 0144',
    avatar_url: '/images/agents/eleanor-vance.webp',
    title: 'Senior Advisor, Cape Town & Coastal',
    specialization: 'Cape Coastal & Winelands Estates',
    location: 'Cape Town',
    bio: 'Eleanor’s portfolio spans the Atlantic seaboard, the winelands and the quiet architecture of the Cape. She advises on heritage-sensitive renovations and on the acquisition of land with exceptional natural context.',
  },
  {
    name: 'Marcus Thorne',
    email: 'marcus@atelierestates.com',
    password: 'Agent!2026',
    phone: '+971 4 555 0190',
    avatar_url: '/images/agents/marcus-thorne.webp',
    title: 'Head of Developments',
    specialization: 'New Developments & Investment Advisory',
    location: 'Dubai',
    bio: 'Marcus leads ATELIER ESTATES’ development advisory practice, working with architects and developers from concept to completion. He advises buyers on floor plates, aspect, specification and the long-term character of a new building.',
  },
];

const properties = [
  {
    slug: 'meridian-house',
    title: 'The Meridian House',
    description:
      'A rare Belgravia townhouse reimagined by a celebrated London architectural practice, The Meridian House is a study in quiet proportion and light. Behind a restrained stucco façade, a sequence of formal and private rooms unfolds around a planted courtyard, with a lower level given over to a spa, wine room and staff accommodation.\n\nThe principal reception rooms retain their original ceiling heights and joinery, while a new rear extension opens entirely to the garden through bronze-framed glass. The result is a house that feels both historically grounded and completely at ease with contemporary life.\n\nLocated moments from Eaton Square and the boutiques of Elizabeth Street, this is a residence for someone who values discretion as much as address.',
    address: '12 Eaton Mews North, Belgravia, London SW1X',
    city: 'London',
    country: 'United Kingdom',
    latitude: 51.4975,
    longitude: -0.154,
    category: 'Luxury Villas',
    listing_type: 'buy',
    price: 18750000,
    bedrooms: 5,
    bathrooms: 6,
    area_sqm: 720,
    year_built: 2019,
    features: ['Private courtyard garden', 'Wine cellar', 'Staff quarters', 'Passenger lift', 'Smart home system', 'Secure off-street parking'],
    amenities: ['Spa & steam room', 'Gymnasium', 'Concierge', 'Cinema room', 'Air conditioning', 'Gated entrance'],
    featured: 1,
    signature: 0,
    agent: 'isabella@atelierestates.com',
  },
  {
    slug: 'villa-serenita',
    title: 'Villa Serenità',
    description:
      'Set above the Mediterranean with an uninterrupted horizon, Villa Serenità is a waterfront residence of uncommon calm. The villa is arranged across three levels, each opening to terraces that step down through mature olive trees to a heated infinity pool.\n\nInteriors by a Milanese studio pair pale limestone with warm oak, hand-finished plaster and floor-to-ceiling glazing. A private lift connects the arrival court to the principal suite, guest wing and a garden-level summer kitchen designed for long evenings above the sea.\n\nThis is a house for gathering — and for disappearing. The port, the principality and the airport are all within easy reach, yet the property itself feels entirely removed.',
    address: 'Avenue Princesse Grace, Monte Carlo, Monaco',
    city: 'Monaco',
    country: 'Monaco',
    latitude: 43.7442,
    longitude: 7.4274,
    category: 'Waterfront Homes',
    listing_type: 'buy',
    price: 24500000,
    bedrooms: 6,
    bathrooms: 7,
    area_sqm: 880,
    year_built: 2021,
    features: ['Infinity pool', 'Private lift', 'Sea-facing terraces', 'Summer kitchen', 'Guest wing', 'Two-car garage'],
    amenities: ['Heated pool', 'Spa', 'Wine room', 'Staff apartment', 'Security system', 'Landscaped gardens'],
    featured: 1,
    signature: 1,
    agent: 'rafael@atelierestates.com',
  },
  {
    slug: 'glass-pavilion',
    title: 'The Glass Pavilion',
    description:
      'A modernist pavilion set on six private acres above the Hudson, this house was designed as a frame for the landscape. Structural glass walls dissolve the boundary between interior and meadow, while deep cantilevered roofs provide shade and a sense of shelter.\n\nThe main volume contains a double-height living room, a library and a kitchen finished in pale stone and blackened steel. A separate guest pavilion, a studio and a pool house complete the composition. Every principal room faces west toward the river and the evening light.\n\nFor collectors of architecture, this is a rare opportunity to acquire a house that has been published internationally and maintained with exceptional care.',
    address: 'Old Albany Post Road, Rhinebeck, New York',
    city: 'New York',
    country: 'United States',
    latitude: 41.927,
    longitude: -73.912,
    category: 'Contemporary Houses',
    listing_type: 'buy',
    price: 16200000,
    bedrooms: 5,
    bathrooms: 6,
    area_sqm: 680,
    year_built: 2016,
    features: ['Structural glass walls', 'Guest pavilion', 'Heated pool', 'Private studio', 'Six-acre site', 'River views'],
    amenities: ['Pool house', 'Outdoor kitchen', 'Geothermal heating', 'Smart lighting', 'EV charging', 'Walking trails'],
    featured: 1,
    signature: 1,
    agent: 'julian@atelierestates.com',
  },
  {
    slug: 'aurelia-penthouse',
    title: 'Aurelia Penthouse',
    description:
      'Occupying the upper two floors of one of Dubai Marina’s most considered residential towers, Aurelia is a penthouse of generous volume and measured luxury. A private arrival lobby opens to a 14-metre living room with framed views of the Gulf, the Palm and the city beyond.\n\nThe interior palette is deliberately restrained: honed travertine, smoked oak, brushed bronze and linen. A sculptural stair leads to a roof terrace with a plunge pool, shaded dining and an outdoor kitchen. The principal suite occupies its own wing, with a dressing room and a bathroom finished in book-matched stone.\n\nResidents have access to the tower’s wellness floor, concierge and secure parking, with the restaurants and galleries of the marina below.',
    address: 'Marina Gate 1, Dubai Marina, Dubai',
    city: 'Dubai',
    country: 'United Arab Emirates',
    latitude: 25.0805,
    longitude: 55.1403,
    category: 'Penthouses',
    listing_type: 'buy',
    price: 9850000,
    bedrooms: 4,
    bathrooms: 5,
    area_sqm: 420,
    year_built: 2022,
    features: ['Private roof terrace', 'Plunge pool', 'Private lift lobby', 'Panoramic sea views', 'Two parking bays', 'Smart home'],
    amenities: ['Concierge', 'Wellness floor', 'Residents’ pool', 'Gymnasium', 'Cinema', '24-hour security'],
    featured: 1,
    signature: 1,
    agent: 'marcus@atelierestates.com',
  },
  {
    slug: 'casa-lume',
    title: 'Casa Lume',
    description:
      'A beachfront villa on the Palm, Casa Lume was conceived around the movement of the sun. Deep terraces, sliding screens and a central water court temper the light, while the principal rooms open directly to a private stretch of sand.\n\nThe house is finished in a warm palette of limewash, teak and natural stone. A double-height entrance hall leads to a living room, dining room and kitchen that flow as one, with a separate majlis and guest suite. Upstairs, four bedroom suites face the sea.\n\nThe garden is mature and quietly lush, with a 20-metre pool, a shaded lounge and direct beach access. It is a family house in the best sense: generous, private and entirely at ease with its setting.',
    address: 'Frond K, Palm Jumeirah, Dubai',
    city: 'Dubai',
    country: 'United Arab Emirates',
    latitude: 25.1124,
    longitude: 55.1391,
    category: 'Luxury Villas',
    listing_type: 'buy',
    price: 14200000,
    bedrooms: 5,
    bathrooms: 6,
    area_sqm: 650,
    year_built: 2020,
    features: ['Private beach', '20-metre pool', 'Majlis', 'Guest suite', 'Landscaped garden', 'Staff accommodation'],
    amenities: ['Beach access', 'Outdoor cinema', 'BBQ terrace', 'Gym', 'Smart home', 'Gated community'],
    featured: 0,
    signature: 0,
    agent: 'marcus@atelierestates.com',
  },
  {
    slug: 'skyline-residence',
    title: 'The Skyline Residence',
    description:
      'A full-floor residence high above Manhattan, with views that move from the Hudson to Central Park and the Atlantic beyond. The apartment was reconfigured by an architect known for museum interiors, creating a sequence of calm, light-filled rooms with exceptional art walls.\n\nA 12-metre living and dining room anchors the plan, supported by a separate library, a chef’s kitchen and a primary suite with two dressing rooms. The finishes are quiet and exacting: white oak floors, honed marble, custom bronze hardware and motorised linen shades.\n\nThe building offers white-glove service, a private fitness suite and direct access to the park. Offered furnished or unfurnished for a minimum twelve-month term.',
    address: '432 Park Avenue, Manhattan, New York',
    city: 'New York',
    country: 'United States',
    latitude: 40.7616,
    longitude: -73.9712,
    category: 'Modern Apartments',
    listing_type: 'rent',
    price: 28000,
    bedrooms: 3,
    bathrooms: 3.5,
    area_sqm: 320,
    year_built: 2018,
    features: ['Full-floor residence', 'Park and river views', 'Private elevator landing', 'Library', 'Two dressing rooms', 'Furnished option'],
    amenities: ['24-hour doorman', 'Concierge', 'Fitness centre', 'Residents’ lounge', 'Storage', 'Valet parking'],
    featured: 1,
    signature: 0,
    agent: 'julian@atelierestates.com',
  },
  {
    slug: 'maison-rive',
    title: 'Maison Rive',
    description:
      'On the Île Saint-Louis, in a seventeenth-century building overlooking the Seine, Maison Rive is an apartment of rare atmosphere. The current owners worked with a heritage architect to restore the original beams, parquet and stone fireplaces while introducing a calm, contemporary kitchen and bathrooms.\n\nThe plan offers a double reception facing the water, a library, three bedroom suites and a small study. Tall windows bring in the changing light of the river and the sound of the city at a gentle distance. A cellar and a secure parking space are included.\n\nThis is not a large apartment by international standards. It is, however, an exceptional one: a piece of Paris with genuine provenance and a view that cannot be reproduced.',
    address: '18 Quai de Béthune, Île Saint-Louis, Paris',
    city: 'Paris',
    country: 'France',
    latitude: 48.8503,
    longitude: 2.3572,
    category: 'Modern Apartments',
    listing_type: 'buy',
    price: 6400000,
    bedrooms: 3,
    bathrooms: 3,
    area_sqm: 210,
    year_built: 1925,
    features: ['Seine-facing reception', 'Original parquet', 'Stone fireplaces', 'Library', 'Cellar', 'Secure parking'],
    amenities: ['Lift', 'Concierge', 'Heritage restoration', 'Air conditioning', 'Wine cellar', 'Storage'],
    featured: 0,
    signature: 0,
    agent: 'isabella@atelierestates.com',
  },
  {
    slug: 'emerald-crest',
    title: 'Emerald Crest',
    description:
      'A private estate in Bishopscourt, set against the eastern slopes of Table Mountain. Emerald Crest is approached through a tree-lined drive, arriving at a house that opens to a broad lawn, a mountain backdrop and a garden designed by a leading Cape landscape studio.\n\nThe architecture is contemporary but grounded, with thick walls, deep eaves and a palette of stone, oak and lime plaster. Living spaces flow to a covered terrace and a 25-metre pool. A separate cottage, a studio and a staff suite allow the property to work for a large family or for quiet retreat.\n\nWater rights, solar power and a borehole make the estate largely self-sufficient. It is a rare combination of privacy, scale and natural beauty within twenty minutes of the city centre.',
    address: 'Bishopscourt Drive, Cape Town',
    city: 'Cape Town',
    country: 'South Africa',
    latitude: -33.9881,
    longitude: 18.4452,
    category: 'Luxury Estates',
    listing_type: 'buy',
    price: 7900000,
    bedrooms: 6,
    bathrooms: 7,
    area_sqm: 950,
    year_built: 2017,
    features: ['Private estate', 'Mountain views', '25-metre pool', 'Separate cottage', 'Studio', 'Solar and borehole'],
    amenities: ['Staff suite', 'Tennis court', 'Vegetable garden', 'Wine cellar', 'Underfloor heating', 'Security'],
    featured: 0,
    signature: 1,
    agent: 'eleanor@atelierestates.com',
  },
  {
    slug: 'ikoyi-house',
    title: 'Ikoyi House',
    description:
      'A new house on one of Ikoyi’s most established roads, designed around a shaded courtyard and a mature garden. The architecture responds to the climate: deep overhangs, cross ventilation, screened terraces and a palette of warm concrete, timber and stone.\n\nThe ground floor is arranged for entertaining, with a double-height living room, a dining room for twelve and a kitchen with a separate service kitchen. Five bedroom suites occupy the upper floors, including a principal suite with a private terrace and outdoor shower.\n\nA pool, a summer pavilion and a self-contained guest apartment complete the property. It is a house of real quality in a market where genuine architectural care remains rare.',
    address: 'Bourdillon Road, Ikoyi, Lagos',
    city: 'Lagos',
    country: 'Nigeria',
    latitude: 6.4491,
    longitude: 3.4354,
    category: 'Contemporary Houses',
    listing_type: 'buy',
    price: 3850000,
    bedrooms: 5,
    bathrooms: 6,
    area_sqm: 620,
    year_built: 2023,
    features: ['Courtyard house', 'Private pool', 'Guest apartment', 'Outdoor shower', 'Service kitchen', 'Mature garden'],
    amenities: ['Summer pavilion', 'Solar backup', 'Borehole', 'Gym', 'Staff quarters', 'CCTV'],
    featured: 1,
    signature: 0,
    agent: 'amara@atelierestates.com',
  },
  {
    slug: 'asokoro-villa',
    title: 'Asokoro Villa',
    description:
      'In the green, diplomatic quarter of Asokoro, this villa offers calm and privacy within easy reach of the city’s institutions. The house is arranged around a central hall, with formal and family living rooms opening to a terrace and a walled garden.\n\nFive bedroom suites are generous without being ostentatious, and the finishes are restrained: pale stone, timber, warm white walls and bespoke joinery. A separate guest wing, a staff block and a secure garage court make the property practical for a family with a full household.\n\nThe garden is mature and beautifully maintained, with a pool, a shaded dining pavilion and space for children to disappear into. A rare turnkey house in one of Abuja’s most desirable addresses.',
    address: 'Yakubu Gowon Crescent, Asokoro, Abuja',
    city: 'Abuja',
    country: 'Nigeria',
    latitude: 9.0333,
    longitude: 7.525,
    category: 'Luxury Villas',
    listing_type: 'buy',
    price: 2950000,
    bedrooms: 5,
    bathrooms: 5,
    area_sqm: 540,
    year_built: 2022,
    features: ['Walled garden', 'Guest wing', 'Staff block', 'Secure garage court', 'Pool pavilion', 'Bespoke joinery'],
    amenities: ['Swimming pool', 'Generator house', 'Borehole', 'Security post', 'Gym', 'Outdoor dining'],
    featured: 0,
    signature: 0,
    agent: 'amara@atelierestates.com',
  },
  {
    slug: 'waterhouse',
    title: 'The Waterhouse',
    description:
      'At the edge of the V&A Waterfront, with Table Mountain behind and the harbour in front, The Waterhouse is a residence shaped by its view. The living floor is almost entirely glass, opening to a terrace that seems to float above the water.\n\nFour bedroom suites are arranged for privacy, each with a view and a generous bathroom. A media room, a study and a guest suite complete the interior. The palette is cool and marine: pale oak, linen, stone and brushed stainless steel.\n\nThe apartment includes two parking bays, a storage room and access to the estate’s pool and gym. It is a lock-up-and-leave home of unusual quality, within walking distance of the city’s best restaurants and galleries.',
    address: 'Marina Residential Estate, V&A Waterfront, Cape Town',
    city: 'Cape Town',
    country: 'South Africa',
    latitude: -33.9046,
    longitude: 18.4197,
    category: 'Waterfront Homes',
    listing_type: 'buy',
    price: 5600000,
    bedrooms: 4,
    bathrooms: 4,
    area_sqm: 380,
    year_built: 2021,
    features: ['Harbour views', 'Glass living floor', 'Terrace', 'Media room', 'Two parking bays', 'Storage'],
    amenities: ['Estate pool', 'Gym', 'Concierge', 'Security', 'Lift', 'Walk to waterfront'],
    featured: 0,
    signature: 0,
    agent: 'eleanor@atelierestates.com',
  },
  {
    slug: 'atelier-loft',
    title: 'Atelier Loft',
    description:
      'A former furniture workshop in Shoreditch, converted into a generous two-bedroom loft with a separate studio. The space retains its industrial bones — exposed steel, brick, tall windows — while adding a warm, liveable layer of oak, linen and stone.\n\nThe main floor is open, with a kitchen at one end, a dining table for eight and a living area arranged around a wood-burning stove. Two bedrooms and two bathrooms sit behind a pivoting oak screen. A self-contained studio on the lower level is currently used as a design office.\n\nAvailable furnished for twelve months or longer. A rare rental in a building with genuine character, moments from the restaurants and galleries of the East End.',
    address: 'Perseverance Works, Shoreditch, London',
    city: 'London',
    country: 'United Kingdom',
    latitude: 51.5244,
    longitude: -0.0782,
    category: 'Modern Apartments',
    listing_type: 'rent',
    price: 9500,
    bedrooms: 2,
    bathrooms: 2,
    area_sqm: 165,
    year_built: 2016,
    features: ['Converted warehouse', 'Separate studio', 'Wood-burning stove', 'Pivoting oak screen', 'Furnished', 'Tall windows'],
    amenities: ['Lift', 'Secure entry', 'Bike storage', 'Underfloor heating', 'Fibre broadband', 'Roof terrace access'],
    featured: 0,
    signature: 0,
    agent: 'isabella@atelierestates.com',
  },
  {
    slug: 'courtyard-house',
    title: 'The Courtyard House',
    description:
      'A carefully restored Georgian house arranged around a private courtyard in the heart of Bloomsbury. The property has been brought together from two apartments, creating a generous family home with a rare sense of quiet.\n\nThe main reception retains its original fireplace and cornice, while a new kitchen and garden room open to the courtyard through steel-framed doors. Four bedrooms, three bathrooms and a study complete the accommodation.\n\nThe house is offered with a share of freehold and a long lease. It is a project for someone who values period detail, but wants to live comfortably from the day they arrive.',
    address: 'Bedford Square, Bloomsbury, London',
    city: 'London',
    country: 'United Kingdom',
    latitude: 51.519,
    longitude: -0.1305,
    category: 'Contemporary Houses',
    listing_type: 'buy',
    price: 4750000,
    bedrooms: 4,
    bathrooms: 3,
    area_sqm: 390,
    year_built: 1820,
    features: ['Private courtyard', 'Georgian detail', 'Garden room', 'Study', 'Share of freehold', 'Two receptions'],
    amenities: ['Courtyard garden', 'Cellar storage', 'Underfloor heating', 'Security', 'Bike storage', 'Residents’ garden access'],
    featured: 0,
    signature: 0,
    agent: 'isabella@atelierestates.com',
    status: 'pending',
    submittedBy: 'demo@atelierestates.com',
  },
  {
    slug: 'villa-alba',
    title: 'Villa Alba',
    description:
      'A whitewashed villa above Camps Bay, with a broad view of the Atlantic and the Twelve Apostles. The house is simple and beautifully proportioned, with a central living room, four bedroom suites and a covered terrace that runs the length of the façade.\n\nA pool, a lawn and a small olive grove complete the garden. The property is currently let during the summer season and is offered with the existing rental management in place, should the buyer wish to continue.\n\nThis is a house for someone who wants the Cape at its most elemental: sea, mountain, light and a quiet place to watch the weather move in.',
    address: 'Rontree Avenue, Camps Bay, Cape Town',
    city: 'Cape Town',
    country: 'South Africa',
    latitude: -33.951,
    longitude: 18.379,
    category: 'Luxury Villas',
    listing_type: 'buy',
    price: 6200000,
    bedrooms: 5,
    bathrooms: 5,
    area_sqm: 610,
    year_built: 2019,
    features: ['Ocean views', 'Covered terrace', 'Pool', 'Olive grove', 'Four bedroom suites', 'Rental management'],
    amenities: ['Solar heating', 'Outdoor shower', 'Braai area', 'Security', 'Double garage', 'Garden irrigation'],
    featured: 0,
    signature: 0,
    agent: 'eleanor@atelierestates.com',
    status: 'pending',
    submittedBy: 'demo@atelierestates.com',
  },
];

const imageAlts = {
  meridian: [
    'Stucco façade of The Meridian House in Belgravia',
    'Formal living room with original cornice and garden doors',
    'Second reception room with garden outlook',
    'Principal bedroom with tall windows and soft linen',
    'Garden room opening to the planted courtyard',
  ],
  villa: [
    'Villa Serenità above the Mediterranean',
    'Kitchen with warm oak and pale stone',
    'Living room with limestone floors and sea views',
    'Infinity pool terrace overlooking the sea',
    'Principal suite with private terrace',
  ],
  glass: [
    'Glass pavilion in the Hudson Valley meadow',
    'Garden elevation of the glass pavilion',
    'Double-height living room framed by glass',
    'Heated pool beside the guest pavilion',
    'Kitchen in pale stone and blackened steel',
  ],
  aurelia: [
    'Aurelia Penthouse in the Dubai Marina skyline',
    'Principal bathroom in honed travertine',
    'Living room with Gulf and Palm views',
    'Principal bedroom suite',
    'Second reception room and terrace',
  ],
  casa: [
    'Beachfront façade of Casa Lume on the Palm',
    'Garden and pool terrace at Casa Lume',
    'Principal bathroom in warm natural stone',
    'Principal bedroom facing the sea',
    'Living room opening to the terrace',
  ],
  skyline: [
    'The Skyline Residence on Park Avenue',
    'Living room above Manhattan with park views',
    'Second reception room with custom joinery',
    'Primary bedroom suite',
    'Guest bedroom suite',
  ],
  rive: [
    'Study with restored beams at Maison Rive',
    'Living room with original parquet and fireplace',
    'Bedroom suite overlooking the river',
    'Kitchen in pale stone and oak',
    'Second bedroom suite',
  ],
  emerald: [
    'Emerald Crest against the slopes of Table Mountain',
    'Garden elevation opening to the lawn',
    'Pool terrace at Emerald Crest',
    'Living room with mountain views',
    'Second reception room',
  ],
  ikoyi: [
    'Ikoyi House with its shaded courtyard',
    'Kitchen with separate service kitchen',
    'Principal bedroom with private terrace',
    'Double-height living room',
    'Garden living room and pool',
  ],
  asokoro: [
    'Asokoro Villa behind its walled garden',
    'Formal garden elevation',
    'Pool and garden pavilion',
    'Principal bedroom suite',
    'Family living room opening to the terrace',
  ],
  waterhouse: [
    'The Waterhouse above the V&A Waterfront',
    'Waterfront elevation and terrace',
    'Bedroom suite facing the water',
    'Garden elevation at the water’s edge',
    'Kitchen with marine palette',
  ],
  atelier: [
    'Atelier Loft in a former Shoreditch workshop',
    'Studio and workspace on the lower level',
    'Second studio view with original steel windows',
    'Open living space with original steel windows',
    'Kitchen and dining area',
  ],
  courtyard: [
    'The Courtyard House in Bloomsbury',
    'Garden elevation and pool',
    'Private courtyard and pool terrace',
  ],
  alba: [
    'Villa Alba above Camps Bay',
    'Pool terrace with Atlantic views',
    'Garden and sea-facing elevation',
  ],
};

const altKey = {
  'meridian-house': 'meridian',
  'villa-serenita': 'villa',
  'glass-pavilion': 'glass',
  'aurelia-penthouse': 'aurelia',
  'casa-lume': 'casa',
  'skyline-residence': 'skyline',
  'maison-rive': 'rive',
  'emerald-crest': 'emerald',
  'ikoyi-house': 'ikoyi',
  'asokoro-villa': 'asokoro',
  waterhouse: 'waterhouse',
  'atelier-loft': 'atelier',
  'courtyard-house': 'courtyard',
  'villa-alba': 'alba',
};

const locations = [
  ['london', 'London', 'United Kingdom', 'Historic squares, contemporary architecture and the world’s most established addresses.'],
  ['dubai', 'Dubai', 'United Arab Emirates', 'Waterfront living and skyline residences at the edge of the Gulf.'],
  ['new-york', 'New York', 'United States', 'Vertical living, cultural energy and rare park-side addresses.'],
  ['paris', 'Paris', 'France', 'Haussmann elegance and quietly exceptional apartments on the Seine.'],
  ['lagos', 'Lagos', 'Nigeria', 'A new generation of waterfront homes on the Lagos Lagoon.'],
  ['abuja', 'Abuja', 'Nigeria', 'Calm, green streets and diplomatic residences in Nigeria’s capital.'],
  ['cape-town', 'Cape Town', 'South Africa', 'Mountain, ocean and architectural living at Africa’s southern edge.'],
  ['monaco', 'Monaco', 'Monaco', 'A finite address of extraordinary consequence on the Côte d’Azur.'],
];

const developments = [
  {
    slug: 'azure-heights',
    name: 'Azure Heights',
    city: 'Dubai',
    country: 'United Arab Emirates',
    developer: 'Meridian Development Group',
    completion_status: 'Under construction',
    completion_date: 'Q4 2027',
    available_units: 38,
    total_units: 120,
    starting_price: 2400000,
    latitude: 25.077,
    longitude: 55.133,
    description:
      'A 42-storey residential tower on the edge of Dubai Marina, designed by an award-winning Singapore studio. Azure Heights pairs generous, light-filled apartments with a landscape of pools, gardens and shaded terraces at the podium level. Residences range from two-bedroom apartments to full-floor penthouses with private pools.',
    image: 'azure-heights',
  },
  {
    slug: 'the-observatory',
    name: 'The Observatory',
    city: 'New York',
    country: 'United States',
    developer: 'Halcyon Properties',
    completion_status: 'Completed',
    completion_date: '2025',
    available_units: 6,
    total_units: 42,
    starting_price: 4900000,
    latitude: 40.744,
    longitude: -73.988,
    description:
      'A boutique condominium in the Flatiron district, conceived as a quiet counterpoint to the city around it. The Observatory offers full-floor and half-floor residences with direct elevator access, exceptional ceiling heights and a shared roof garden designed by a leading landscape architect.',
    image: 'the-observatory',
  },
  {
    slug: 'emerald-court',
    name: 'Emerald Court',
    city: 'London',
    country: 'United Kingdom',
    developer: 'Atelier Development Partners',
    completion_status: 'Launching 2027',
    completion_date: 'Spring 2027',
    available_units: 24,
    total_units: 56,
    starting_price: 3150000,
    latitude: 51.492,
    longitude: -0.16,
    description:
      'A rare new-build collection of apartments and garden maisonettes in Belgravia, arranged around a private landscaped court. Emerald Court has been designed with the restraint of the surrounding stucco terraces, using handmade brick, bronze and pale stone. Amenities include a spa, a residents’ library and a private garden.',
    image: 'emerald-court',
  },
];

const propertyImage = (slug, n) => `/images/properties/${slug}/${String(n).padStart(2, '0')}.webp`;
const locationImage = (slug) => `/images/locations/${slug}.webp`;
const developmentImage = (slug) => `/images/developments/${slug}.webp`;

transaction(() => {
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, phone, avatar_url, title, bio, specialization, location)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertUser.run(
    'Alexandra Reed',
    'demo@atelierestates.com',
    hash('Atelier!Demo2026'),
    'user',
    '+44 7700 900 210',
    null,
    null,
    'Private client with a particular interest in architecture and garden design.',
    null,
    'London',
  );

  insertUser.run(
    'Atelier Administrator',
    adminEmail,
    hash(adminPassword),
    'admin',
    '+44 20 7946 0100',
    null,
    'Administrator',
    null,
    null,
    'London',
  );

  const agentIds = new Map();
  for (const agent of agents) {
    const result = insertUser.run(
      agent.name,
      agent.email,
      hash(agent.password),
      'agent',
      agent.phone,
      agent.avatar_url,
      agent.title,
      agent.bio,
      agent.specialization,
      agent.location,
    );
    agentIds.set(agent.email, Number(result.lastInsertRowid));
  }

  const demo = get('SELECT id FROM users WHERE email = ?', ['demo@atelierestates.com']);
  const admin = get('SELECT id FROM users WHERE email = ?', [adminEmail]);

  const categories = [
    ['Luxury Villas', 'luxury-villas', 'Private villas with gardens, pools and generous privacy.'],
    ['Modern Apartments', 'modern-apartments', 'Apartments of architectural merit in exceptional buildings.'],
    ['Penthouses', 'penthouses', 'Elevated homes with terraces, views and private access.'],
    ['Waterfront Homes', 'waterfront-homes', 'Residences with direct water frontage or a sea view.'],
    ['Contemporary Houses', 'contemporary-houses', 'New and recent houses designed with a distinct architectural voice.'],
    ['Luxury Estates', 'luxury-estates', 'Landed estates with multiple structures and significant grounds.'],
  ];
  for (const [name, slug, description] of categories) {
    run('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)', [name, slug, description]);
  }

  for (const [slug, name, country, description] of locations) {
    run(
      'INSERT INTO locations (slug, name, country, image_url, description) VALUES (?, ?, ?, ?, ?)',
      [slug, name, country, locationImage(slug), description],
    );
  }

  const insertProperty = db.prepare(`
    INSERT INTO properties
      (slug, title, description, address, city, country, latitude, longitude, category, listing_type, price,
       currency, bedrooms, bathrooms, area_sqm, year_built, features, amenities, status, featured, signature,
       agent_id, submitted_by, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertImage = db.prepare(
    'INSERT INTO property_images (property_id, url, alt, sort_order) VALUES (?, ?, ?, ?)',
  );

  for (const property of properties) {
    const status = property.status || 'approved';
    const result = insertProperty.run(
      property.slug,
      property.title,
      property.description,
      property.address,
      property.city,
      property.country,
      property.latitude,
      property.longitude,
      property.category,
      property.listing_type,
      property.price,
      property.bedrooms,
      property.bathrooms,
      property.area_sqm,
      property.year_built,
      JSON.stringify(property.features),
      JSON.stringify(property.amenities),
      status,
      property.featured,
      property.signature,
      agentIds.get(property.agent),
      property.submittedBy ? demo.id : admin.id,
      status === 'approved' ? new Date().toISOString() : null,
    );
    const propertyId = Number(result.lastInsertRowid);
    const count = property.status === 'pending' ? 3 : 5;
    const alts = imageAlts[altKey[property.slug]] || [];
    for (let i = 1; i <= count; i += 1) {
      insertImage.run(propertyId, propertyImage(property.slug, i), alts[i - 1] || property.title, i);
    }
  }

  for (const development of developments) {
    run(
      `INSERT INTO developments
       (slug, name, city, country, developer, completion_status, completion_date, available_units, total_units,
        starting_price, description, image_url, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        development.slug,
        development.name,
        development.city,
        development.country,
        development.developer,
        development.completion_status,
        development.completion_date,
        development.available_units,
        development.total_units,
        development.starting_price,
        development.description,
        developmentImage(development.image),
        development.latitude,
        development.longitude,
      ],
    );
  }

  const meridian = get('SELECT id FROM properties WHERE slug = ?', ['meridian-house']);
  const serenita = get('SELECT id FROM properties WHERE slug = ?', ['villa-serenita']);
  const skyline = get('SELECT id FROM properties WHERE slug = ?', ['skyline-residence']);
  const rive = get('SELECT id FROM properties WHERE slug = ?', ['maison-rive']);
  const ikoyi = get('SELECT id FROM properties WHERE slug = ?', ['ikoyi-house']);
  const alba = get('SELECT id FROM properties WHERE slug = ?', ['villa-alba']);

  run('INSERT INTO favourites (user_id, property_id) VALUES (?, ?)', [demo.id, meridian.id]);
  run('INSERT INTO favourites (user_id, property_id) VALUES (?, ?)', [demo.id, rive.id]);
  run('INSERT INTO favourites (user_id, property_id) VALUES (?, ?)', [demo.id, ikoyi.id]);

  const enquiries = [
    [
      meridian.id,
      agentIds.get('isabella@atelierestates.com'),
      demo.id,
      'Alexandra Reed',
      'demo@atelierestates.com',
      '+44 7700 900 210',
      'I would like to arrange a private viewing of The Meridian House. I am particularly interested in the garden and the staff accommodation.',
      'property',
      'new',
    ],
    [
      serenita.id,
      agentIds.get('rafael@atelierestates.com'),
      null,
      'Henry and Clara Bennett',
      'h.bennett@example.com',
      '+44 7700 900 341',
      'We are planning a move to Monaco next spring and would appreciate more information on the villa’s sea frontage and mooring options.',
      'property',
      'contacted',
    ],
    [
      skyline.id,
      agentIds.get('julian@atelierestates.com'),
      null,
      'Daniel Kim',
      'daniel.kim@example.com',
      '+1 917 555 0110',
      'Is the apartment available for a twelve-month furnished lease from February?',
      'property',
      'new',
    ],
    [
      null,
      agentIds.get('amara@atelierestates.com'),
      demo.id,
      'Alexandra Reed',
      'demo@atelierestates.com',
      '+44 7700 900 210',
      'I would like to speak with Amara about the Ikoyi and Asokoro markets, and any off-market opportunities.',
      'agent',
      'closed',
    ],
    [
      null,
      null,
      null,
      'Sophia Laurent',
      'sophia.laurent@example.com',
      '+33 6 55 44 33 22',
      'I am interested in receiving the Emerald Court development brochure and price list.',
      'development',
      'new',
    ],
  ];

  for (const enquiry of enquiries) {
    run(
      `INSERT INTO enquiries (property_id, agent_id, user_id, name, email, phone, message, type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      enquiry,
    );
  }

  const viewings = [
    [
      meridian.id,
      demo.id,
      agentIds.get('isabella@atelierestates.com'),
      'Alexandra Reed',
      'demo@atelierestates.com',
      '+44 7700 900 210',
      '2027-01-08',
      '14:00',
      'Private viewing; please allow time for the garden.',
      'confirmed',
    ],
    [
      rive.id,
      demo.id,
      agentIds.get('isabella@atelierestates.com'),
      'Alexandra Reed',
      'demo@atelierestates.com',
      '+44 7700 900 210',
      '2027-01-15',
      '11:30',
      'Would like to see the Seine-facing reception in morning light.',
      'pending',
    ],
    [
      alba.id,
      null,
      agentIds.get('eleanor@atelierestates.com'),
      'Thomas Meyer',
      'thomas.meyer@example.com',
      '+27 82 555 0188',
      '2027-01-20',
      '10:00',
      'First viewing. Interested in the rental management arrangement.',
      'pending',
    ],
  ];

  for (const viewing of viewings) {
    run(
      `INSERT INTO viewings
       (property_id, user_id, agent_id, name, email, phone, preferred_date, preferred_time, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      viewing,
    );
  }

  run('INSERT INTO newsletter_subscribers (email) VALUES (?)', ['collector@example.com']);
  run('INSERT INTO newsletter_subscribers (email) VALUES (?)', ['jane.harper@example.com']);

  console.log('Seed complete.');
  console.log(`Admin: ${adminEmail} / ${adminPassword}`);
  console.log('Demo client: demo@atelierestates.com / Atelier!Demo2026');
  console.log('Agents: isabella@atelierestates.com / Agent!2026 (and other agent addresses)');
});

db.close();
