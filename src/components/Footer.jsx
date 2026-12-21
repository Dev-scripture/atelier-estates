import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const social = [
  ['Instagram', 'https://www.instagram.com/'],
  ['LinkedIn', 'https://www.linkedin.com/'],
  ['Pinterest', 'https://www.pinterest.com/'],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Link to="/" className="wordmark wordmark-light">
            <span>ATELIER</span>
            <small>ESTATES</small>
          </Link>
          <p>
            An international real estate practice representing exceptional homes, architectural
            masterpieces and private estates in the world’s most considered addresses.
          </p>
          <a href="mailto:concierge@atelierestates.com" className="footer-email">
            concierge@atelierestates.com <ArrowUpRight size={14} strokeWidth={1.4} />
          </a>
        </div>

        <div className="footer-column">
          <p className="eyebrow is-light">Explore</p>
          <Link to="/properties?listingType=buy">Buy properties</Link>
          <Link to="/properties?listingType=rent">Rent properties</Link>
          <Link to="/sell">Sell with us</Link>
          <Link to="/developments">Developments</Link>
          <Link to="/agents">Our advisors</Link>
        </div>

        <div className="footer-column">
          <p className="eyebrow is-light">The practice</p>
          <Link to="/about">About ATELIER</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms & conditions</Link>
          <Link to="/credits">Photography credits</Link>
        </div>

        <div className="footer-column footer-offices">
          <p className="eyebrow is-light">Offices</p>
          <span>London</span>
          <span>Dubai</span>
          <span>New York</span>
          <span>Lagos</span>
          <span>Cape Town</span>
          <p className="footer-hours">Monday – Friday, 09:00 – 18:00 GMT</p>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} ATELIER ESTATES. All rights reserved.</p>
        <div className="footer-social">
          {social.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer">
              {label}
            </a>
          ))}
        </div>
        <p className="footer-note">Exceptional Properties. Extraordinary Living.</p>
      </div>

      <div className="footer-watermark" aria-hidden="true">
        ATELIER
      </div>
    </footer>
  );
}
