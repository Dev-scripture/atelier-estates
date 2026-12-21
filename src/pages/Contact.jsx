import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/PageHero.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';

const offices = [
  ['London', '12 Eaton Mews North', 'Belgravia, London SW1X', '+44 20 7946 0100'],
  ['Dubai', 'Marina Gate 1', 'Dubai Marina, Dubai', '+971 4 555 0190'],
  ['New York', '432 Park Avenue', 'Manhattan, New York', '+1 212 555 0188'],
  ['Lagos', 'Bourdillon Road', 'Ikoyi, Lagos', '+234 1 460 2280'],
];

export default function Contact() {
  return (
    <>
      <Seo
        title="Contact"
        description="Contact ATELIER ESTATES in London, Dubai, New York, Lagos, Cape Town and Monaco."
        image="/images/editorial/experience.webp"
      />
      <PageHero
        eyebrow="Contact"
        title="A conversation, not a form."
        description="Tell us what you are looking for, or what you are considering selling. An advisor will respond personally."
        image="/images/editorial/experience.webp"
        compact
      />

      <section className="section contact-section">
        <div className="container contact-grid">
          <div className="contact-copy">
            <p className="eyebrow">The practice</p>
            <h2 className="display">We are listening.</h2>
            <p>
              For a private conversation about buying, selling or renting an exceptional property,
              write to us below or contact an office directly.
            </p>
            <div className="contact-direct">
              <a href="mailto:concierge@atelierestates.com">
                <Mail size={17} strokeWidth={1.4} />
                <span>
                  <small>Email</small>
                  concierge@atelierestates.com
                </span>
              </a>
              <a href="tel:+442079460100">
                <Phone size={17} strokeWidth={1.4} />
                <span>
                  <small>Telephone</small>
                  +44 20 7946 0100
                </span>
              </a>
            </div>
            <div className="contact-offices">
              {offices.map(([city, line1, line2, phone]) => (
                <div key={city}>
                  <h3>{city}</h3>
                  <p>
                    {line1}
                    <br />
                    {line2}
                  </p>
                  <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
                </div>
              ))}
            </div>
          </div>
          <div className="contact-form-wrap">
            <EnquiryForm
              type="general"
              title="Write to the practice"
              description="We read every message. Please include a little context so we can route your enquiry to the right advisor."
              buttonLabel="Send message"
              defaultMessage=""
            />
          </div>
        </div>
      </section>

      <section className="section section-contact-cta">
        <div className="container contact-cta">
          <div>
            <p className="eyebrow is-light">For property owners</p>
            <h2 className="display">Considering a sale?</h2>
          </div>
          <p>
            We would be glad to offer a confidential view of the market and a considered opinion on
            the value of your home.
          </p>
          <Link to="/sell" className="button button-light">
            List your property
          </Link>
        </div>
      </section>
    </>
  );
}
