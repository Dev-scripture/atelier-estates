import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Seo from '../components/Seo.jsx';

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="The page you requested could not be found." noindex />
      <section className="not-found">
        <div className="container">
          <p className="eyebrow">404</p>
          <h1 className="display">A room that isn’t there.</h1>
          <p>
            The page you are looking for may have moved, or the address may be incomplete. Return to
            the collection and begin again.
          </p>
          <div>
            <Link to="/" className="button button-primary">
              <ArrowLeft size={15} /> Return home
            </Link>
            <Link to="/properties" className="button button-outline">
              Browse properties
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
