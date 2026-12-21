import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  LayoutGrid,
  List,
  Map,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/PageHero.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertySkeleton from '../components/PropertySkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import MapView from '../components/MapView.jsx';
import { api } from '../lib/api.js';
import { useLockBody } from '../lib/useLockBody.js';
import { formatPrice } from '../lib/format.js';

const categories = [
  'Luxury Villas',
  'Modern Apartments',
  'Penthouses',
  'Waterfront Homes',
  'Contemporary Houses',
  'Luxury Estates',
];

const sortOptions = [
  ['featured', 'Curated selection'],
  ['newest', 'Most recent'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
  ['area-desc', 'Largest first'],
];

const blankDraft = {
  listingType: '',
  location: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  minArea: '',
  maxArea: '',
};

function draftFromParams(params) {
  return {
    listingType: params.get('listingType') || '',
    location: params.get('location') || '',
    category: params.get('category') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    bedrooms: params.get('bedrooms') || '',
    bathrooms: params.get('bathrooms') || '',
    minArea: params.get('minArea') || '',
    maxArea: params.get('maxArea') || '',
  };
}

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [meta, setMeta] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState(searchParams.get('view') || 'grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState(() => draftFromParams(searchParams));
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');

  useLockBody(filtersOpen);

  useEffect(() => {
    api('/api/locations')
      .then((result) => setLocations(result.data))
      .catch(() => setLocations([]));
  }, []);

  useEffect(() => {
    setDraft(draftFromParams(searchParams));
    setSearchTerm(searchParams.get('q') || '');
    setViewMode(searchParams.get('view') || 'grid');
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(searchParams);
    params.set('limit', '9');
    if (!params.get('page')) params.set('page', '1');
    setLoading(true);
    setError('');
    api(`/api/properties?${params.toString()}`, { signal: controller.signal })
      .then((result) => {
        setProperties(result.data);
        setMeta(result.meta);
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [searchParams]);

  function updateParams(updates, { resetPage = true, replace = false } = {}) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === '' || value === null || value === undefined) next.delete(key);
      else next.set(key, value);
    }
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace });
  }

  function applyFilters(event) {
    event?.preventDefault();
    updateParams(draft);
    setFiltersOpen(false);
  }

  function resetFilters() {
    setDraft(blankDraft);
    const next = new URLSearchParams();
    if (searchParams.get('view')) next.set('view', searchParams.get('view'));
    setSearchParams(next);
  }

  function submitSearch(event) {
    event.preventDefault();
    updateParams({ q: searchTerm.trim() });
  }

  function changeView(mode) {
    setViewMode(mode);
    updateParams({ view: mode }, { resetPage: false });
  }

  function goToPage(page) {
    updateParams({ page }, { resetPage: false });
    document.getElementById('results-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const activeChips = useMemo(() => {
    const chips = [];
    const listingType = searchParams.get('listingType');
    if (listingType) chips.push({ key: 'listingType', label: listingType === 'buy' ? 'For sale' : 'To rent' });
    const location = searchParams.get('location');
    if (location) {
      const found = locations.find((item) => item.slug === location);
      chips.push({ key: 'location', label: found?.name || location });
    }
    const category = searchParams.get('category');
    if (category) chips.push({ key: 'category', label: category });
    const bedrooms = searchParams.get('bedrooms');
    if (bedrooms) chips.push({ key: 'bedrooms', label: `${bedrooms}+ bedrooms` });
    const bathrooms = searchParams.get('bathrooms');
    if (bathrooms) chips.push({ key: 'bathrooms', label: `${bathrooms}+ bathrooms` });
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    if (minPrice || maxPrice) {
      chips.push({
        key: 'price',
        label: `${minPrice ? formatPrice(Number(minPrice)) : 'Any'} – ${maxPrice ? formatPrice(Number(maxPrice)) : 'Any'}`,
      });
    }
    const minArea = searchParams.get('minArea');
    const maxArea = searchParams.get('maxArea');
    if (minArea || maxArea) {
      chips.push({
        key: 'area',
        label: `${minArea || 'Any'} – ${maxArea || 'Any'} m²`,
      });
    }
    const q = searchParams.get('q');
    if (q) chips.push({ key: 'q', label: `“${q}”` });
    return chips;
  }, [searchParams, locations]);

  function removeChip(key) {
    if (key === 'price') updateParams({ minPrice: '', maxPrice: '' });
    else if (key === 'area') updateParams({ minArea: '', maxArea: '' });
    else updateParams({ [key]: '' });
  }

  const locationName = searchParams.get('location')
    ? locations.find((item) => item.slug === searchParams.get('location'))?.name
    : null;
  const pageTitle = locationName ? `Property in ${locationName}` : 'The Property Collection';

  const filterFields = (
    <form className="filter-form" onSubmit={applyFilters}>
      <div className="filter-block">
        <span className="filter-label">Intent</span>
        <div className="segmented-control">
          {[
            ['', 'All'],
            ['buy', 'Buy'],
            ['rent', 'Rent'],
          ].map(([value, label]) => (
            <button
              key={label}
              type="button"
              className={draft.listingType === value ? 'is-active' : ''}
              onClick={() => setDraft((current) => ({ ...current, listingType: value }))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <label className="field">
        <span>Location</span>
        <div className="select-wrap">
          <select
            value={draft.location}
            onChange={(event) => setDraft((current) => ({ ...current, location: event.target.value }))}
          >
            <option value="">All locations</option>
            {locations.map((location) => (
              <option key={location.slug} value={location.slug}>
                {location.name}
              </option>
            ))}
          </select>
          <ChevronDown size={14} strokeWidth={1.4} />
        </div>
      </label>

      <label className="field">
        <span>Property type</span>
        <div className="select-wrap">
          <select
            value={draft.category}
            onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}
          >
            <option value="">All types</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <ChevronDown size={14} strokeWidth={1.4} />
        </div>
      </label>

      <div className="filter-block">
        <span className="filter-label">Price range</span>
        <div className="range-inputs">
          <label>
            <span className="sr-only">Minimum price</span>
            <input
              type="number"
              min="0"
              step="1000"
              placeholder="Min"
              value={draft.minPrice}
              onChange={(event) => setDraft((current) => ({ ...current, minPrice: event.target.value }))}
            />
          </label>
          <span>—</span>
          <label>
            <span className="sr-only">Maximum price</span>
            <input
              type="number"
              min="0"
              step="1000"
              placeholder="Max"
              value={draft.maxPrice}
              onChange={(event) => setDraft((current) => ({ ...current, maxPrice: event.target.value }))}
            />
          </label>
        </div>
      </div>

      <div className="filter-block">
        <span className="filter-label">Bedrooms</span>
        <div className="pill-group">
          {['', '1', '2', '3', '4', '5', '6'].map((value) => (
            <button
              key={value || 'any'}
              type="button"
              className={draft.bedrooms === value ? 'is-active' : ''}
              onClick={() => setDraft((current) => ({ ...current, bedrooms: value }))}
            >
              {value ? `${value}+` : 'Any'}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-block">
        <span className="filter-label">Bathrooms</span>
        <div className="pill-group">
          {['', '1', '2', '3', '4', '5'].map((value) => (
            <button
              key={value || 'any'}
              type="button"
              className={draft.bathrooms === value ? 'is-active' : ''}
              onClick={() => setDraft((current) => ({ ...current, bathrooms: value }))}
            >
              {value ? `${value}+` : 'Any'}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-block">
        <span className="filter-label">Property size (m²)</span>
        <div className="range-inputs">
          <label>
            <span className="sr-only">Minimum size</span>
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={draft.minArea}
              onChange={(event) => setDraft((current) => ({ ...current, minArea: event.target.value }))}
            />
          </label>
          <span>—</span>
          <label>
            <span className="sr-only">Maximum size</span>
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={draft.maxArea}
              onChange={(event) => setDraft((current) => ({ ...current, maxArea: event.target.value }))}
            />
          </label>
        </div>
      </div>

      <div className="filter-actions">
        <button type="submit" className="button button-primary">
          Apply filters
        </button>
        <button type="button" className="text-link" onClick={resetFilters}>
          Reset all
        </button>
      </div>
    </form>
  );

  return (
    <>
      <Seo
        title={pageTitle}
        description={`Browse ${meta?.total ?? 'exceptional'} luxury properties${locationName ? ` in ${locationName}` : ''} with ATELIER ESTATES. Filter by price, property type, bedrooms, bathrooms and size.`}
        image="/images/editorial/signature.webp"
      />
      <PageHero
        eyebrow="The collection"
        title={pageTitle}
        description="Houses, apartments and estates of architectural distinction. Refine the collection by place, price and proportion."
        image="/images/editorial/signature.webp"
        compact
      />

      <section className="section listing-section">
        <div className="container listing-layout">
          <aside className="filter-sidebar">
            <div className="filter-sidebar-head">
              <h2>Refine</h2>
              <span>{meta?.total ?? 0} residences</span>
            </div>
            {filterFields}
          </aside>

          <div className="listing-main" id="results-top">
            <div className="listing-toolbar">
              <form className="listing-search" onSubmit={submitSearch}>
                <button type="submit" className="listing-search-submit" aria-label="Search properties">
                  <Search size={16} strokeWidth={1.4} />
                </button>
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by name, address or city"
                  aria-label="Search properties"
                />
                {searchTerm ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      updateParams({ q: '' });
                    }}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                ) : null}
              </form>

              <button type="button" className="filter-mobile-button" onClick={() => setFiltersOpen(true)}>
                <SlidersHorizontal size={15} strokeWidth={1.4} /> Filters
                {activeChips.length ? <span>{activeChips.length}</span> : null}
              </button>

              <div className="listing-sort">
                <label htmlFor="sort-select" className="sr-only">
                  Sort properties
                </label>
                <select
                  id="sort-select"
                  value={searchParams.get('sort') || 'featured'}
                  onChange={(event) => updateParams({ sort: event.target.value }, { resetPage: false })}
                >
                  {sortOptions.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={13} strokeWidth={1.4} />
              </div>

              <div className="view-toggle" role="group" aria-label="View properties as">
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'is-active' : ''}
                  onClick={() => changeView('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                >
                  <LayoutGrid size={16} strokeWidth={1.4} />
                </button>
                <button
                  type="button"
                  className={viewMode === 'list' ? 'is-active' : ''}
                  onClick={() => changeView('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                >
                  <List size={17} strokeWidth={1.4} />
                </button>
                <button
                  type="button"
                  className={viewMode === 'map' ? 'is-active' : ''}
                  onClick={() => changeView('map')}
                  aria-label="Map view"
                  aria-pressed={viewMode === 'map'}
                >
                  <Map size={16} strokeWidth={1.4} />
                </button>
              </div>
            </div>

            {activeChips.length ? (
              <div className="active-filters">
                {activeChips.map((chip) => (
                  <button type="button" key={chip.key} onClick={() => removeChip(chip.key)}>
                    {chip.label} <X size={12} />
                  </button>
                ))}
                <button type="button" className="clear-all" onClick={resetFilters}>
                  Clear all
                </button>
              </div>
            ) : null}

            {error ? <p className="section-error">{error}</p> : null}

            {loading ? (
              <PropertySkeleton count={6} />
            ) : properties.length === 0 ? (
              <EmptyState
                title="No residences match this brief."
                description="Try widening the price range, choosing another location, or clearing a filter or two."
                action={
                  <button type="button" className="button button-outline" onClick={resetFilters}>
                    Clear all filters
                  </button>
                }
              />
            ) : viewMode === 'map' ? (
              <div className="map-view-layout">
                <MapView properties={properties} height="640px" />
                <div className="map-list">
                  {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} variant="list" />
                  ))}
                </div>
              </div>
            ) : (
              <div className={`property-grid property-grid-${viewMode}`}>
                {properties.map((property, index) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    index={index + 1}
                    variant={viewMode === 'list' ? 'list' : 'standard'}
                  />
                ))}
              </div>
            )}

            {meta ? (
              <div className="listing-pagination-row">
                <p>
                  Showing {properties.length ? (meta.page - 1) * meta.limit + 1 : 0}–
                  {Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
                </p>
                <Pagination page={meta.page} pages={meta.pages} onChange={goToPage} />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className={`filter-drawer-backdrop ${filtersOpen ? 'is-open' : ''}`} onClick={() => setFiltersOpen(false)} />
      <aside className={`filter-drawer ${filtersOpen ? 'is-open' : ''}`} aria-hidden={!filtersOpen}>
        <div className="filter-drawer-head">
          <h2>Refine the collection</h2>
          <button type="button" className="icon-button" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
            <X size={20} strokeWidth={1.4} />
          </button>
        </div>
        <div className="filter-drawer-body">{filterFields}</div>
      </aside>
    </>
  );
}
