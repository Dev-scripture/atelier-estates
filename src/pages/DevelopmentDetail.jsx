import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, CalendarDays, MapPin } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import Reveal from '../components/Reveal.jsx';
import { api } from '../lib/api.js';
import { assetUrl, formatPrice } from '../lib/format.js';

export default function DevelopmentDetail() {
  const { slug } = useParams();
  const [development, setDevelopment] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api(`/api/developments/${slug}`)
      .then((result) => {
        if (!cancelled) setDevelopment(result.data);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (error) {
    return (
      <section className="section container access-denied">
        <p className="eyebrow">Not found</p>
        <h1 className="display">This development could not be found.</h1>
        <Link to="/developments" className="button button-primary">
          View all developments
        </Link>
      </section>
    );
  }

  if (!development) {
    return (
      <div className="page-loader" role="status">
        <span className="loader-mark">AE</span>
        <span>Opening the development…</span>
      </div>
    );
  }

  const soldPercent = Math.round(
    ((development.totalUnits - development.availableUnits) / development.totalUnits) * 100,
  );

  return (
    <>
      <Seo
        title={`${development.name}, ${development.location}`}
        description={`${development.name} by ${development.developer} — ${development.completionStatus}, ${development.availableUnits} of ${development.totalUnits} residences available from ${formatPrice(development.startingPrice)}.`}
        image={development.imageUrl}
      />
      <header className="development-hero">
        <img src={assetUrl(development.imageUrl)} alt={development.name} />
        <span className="development-hero-shade" />
        <div className="container development-hero-content">
          <Link to="/developments" className="text-link text-link-light">
            <ArrowLeft size={14} /> All developments
          </Link>
          <p className="eyebrow is-light">{development.location}</p>
          <h1 className="display">{development.name}</h1>
          <p>By {development.developer}</p>
        </div>
      </header>

      <section className="section development-detail">
        <div className="container development-detail-grid">
          <div className="development-detail-main">
            <div className="development-detail-stats">
              <div>
                <span>Status</span>
                <strong>{development.completionStatus}</strong>
              </div>
              <div>
                <span>Completion</span>
                <strong>{development.completionDate}</strong>
              </div>
              <div>
                <span>Available</span>
                <strong>
                  {development.availableUnits} / {development.totalUnits}
                </strong>
              </div>
              <div>
                <span>From</span>
                <strong>{formatPrice(development.startingPrice)}</strong>
              </div>
            </div>

            <Reveal className="development-description">
              <p className="eyebrow">The building</p>
              <h2 className="display">A considered addition to the city.</h2>
              <p>{development.description}</p>
            </Reveal>

            <div className="development-progress">
              <div className="development-progress-head">
                <span>Residences reserved</span>
                <strong>{soldPercent}%</strong>
              </div>
              <div className="development-progress-bar">
                <span style={{ width: `${soldPercent}%` }} />
              </div>
            </div>

            <div className="development-detail-meta">
              <div>
                <MapPin size={17} strokeWidth={1.3} />
                <span>{development.location}</span>
              </div>
              <div>
                <Building2 size={17} strokeWidth={1.3} />
                <span>{development.totalUnits} private residences</span>
              </div>
              <div>
                <CalendarDays size={17} strokeWidth={1.3} />
                <span>{development.completionDate}</span>
              </div>
            </div>
          </div>

          <aside className="development-enquiry">
            <EnquiryForm
              type="development"
              title="Request the brochure"
              description={`Receive floor plates, specifications and the current availability for ${development.name}.`}
              buttonLabel="Request brochure"
              compact
              defaultMessage={`I would like to receive the brochure and price list for ${development.name}.`}
            />
          </aside>
        </div>
      </section>
    </>
  );
}
