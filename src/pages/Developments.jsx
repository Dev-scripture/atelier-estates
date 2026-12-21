import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Building2, CalendarDays } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import { api } from '../lib/api.js';
import { assetUrl, formatPrice } from '../lib/format.js';

export default function Developments() {
  const [developments, setDevelopments] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/developments')
      .then((result) => setDevelopments(result.data))
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <>
      <Seo
        title="Developments"
        description="Explore new architectural developments represented by ATELIER ESTATES in London, Dubai and New York."
        image="/images/developments/the-observatory.webp"
      />
      <PageHero
        eyebrow="New architecture"
        title="The shape of what comes next."
        description="A considered selection of new buildings and private collections, from first sketch to completion."
        image="/images/developments/the-observatory.webp"
        compact
      />

      <section className="section developments-page">
        <div className="container">
          <div className="developments-intro">
            <p className="eyebrow">Current & forthcoming</p>
            <p>
              We work with architects and developers from concept to completion, advising on
              specification, floor plates and the long-term character of a building.
            </p>
          </div>
          {error ? <p className="section-error">{error}</p> : null}
          <div className="development-list">
            {developments.map((development, index) => (
              <Reveal key={development.id} delay={index * 0.05} className="development-feature">
                <Link to={`/developments/${development.slug}`} className="development-feature-image">
                  <img src={assetUrl(development.imageUrl)} alt={development.name} loading="lazy" />
                  <span className="development-status">{development.completionStatus}</span>
                </Link>
                <div className="development-feature-copy">
                  <div>
                    <p className="eyebrow">{development.location}</p>
                    <h2 className="display">{development.name}</h2>
                    <p className="development-developer">By {development.developer}</p>
                  </div>
                  <p className="development-feature-description">{development.description}</p>
                  <div className="development-feature-meta">
                    <span>
                      <Building2 size={15} strokeWidth={1.4} /> {development.availableUnits} of{' '}
                      {development.totalUnits} available
                    </span>
                    <span>
                      <CalendarDays size={15} strokeWidth={1.4} /> {development.completionDate}
                    </span>
                    <span>From {formatPrice(development.startingPrice)}</span>
                  </div>
                  <Link to={`/developments/${development.slug}`} className="button button-outline">
                    View development <ArrowUpRight size={15} />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
