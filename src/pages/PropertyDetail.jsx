import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  CalendarDays,
  Check,
  Heart,
  Mail,
  MapPin,
  Maximize,
  Phone,
  Share2,
  Sparkles,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Lightbox from '../components/Lightbox.jsx';
import MapView from '../components/MapView.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import ViewingModal from '../components/ViewingModal.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { agentImage, assetUrl, formatArea, formatNumber, formatPrice } from '../lib/format.js';

export default function PropertyDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isFavourite, toggleFavourite } = useAuth();
  const { notify } = useToast();
  const [property, setProperty] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [viewingOpen, setViewingOpen] = useState(false);
  const enquiryRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setGalleryIndex(0);
    async function load() {
      try {
        const result = await api(`/api/properties/${slug}`);
        if (cancelled) return;
        setProperty(result.data);
        const similarResult = await api(`/api/properties/${slug}/similar`);
        if (!cancelled) setSimilar(similarResult.data);
      } catch (requestError) {
        if (!cancelled) setError(requestError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="page-loader property-detail-loader" role="status">
        <span className="loader-mark">AE</span>
        <span>Opening the residence…</span>
      </div>
    );
  }

  if (error || !property) {
    return (
      <section className="section container access-denied">
        <p className="eyebrow">Not found</p>
        <h1 className="display">This residence is no longer in the collection.</h1>
        <p>{error || 'The property you are looking for could not be found.'}</p>
        <Link to="/properties" className="button button-primary">
          Browse all properties
        </Link>
      </section>
    );
  }

  const saved = isFavourite(property.id);
  const images = property.images || [];
  const mainImage = images[galleryIndex] || images[0];
  const descriptionParagraphs = property.description.split(/\n\n+/);

  async function saveProperty() {
    try {
      const result = await toggleFavourite(property.id);
      if (result.requiresAuth) {
        navigate(`/sign-in?redirect=${encodeURIComponent(location.pathname)}`);
        return;
      }
      notify(result.saved ? 'Saved to your collection.' : 'Removed from your collection.');
    } catch (requestError) {
      notify(requestError.message, 'error');
    }
  }

  async function shareProperty() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: property.title,
          text: `${property.title} — ${property.location}`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        notify('Property link copied to your clipboard.');
      }
    } catch (shareError) {
      if (shareError.name !== 'AbortError') notify('The link could not be shared.', 'error');
    }
  }

  function contactAgent() {
    enquiryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => enquiryRef.current?.querySelector('input')?.focus(), 500);
  }

  return (
    <>
      <Seo
        title={`${property.title}, ${property.location}`}
        description={`${property.title} — ${property.category} in ${property.location}. ${formatPrice(property.price, property.listingType)}. ${property.bedrooms} bedrooms, ${property.bathrooms} bathrooms, ${formatArea(property.areaSqm)}.`}
        image={mainImage?.url}
        type="article"
      />

      <div className="property-detail-top">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/properties">The collection</Link>
            <span>/</span>
            <Link to={`/properties?location=${property.city.toLowerCase().replace(/\s+/g, '-')}`}>{property.city}</Link>
            <span>/</span>
            <span>{property.title}</span>
          </nav>
        </div>
      </div>

      {property.status !== 'approved' ? (
        <div className="preview-banner">
          <Sparkles size={16} strokeWidth={1.4} />
          <span>
            Private preview — this residence is {property.status === 'pending' ? 'awaiting editorial approval' : property.status}.
          </span>
        </div>
      ) : null}

      <section className="property-gallery container">
        <div className="property-gallery-main">
          <button type="button" onClick={() => setLightboxOpen(true)} aria-label="Open photograph viewer">
            <img
              src={assetUrl(mainImage?.url || '/images/og-atelier.jpg')}
              alt={mainImage?.alt || property.title}
              fetchPriority="high"
            />
            <span className="gallery-expand">View all photographs <Maximize size={14} strokeWidth={1.4} /></span>
          </button>
        </div>
        <div className="property-gallery-thumbs">
          {images.slice(0, 4).map((image, index) => (
            <button
              key={image.url}
              type="button"
              className={index === galleryIndex ? 'is-active' : ''}
              onClick={() => setGalleryIndex(index)}
            >
              <img src={assetUrl(image.url)} alt={image.alt || `${property.title} photograph ${index + 1}`} loading="lazy" />
            </button>
          ))}
          {images.length > 4 ? (
            <button type="button" className="gallery-more" onClick={() => setLightboxOpen(true)}>
              <span>+{images.length - 4}</span>
              <small>photographs</small>
            </button>
          ) : null}
        </div>
      </section>

      <section className="property-detail-main container">
        <div className="property-detail-content">
          <div className="property-heading">
            <div>
              <p className="eyebrow">{property.category} · {property.listingType === 'rent' ? 'To rent' : 'For sale'}</p>
              <h1 className="display">{property.title}</h1>
              <p className="property-address">
                <MapPin size={15} strokeWidth={1.4} /> {property.address}
              </p>
            </div>
            <div className="property-heading-price">
              <span>Asking price</span>
              <strong>{formatPrice(property.price, property.listingType, property.currency)}</strong>
              {property.listingType === 'rent' ? <small>per calendar month</small> : null}
            </div>
          </div>

          <div className="property-actions">
            <button type="button" className="button button-outline" onClick={saveProperty}>
              <Heart size={15} strokeWidth={1.4} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved' : 'Save property'}
            </button>
            <button type="button" className="button button-outline" onClick={() => setViewingOpen(true)}>
              <CalendarDays size={15} strokeWidth={1.4} /> Schedule a viewing
            </button>
            <button type="button" className="button button-outline" onClick={contactAgent}>
              <Mail size={15} strokeWidth={1.4} /> Contact agent
            </button>
            <button type="button" className="button button-quiet" onClick={shareProperty}>
              <Share2 size={15} strokeWidth={1.4} /> Share
            </button>
          </div>

          <div className="property-specs">
            <div>
              <BedDouble size={21} strokeWidth={1.2} />
              <strong>{property.bedrooms}</strong>
              <span>Bedrooms</span>
            </div>
            <div>
              <Bath size={21} strokeWidth={1.2} />
              <strong>{property.bathrooms}</strong>
              <span>Bathrooms</span>
            </div>
            <div>
              <Maximize size={21} strokeWidth={1.2} />
              <strong>{formatNumber(property.areaSqm)} m²</strong>
              <span>Internal area</span>
            </div>
            <div>
              <CalendarDays size={21} strokeWidth={1.2} />
              <strong>{property.yearBuilt || '—'}</strong>
              <span>Year built</span>
            </div>
          </div>

          <Reveal className="property-description">
            <h2 className="display-sm">About this residence</h2>
            {descriptionParagraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </Reveal>

          <div className="property-features-grid">
            <Reveal>
              <h2 className="display-sm">Features</h2>
              <ul className="feature-list">
                {property.features.map((feature) => (
                  <li key={feature}>
                    <Check size={13} strokeWidth={1.6} /> {feature}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="display-sm">Amenities</h2>
              <ul className="feature-list">
                {property.amenities.map((amenity) => (
                  <li key={amenity}>
                    <Check size={13} strokeWidth={1.6} /> {amenity}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <div className="property-location">
            <div className="property-location-head">
              <div>
                <p className="eyebrow">The setting</p>
                <h2 className="display-sm">{property.location}</h2>
              </div>
              <p>{property.address}</p>
            </div>
            {property.latitude && property.longitude ? (
              <MapView properties={[property]} single height="460px" />
            ) : (
              <div className="location-unavailable">
                <MapPin size={18} strokeWidth={1.4} />
                <p>The exact location is shared privately with qualified enquiries.</p>
              </div>
            )}
          </div>

          <div className="property-agent-mobile">
            {property.agent ? (
              <div className="agent-card agent-card-inline">
                <img src={agentImage(property.agent)} alt={property.agent.name} />
                <div>
                  <p className="eyebrow">Your advisor</p>
                  <h3>{property.agent.name}</h3>
                  <p>{property.agent.title}</p>
                  <div className="agent-card-actions">
                    <a href={`tel:${property.agent.phone}`}>
                      <Phone size={14} /> Call
                    </a>
                    <a href={`mailto:${property.agent.email}`}>
                      <Mail size={14} /> Email
                    </a>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <aside className="property-sidebar">
          {property.agent ? (
            <div className="agent-card">
              <div className="agent-card-top">
                <img src={agentImage(property.agent)} alt={property.agent.name} />
                <div>
                  <p className="eyebrow">Your advisor</p>
                  <h3>{property.agent.name}</h3>
                  <p>{property.agent.title}</p>
                </div>
              </div>
              <p className="agent-card-specialization">{property.agent.specialization}</p>
              <div className="agent-card-actions">
                <a href={`tel:${property.agent.phone}`}>
                  <Phone size={14} strokeWidth={1.4} /> {property.agent.phone}
                </a>
                <a href={`mailto:${property.agent.email}`}>
                  <Mail size={14} strokeWidth={1.4} /> Email
                </a>
              </div>
              <Link to={`/agents/${property.agent.id}`} className="text-link">
                View profile <ArrowUpRight size={13} strokeWidth={1.4} />
              </Link>
            </div>
          ) : null}

          <div className="property-enquiry" ref={enquiryRef}>
            <EnquiryForm
              propertyId={property.id}
              agentId={property.agent?.id}
              type="property"
              title="Enquire about this residence"
              description="Share a few details and your advisor will respond personally."
              buttonLabel="Send enquiry"
              compact
              defaultMessage={`I am interested in ${property.title}. Please send me further information and available viewing times.`}
            />
          </div>
        </aside>
      </section>

      {similar.length ? (
        <section className="section section-similar">
          <div className="container">
            <div className="similar-head">
              <div>
                <p className="eyebrow">Continue the search</p>
                <h2 className="display">Similar residences</h2>
              </div>
              <Link to="/properties" className="text-link">
                View all properties <ArrowUpRight size={14} strokeWidth={1.4} />
              </Link>
            </div>
            <div className="property-grid property-grid-standard">
              {similar.map((item, index) => (
                <PropertyCard key={item.id} property={item} index={index + 1} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {lightboxOpen ? (
        <Lightbox
          images={images}
          index={galleryIndex}
          onIndexChange={setGalleryIndex}
          onClose={() => setLightboxOpen(false)}
        />
      ) : null}
      <ViewingModal property={property} open={viewingOpen} onClose={() => setViewingOpen(false)} />
    </>
  );
}
