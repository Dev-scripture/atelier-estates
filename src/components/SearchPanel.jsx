import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, MapPin, Search } from 'lucide-react';

const categories = [
  'Luxury Villas',
  'Modern Apartments',
  'Penthouses',
  'Waterfront Homes',
  'Contemporary Houses',
  'Luxury Estates',
];

const buyRanges = [
  { label: 'Any price', min: '', max: '' },
  { label: 'Up to $2m', min: '', max: '2000000' },
  { label: '$2m – $5m', min: '2000000', max: '5000000' },
  { label: '$5m – $10m', min: '5000000', max: '10000000' },
  { label: '$10m – $25m', min: '10000000', max: '25000000' },
  { label: '$25m+', min: '25000000', max: '' },
];

const rentRanges = [
  { label: 'Any rent', min: '', max: '' },
  { label: 'Up to $5,000', min: '', max: '5000' },
  { label: '$5,000 – $10,000', min: '5000', max: '10000' },
  { label: '$10,000 – $20,000', min: '10000', max: '20000' },
  { label: '$20,000+', min: '20000', max: '' },
];

export default function SearchPanel({ locations = [], variant = 'hero' }) {
  const navigate = useNavigate();
  const [listingType, setListingType] = useState('buy');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('0');
  const [bedrooms, setBedrooms] = useState('');

  const ranges = listingType === 'buy' ? buyRanges : rentRanges;
  const activeRange = ranges[Number(price)] || ranges[0];

  const locationOptions = useMemo(
    () => locations.map((item) => ({ value: item.slug, label: item.name })),
    [locations],
  );

  function handleSubmit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set('listingType', listingType);
    if (location) params.set('location', location);
    if (category) params.set('category', category);
    if (activeRange.min) params.set('minPrice', activeRange.min);
    if (activeRange.max) params.set('maxPrice', activeRange.max);
    if (bedrooms) params.set('bedrooms', bedrooms);
    navigate(`/properties?${params.toString()}`);
  }

  return (
    <form className={`search-panel search-panel-${variant}`} onSubmit={handleSubmit}>
      <div className="search-panel-tabs" role="tablist" aria-label="Buy or rent">
        {['buy', 'rent'].map((type) => (
          <button
            type="button"
            key={type}
            role="tab"
            aria-selected={listingType === type}
            className={listingType === type ? 'is-active' : ''}
            onClick={() => {
              setListingType(type);
              setPrice('0');
            }}
          >
            {type === 'buy' ? 'Buy' : 'Rent'}
          </button>
        ))}
      </div>

      <div className="search-fields">
        <label className="search-field">
          <span>Location</span>
          <div className="search-control">
            <MapPin size={15} strokeWidth={1.4} />
            <select value={location} onChange={(event) => setLocation(event.target.value)}>
              <option value="">All locations</option>
              {locationOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} strokeWidth={1.4} className="search-chevron" />
          </div>
        </label>

        <label className="search-field">
          <span>Property type</span>
          <div className="search-control">
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">All types</option>
              {categories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown size={14} strokeWidth={1.4} className="search-chevron" />
          </div>
        </label>

        <label className="search-field">
          <span>Price range</span>
          <div className="search-control">
            <select value={price} onChange={(event) => setPrice(event.target.value)}>
              {ranges.map((range, index) => (
                <option key={range.label} value={index}>
                  {range.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} strokeWidth={1.4} className="search-chevron" />
          </div>
        </label>

        <label className="search-field">
          <span>Bedrooms</span>
          <div className="search-control">
            <select value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}>
              <option value="">Any</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="5">5+</option>
              <option value="6">6+</option>
            </select>
            <ChevronDown size={14} strokeWidth={1.4} className="search-chevron" />
          </div>
        </label>

        <button type="submit" className="button button-primary search-submit">
          <Search size={15} strokeWidth={1.6} />
          <span>Find your property</span>
        </button>
      </div>
    </form>
  );
}
