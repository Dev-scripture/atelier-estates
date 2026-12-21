import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Bath, BedDouble, Heart, Maximize, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { assetUrl, formatArea, formatPrice, imageSrcSet, thumb } from '../lib/format.js';

export default function PropertyCard({ property, variant = 'standard', index }) {
  const { isFavourite, toggleFavourite } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = isFavourite(property.id);
  const image = property.images?.[0];

  async function handleFavourite(event) {
    event.preventDefault();
    event.stopPropagation();
    try {
      const result = await toggleFavourite(property.id);
      if (result.requiresAuth) {
        navigate(`/sign-in?redirect=${encodeURIComponent(location.pathname + location.search)}`);
        return;
      }
      notify(result.saved ? 'Saved to your collection.' : 'Removed from your collection.');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return (
    <article className={`property-card property-card-${variant}`}>
      <div className="property-card-media">
        <Link to={`/properties/${property.slug}`} aria-label={`View ${property.title}`}>
          <img
            src={thumb(image?.url) || assetUrl('/images/og-atelier.jpg')}
            srcSet={imageSrcSet(image?.url)}
            sizes={variant === 'large' ? '(max-width: 900px) 100vw, 58vw' : '(max-width: 900px) 100vw, 33vw'}
            alt={image?.alt || property.title}
            loading="lazy"
            width="1600"
            height="1067"
          />
          <span className="property-card-wash" />
        </Link>
        <div className="property-card-flags">
          <span>{property.category}</span>
          <span className="property-card-type">
            {property.listingType === 'rent' ? 'To rent' : 'For sale'}
          </span>
        </div>
        <button
          type="button"
          className={`icon-button favourite-button ${saved ? 'is-saved' : ''}`}
          onClick={handleFavourite}
          aria-label={saved ? 'Remove from saved properties' : 'Save property'}
          aria-pressed={saved}
        >
          <Heart size={17} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
        </button>
        {index ? <span className="property-card-index">{String(index).padStart(2, '0')}</span> : null}
      </div>

      <div className="property-card-body">
        <div className="property-card-location">
          <MapPin size={12} strokeWidth={1.5} />
          <span>{property.location}</span>
        </div>
        <div className="property-card-title-row">
          <h3>
            <Link to={`/properties/${property.slug}`}>{property.title}</Link>
          </h3>
          <span className="property-card-price">
            {formatPrice(property.price, property.listingType, property.currency)}
          </span>
        </div>
        <div className="property-card-specs">
          <span>
            <BedDouble size={14} strokeWidth={1.4} /> {property.bedrooms} bed
          </span>
          <span>
            <Bath size={14} strokeWidth={1.4} /> {property.bathrooms} bath
          </span>
          <span>
            <Maximize size={14} strokeWidth={1.4} /> {formatArea(property.areaSqm)}
          </span>
        </div>
        <div className="property-card-footer">
          <span>{property.address}</span>
          <Link to={`/properties/${property.slug}`} className="property-card-link">
            View property <ArrowUpRight size={13} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </article>
  );
}
