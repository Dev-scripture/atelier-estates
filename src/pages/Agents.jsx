import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import { api } from '../lib/api.js';
import { agentImage } from '../lib/format.js';

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/agents')
      .then((result) => setAgents(result.data))
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <>
      <Seo
        title="Our advisors"
        description="Meet the ATELIER ESTATES advisors — specialists in prime central London, architectural houses, West Africa, the Mediterranean and the Cape."
        image="/images/editorial/about-detail.webp"
      />
      <PageHero
        eyebrow="The practice"
        title="The people behind the addresses."
        description="Our advisors are specialists in the cities and buildings they represent. They bring context, judgement and a discreet network to every conversation."
        image="/images/editorial/about-detail.webp"
        compact
      />

      <section className="section agents-section">
        <div className="container">
          <div className="agents-intro">
            <p className="eyebrow">A small team, deliberately</p>
            <p className="agents-lede">
              One advisor remains your point of contact from first conversation to final signature.
              We do not hand relationships to a call centre.
            </p>
          </div>
          {error ? <p className="section-error">{error}</p> : null}
          <div className="agent-grid">
            {agents.map((agent, index) => (
              <Reveal key={agent.id} delay={index * 0.05} className="agent-tile">
                <Link to={`/agents/${agent.id}`}>
                  <div className="agent-tile-image">
                    <img src={agentImage(agent)} alt={agent.name} loading="lazy" />
                    <span className="agent-tile-arrow">
                      <ArrowUpRight size={18} strokeWidth={1.3} />
                    </span>
                  </div>
                  <div className="agent-tile-copy">
                    <p className="eyebrow">{agent.location}</p>
                    <h2>{agent.name}</h2>
                    <p className="agent-tile-title">{agent.title}</p>
                    <p className="agent-tile-specialization">{agent.specialization}</p>
                    <span className="agent-tile-count">
                      <MapPin size={12} strokeWidth={1.4} /> {agent.propertyCount}{' '}
                      {agent.propertyCount === 1 ? 'residence' : 'residences'}
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-agents-cta">
        <div className="container agents-cta">
          <div>
            <p className="eyebrow is-light">A private conversation</p>
            <h2 className="display">Not sure where to begin?</h2>
          </div>
          <p>
            Tell us how you would like to live. We will introduce you to the advisor best placed to
            help — and to residences that may never reach the open market.
          </p>
          <Link to="/contact" className="button button-light">
            Speak with the practice <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </>
  );
}
