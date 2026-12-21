import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { api } from '../lib/api.js';
import { agentImage } from '../lib/format.js';

export default function AgentDetail() {
  const { id } = useParams();
  const [agent, setAgent] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api(`/api/agents/${id}`)
      .then((result) => {
        if (!cancelled) setAgent(result.data);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <section className="section container access-denied">
        <p className="eyebrow">Not found</p>
        <h1 className="display">This advisor could not be found.</h1>
        <Link to="/agents" className="button button-primary">
          Meet the team
        </Link>
      </section>
    );
  }

  if (!agent) {
    return (
      <div className="page-loader" role="status">
        <span className="loader-mark">AE</span>
        <span>Opening the profile…</span>
      </div>
    );
  }

  return (
    <>
      <Seo
        title={`${agent.name}, ${agent.title}`}
        description={`${agent.name} is ${agent.title} at ATELIER ESTATES, specialising in ${agent.specialization}.`}
        image={agentImage(agent)}
      />
      <div className="property-detail-top">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/agents">Our advisors</Link>
            <span>/</span>
            <span>{agent.name}</span>
          </nav>
        </div>
      </div>

      <section className="agent-profile container">
        <div className="agent-profile-visual">
          <img src={agentImage(agent)} alt={agent.name} />
          <div className="agent-profile-location">
            <MapPin size={14} strokeWidth={1.4} /> {agent.location}
          </div>
        </div>
        <div className="agent-profile-copy">
          <p className="eyebrow">{agent.specialization}</p>
          <h1 className="display">{agent.name}</h1>
          <p className="agent-profile-title">{agent.title}</p>
          <p className="agent-profile-bio">{agent.bio}</p>
          <div className="agent-profile-contact">
            <a href={`mailto:${agent.email}`}>
              <Mail size={16} strokeWidth={1.4} /> {agent.email}
            </a>
            <a href={`tel:${agent.phone}`}>
              <Phone size={16} strokeWidth={1.4} /> {agent.phone}
            </a>
          </div>
          <Link to="/agents" className="text-link">
            <ArrowLeft size={14} /> All advisors
          </Link>
        </div>
      </section>

      <section className="section agent-listings">
        <div className="container">
          <div className="agent-listings-head">
            <div>
              <p className="eyebrow">The portfolio</p>
              <h2 className="display">Residences represented by {agent.name.split(' ')[0]}.</h2>
            </div>
            <span>{agent.properties.length} listed</span>
          </div>
          {agent.properties.length ? (
            <div className="property-grid property-grid-standard">
              {agent.properties.map((property, index) => (
                <PropertyCard key={property.id} property={property} index={index + 1} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No public listings at present."
              description="Please contact the advisor directly for current and off-market opportunities."
            />
          )}
        </div>
      </section>

      <section className="section section-agent-enquiry">
        <div className="container agent-enquiry-grid">
          <div>
            <p className="eyebrow">A private conversation</p>
            <h2 className="display">Speak with {agent.name.split(' ')[0]}.</h2>
            <p>
              Whether you are searching, selling or simply considering a move, a short conversation
              is often the best place to begin.
            </p>
          </div>
          <EnquiryForm
            agentId={agent.id}
            type="agent"
            title=""
            buttonLabel="Contact advisor"
            compact
            defaultMessage={`I would like to speak with ${agent.name} about the ${agent.specialization.toLowerCase()} market.`}
          />
        </div>
      </section>
    </>
  );
}
