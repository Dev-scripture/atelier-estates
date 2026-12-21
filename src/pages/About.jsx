import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { api } from '../lib/api.js';
import { agentImage, assetUrl } from '../lib/format.js';

const principles = [
  {
    number: '01',
    title: 'Discretion',
    copy: 'The most significant transactions often begin quietly. We protect the confidence of our clients and the privacy of their homes.',
  },
  {
    number: '02',
    title: 'Architecture',
    copy: 'We are interested in how a building is made: its proportion, materials, light and relationship to its setting.',
  },
  {
    number: '03',
    title: 'Provenance',
    copy: 'A house carries a history. We research ownership, title and context so that what you buy is understood, not simply acquired.',
  },
  {
    number: '04',
    title: 'Patience',
    copy: 'The right residence is worth waiting for. We would rather tell you to wait than encourage the wrong decision.',
  },
];

export default function About() {
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    api('/api/agents')
      .then((result) => setAgents(result.data.slice(0, 4)))
      .catch(() => setAgents([]));
  }, []);

  return (
    <>
      <Seo
        title="About the practice"
        description="ATELIER ESTATES is an international real estate practice built on architectural judgement, discretion and a long view of value."
        image="/images/editorial/about-hero.webp"
      />
      <PageHero
        eyebrow="About ATELIER ESTATES"
        title="A practice, not a portal."
        description="We represent a small number of exceptional homes, in a small number of places, with the care the architecture deserves."
        image="/images/editorial/about-hero.webp"
      />

      <section className="section about-intro">
        <div className="container about-intro-grid">
          <div>
            <p className="eyebrow">Our purpose</p>
            <h2 className="display">
              To find the right home for the right life.
            </h2>
          </div>
          <div className="about-intro-copy">
            <p className="about-lede">
              ATELIER ESTATES was founded in 2009 on a simple conviction: that exceptional property
              deserves an advisory practice with the same care as the architecture itself.
            </p>
            <p>
              We began with a handful of houses in London and a belief that the market did not need
              another portal. It needed people who could read a building, understand a client and
              hold a long conversation. That belief has taken us to eight cities, without changing
              the way we work.
            </p>
            <p>
              Today, our editors, advisors and researchers represent private estates, architectural
              houses, waterfront residences and a small number of new developments. We remain
              deliberately small. Every client has one advisor. Every residence is seen in person.
            </p>
          </div>
        </div>
      </section>

      <section className="section about-collage">
        <div className="container about-collage-grid">
          <Reveal variant="image" className="about-collage-large">
            <img src={assetUrl('/images/editorial/about-detail.webp')} alt="A considered architectural interior" loading="lazy" />
          </Reveal>
          <div className="about-collage-copy">
            <p className="eyebrow">The long view</p>
            <p>
              We are not interested in the loudest listing or the fastest sale. We are interested in
              the house that will still matter in thirty years — and in the client who will still be
              glad they bought it.
            </p>
            <div className="about-numbers">
              <div>
                <strong>2009</strong>
                <span>Founded in London</span>
              </div>
              <div>
                <strong>08</strong>
                <span>Cities represented</span>
              </div>
              <div>
                <strong>01</strong>
                <span>Advisor per client</span>
              </div>
            </div>
          </div>
          <Reveal variant="image" delay={0.1} className="about-collage-small">
            <img src={assetUrl('/images/editorial/interior-detail.webp')} alt="Natural materials and quiet detail" loading="lazy" />
          </Reveal>
        </div>
      </section>

      <section className="section section-principles">
        <div className="container">
          <SectionHeading
            eyebrow="How we work"
            title="Four principles. No exceptions."
            description="They are not values on a wall. They shape every introduction, every viewing and every negotiation."
          />
          <div className="principles-grid">
            {principles.map((principle, index) => (
              <Reveal key={principle.number} delay={index * 0.05} className="principle">
                <span>{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-team">
        <div className="container">
          <SectionHeading
            eyebrow="The advisors"
            title="A small team, deliberately."
            link="/agents"
            linkLabel="Meet the team"
          />
          <div className="about-team-grid">
            {agents.map((agent, index) => (
              <Reveal key={agent.id} delay={index * 0.04} className="about-team-card">
                <Link to={`/agents/${agent.id}`}>
                  <img src={agentImage(agent)} alt={agent.name} loading="lazy" />
                  <div>
                    <h3>{agent.name}</h3>
                    <p>{agent.title}</p>
                    <span>
                      {agent.location} <ArrowUpRight size={13} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-about-cta">
        <div className="container about-cta">
          <p className="eyebrow is-light">Begin a conversation</p>
          <h2 className="display">The next chapter begins quietly.</h2>
          <p>
            Whether you are searching for a home, considering a sale or simply curious about the
            market, we would be glad to speak.
          </p>
          <div>
            <Link to="/contact" className="button button-light">
              Contact the practice <ArrowRight size={15} />
            </Link>
            <Link to="/properties" className="button button-ghost-light">
              Explore the collection
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
