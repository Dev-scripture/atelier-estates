import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Gem,
  Handshake,
  KeyRound,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import SearchPanel from '../components/SearchPanel.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertySkeleton from '../components/PropertySkeleton.jsx';
import Reveal from '../components/Reveal.jsx';
import NewsletterForm from '../components/NewsletterForm.jsx';
import { api } from '../lib/api.js';
import { assetUrl, formatPrice } from '../lib/format.js';

const experienceItems = [
  {
    number: '01',
    title: 'Curated collections',
    copy: 'Every residence is selected by our editorial team for its architecture, provenance and sense of place. We show fewer homes, and we know each one intimately.',
    icon: Gem,
  },
  {
    number: '02',
    title: 'Verified listings',
    copy: 'Ownership, title and specification are reviewed before a property enters the collection. What you see has been checked by people, not algorithms.',
    icon: ShieldCheck,
  },
  {
    number: '03',
    title: 'Expert property consultants',
    copy: 'Our advisors are specialists in the cities and buildings they represent. They bring context, judgement and a discreet network to every conversation.',
    icon: Handshake,
  },
  {
    number: '04',
    title: 'Personalised property searches',
    copy: 'A brief is more than a list of requirements. We listen for how you want to live, then search the market — and beyond it — on your behalf.',
    icon: Search,
  },
  {
    number: '05',
    title: 'Dedicated customer support',
    copy: 'From the first viewing to the final signature, one advisor remains your point of contact. Nothing is handed to a call centre.',
    icon: KeyRound,
  },
];

const testimonials = [
  {
    quote:
      'They understood the house before we did. The first property they showed us was the one we bought — and we had been looking for two years.',
    name: 'A private client',
    detail: 'Prime Central London',
    note: 'Illustrative narrative',
  },
  {
    quote:
      'The process felt less like a transaction and more like a conversation between people who cared about architecture. That is rare.',
    name: 'A family office',
    detail: 'Mediterranean waterfront',
    note: 'Illustrative narrative',
  },
  {
    quote:
      'We were buying from another continent. Their advisor walked every room on video, checked the title and told us what not to buy. We trusted that.',
    name: 'An international buyer',
    detail: 'Lagos & Cape Town',
    note: 'Illustrative narrative',
  },
];

export default function Home() {
  const heroRef = useRef(null);
  const [featured, setFeatured] = useState([]);
  const [signature, setSignature] = useState([]);
  const [locations, setLocations] = useState([]);
  const [developments, setDevelopments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSignature, setActiveSignature] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [featuredResult, signatureResult, locationResult, developmentResult] = await Promise.all([
          api('/api/properties?featured=true&limit=6'),
          api('/api/properties?signature=true&limit=4'),
          api('/api/locations'),
          api('/api/developments'),
        ]);
        if (cancelled) return;
        setFeatured(featuredResult.data);
        setSignature(signatureResult.data);
        setLocations(locationResult.data);
        setDevelopments(developmentResult.data.slice(0, 3));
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
  }, []);

  useEffect(() => {
    if (!heroRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
      timeline
        .from('.home-hero-brand', { y: 16, autoAlpha: 0, duration: 0.8 })
        .from('.home-hero-title span', { yPercent: 115, autoAlpha: 0, duration: 1.25, stagger: 0.11 }, '-=0.45')
        .from('.home-hero-copy', { y: 18, autoAlpha: 0, duration: 0.9 }, '-=0.65')
        .from('.home-hero-actions', { y: 18, autoAlpha: 0, duration: 0.8 }, '-=0.7')
        .from('.home-hero-search', { y: 36, autoAlpha: 0, duration: 1 }, '-=0.55')
        .from('.home-hero-aside', { autoAlpha: 0, duration: 0.8 }, '-=0.7');
    }, heroRef);
    return () => context.revert();
  }, []);

  const currentSignature = signature[activeSignature] || signature[0];

  return (
    <>
      <Seo
        title="Exceptional Properties. Extraordinary Living."
        description="Discover exceptional homes, extraordinary architecture and remarkable places to call your own. ATELIER ESTATES represents luxury property in London, Dubai, New York, Paris, Lagos, Abuja, Cape Town and Monaco."
        image="/images/og-atelier.jpg"
      />

      <section className="home-hero" ref={heroRef}>
        <div className="home-hero-media">
          <picture>
            <source media="(max-width: 720px)" srcSet={assetUrl('/images/hero-mobile.webp')} />
            <img
              src={assetUrl('/images/hero.webp')}
              alt="Contemporary luxury villa with an infinity pool at dusk"
              fetchPriority="high"
            />
          </picture>
          <span className="home-hero-shade" />
        </div>

        <div className="home-hero-inner container">
          <div className="home-hero-main">
            <p className="home-hero-brand">ATELIER ESTATES</p>
            <h1 className="home-hero-title" aria-label="Find a Place Beyond Ordinary.">
              <span aria-hidden="true">Find a Place</span>
              <span aria-hidden="true">
                <em>Beyond</em> Ordinary.
              </span>
            </h1>
            <p className="home-hero-copy">
              Discover exceptional homes, extraordinary architecture and remarkable places to call
              your own.
            </p>
            <div className="home-hero-actions">
              <Link to="/properties" className="button button-light">
                Explore properties <ArrowUpRight size={15} strokeWidth={1.5} />
              </Link>
              <Link to="/sell" className="button button-ghost-light">
                List your property
              </Link>
            </div>
          </div>

          <div className="home-hero-aside">
            <span className="hero-aside-rule" />
            <p>International real estate advisory</p>
            <p>London · Dubai · New York · Lagos</p>
            <a href="#featured-properties" className="hero-scroll">
              <span>Scroll to discover</span>
              <span className="hero-scroll-line" />
            </a>
          </div>
        </div>

        <div className="home-hero-search container">
          <SearchPanel locations={locations} />
        </div>
      </section>

      <section className="section section-featured" id="featured-properties">
        <div className="container">
          <SectionHeading
            eyebrow="The collection"
            title="Exceptional Homes. Distinctive Living."
            description="A considered selection of residences, from private London townhouses to waterfront villas in the Mediterranean and the Gulf."
            link="/properties"
            linkLabel="View all properties"
          />
          {error ? <p className="section-error">{error}</p> : null}
          {loading ? (
            <PropertySkeleton count={6} />
          ) : (
            <div className="featured-grid">
              {featured.map((property, index) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  index={index + 1}
                  variant={index === 0 ? 'large' : index === 1 ? 'tall' : 'compact'}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-locations">
        <div className="container">
          <SectionHeading
            eyebrow="The addresses"
            title="Discover Exceptional Addresses."
            description="Eight cities, each with its own architectural language and rhythm of life. Begin with a place."
            link="/properties"
            linkLabel="Browse the map"
          />
          <div className="location-grid">
            {locations.map((location, index) => (
              <Reveal key={location.id} delay={index * 0.04} className={`location-card location-card-${index + 1}`}>
                <Link to={`/properties?location=${location.slug}`}>
                  <img src={assetUrl(location.imageUrl)} alt={`${location.name}, ${location.country}`} loading="lazy" />
                  <span className="location-card-shade" />
                  <span className="location-card-count">
                    {String(location.propertyCount).padStart(2, '0')} {location.propertyCount === 1 ? 'property' : 'properties'}
                  </span>
                  <span className="location-card-copy">
                    <span className="location-card-country">{location.country}</span>
                    <strong>{location.name}</strong>
                    <small>{location.description}</small>
                  </span>
                  <span className="location-card-arrow">
                    <ArrowUpRight size={18} strokeWidth={1.3} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-art">
        <div className="container art-grid">
          <div className="art-media">
            <Reveal variant="image" className="art-media-main">
              <img src={assetUrl('/images/editorial/art-of-living-main.webp')} alt="Modern architecture opening to a landscaped garden" loading="lazy" />
            </Reveal>
            <Reveal variant="image" delay={0.15} className="art-media-small">
              <img src={assetUrl('/images/editorial/art-of-living-detail.webp')} alt="A quiet architectural detail in natural light" loading="lazy" />
            </Reveal>
            <span className="art-media-caption">Private residence, Cape Town · 2024</span>
          </div>
          <div className="art-copy">
            <p className="eyebrow">The ATELIER philosophy</p>
            <h2 className="display">
              More Than Property.
              <br />A Way of Life.
            </h2>
            <p className="art-lede">
              We believe a home is not simply an address. It is the shape of a day, the quality of
              light in a room, the view you return to.
            </p>
            <p>
              ATELIER ESTATES was founded on a simple idea: that exceptional property deserves an
              advisory practice with the same care as the architecture itself. We work with a small
              number of clients, in a small number of places, and we take the long view.
            </p>
            <p>
              Our editors, advisors and researchers bring an architectural eye and a collector’s
              patience to every search. We are as interested in what a house might become as in what
              it is today.
            </p>
            <div className="art-signature">
              <span>Isabella Moreau</span>
              <small>Founding Partner</small>
            </div>
            <Link to="/about" className="text-link">
              Our story <ArrowRight size={14} strokeWidth={1.4} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-signature">
        <div className="container">
          <SectionHeading
            eyebrow="Selected by ATELIER"
            title="The Signature Collection."
            description="Four residences that represent the breadth of the practice: private estates, architectural houses, waterfront living and the rare apartment."
            link="/properties?signature=true"
            linkLabel="Explore the collection"
            light
          />
          {currentSignature ? (
            <div className="signature-grid">
              <div className="signature-visual">
                <img
                  key={currentSignature.images?.[0]?.url}
                  src={assetUrl(currentSignature.images?.[0]?.url)}
                  alt={currentSignature.images?.[0]?.alt || currentSignature.title}
                  loading="lazy"
                />
                <div className="signature-visual-caption">
                  <span>{currentSignature.location}</span>
                  <span>{currentSignature.category}</span>
                </div>
                <Link to={`/properties/${currentSignature.slug}`} className="signature-visual-link">
                  View residence <ArrowUpRight size={15} strokeWidth={1.4} />
                </Link>
              </div>
              <div className="signature-list">
                {signature.map((property, index) => (
                  <button
                    type="button"
                    key={property.id}
                    className={index === activeSignature ? 'is-active' : ''}
                    onMouseEnter={() => setActiveSignature(index)}
                    onFocus={() => setActiveSignature(index)}
                    onClick={() => setActiveSignature(index)}
                  >
                    <span className="signature-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="signature-item-copy">
                      <strong>{property.title}</strong>
                      <small>{property.location}</small>
                    </span>
                    <span className="signature-price">{formatPrice(property.price, property.listingType)}</span>
                    <ArrowUpRight size={16} strokeWidth={1.3} />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section-experience">
        <div className="container experience-grid">
          <div className="experience-copy">
            <SectionHeading
              eyebrow="Why ATELIER"
              title="The Property Experience."
              description="A quieter, more considered way to buy, sell and live in exceptional property."
            />
            <div className="experience-list">
              {experienceItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.number} className="experience-item">
                    <span className="experience-number">{item.number}</span>
                    <div>
                      <h3>
                        <Icon size={16} strokeWidth={1.3} /> {item.title}
                      </h3>
                      <p>{item.copy}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
          <Reveal variant="image" className="experience-image">
            <img src={assetUrl('/images/editorial/experience.webp')} alt="Architectural interior with natural stone and timber" loading="lazy" />
            <div className="experience-image-note">
              <Sparkles size={16} strokeWidth={1.3} />
              <p>Every detail considered. Nothing overstated.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section-developments">
        <div className="container">
          <SectionHeading
            eyebrow="New architecture"
            title="Featured Developments."
            description="A selection of new buildings and private collections, from first sketch to completion."
            link="/developments"
            linkLabel="View all developments"
          />
          <div className="development-grid">
            {developments.map((development, index) => (
              <Reveal key={development.id} delay={index * 0.06} className="development-card">
                <Link to={`/developments/${development.slug}`}>
                  <div className="development-card-media">
                    <img src={assetUrl(development.imageUrl)} alt={development.name} loading="lazy" />
                    <span className="development-status">{development.completionStatus}</span>
                  </div>
                  <div className="development-card-body">
                    <p className="eyebrow">{development.location}</p>
                    <h3>{development.name}</h3>
                    <p className="development-developer">By {development.developer}</p>
                    <div className="development-meta">
                      <span>{development.availableUnits} of {development.totalUnits} available</span>
                      <span>From {formatPrice(development.startingPrice)}</span>
                    </div>
                    <span className="text-link">
                      View development <ArrowRight size={14} strokeWidth={1.4} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-testimonials">
        <div className="container testimonial-grid">
          <div className="testimonial-aside">
            <p className="eyebrow is-light">In their words</p>
            <h2 className="display">The measure of a home is how it makes you feel.</h2>
            <p className="testimonial-disclaimer">
              The narratives below are illustrative demonstrations created for this website. They
              are not verified customer reviews.
            </p>
            <div className="testimonial-controls">
              <button
                type="button"
                onClick={() => setActiveTestimonial((activeTestimonial - 1 + testimonials.length) % testimonials.length)}
                aria-label="Previous testimonial"
              >
                <ArrowLeft size={17} strokeWidth={1.4} />
              </button>
              <span>
                {String(activeTestimonial + 1).padStart(2, '0')} / {String(testimonials.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setActiveTestimonial((activeTestimonial + 1) % testimonials.length)}
                aria-label="Next testimonial"
              >
                <ArrowRight size={17} strokeWidth={1.4} />
              </button>
            </div>
          </div>
          <div className="testimonial-main" aria-live="polite">
            <span className="testimonial-mark">“</span>
            <blockquote key={activeTestimonial}>
              {testimonials[activeTestimonial].quote}
            </blockquote>
            <div className="testimonial-author">
              <span>{testimonials[activeTestimonial].name}</span>
              <small>{testimonials[activeTestimonial].detail}</small>
              <em>{testimonials[activeTestimonial].note}</em>
            </div>
            <div className="testimonial-dots">
              {testimonials.map((testimonial, index) => (
                <button
                  key={testimonial.name}
                  type="button"
                  className={index === activeTestimonial ? 'is-active' : ''}
                  onClick={() => setActiveTestimonial(index)}
                  aria-label={`View testimonial ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-newsletter">
        <div className="container newsletter-grid">
          <div>
            <p className="eyebrow">The ATELIER letter</p>
            <h2 className="display">Discover What’s Next.</h2>
          </div>
          <div className="newsletter-copy">
            <p>
              New residences, private previews and considered notes on architecture and living.
              Delivered occasionally, never loudly.
            </p>
            <NewsletterForm />
            <p className="newsletter-fineprint">
              <Check size={13} strokeWidth={1.5} /> We respect your inbox. Unsubscribe at any time.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
