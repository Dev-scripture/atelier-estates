import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { isDemoMode } from '../lib/demoMode.js';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function Layout() {
  const location = useLocation();
  return (
    <div className={`site-shell ${isDemoMode ? 'has-demo-banner' : ''}`}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <ScrollToTop />
      <Header />
      <main id="main-content">
        <div className="page-transition" key={location.pathname}>
          <Outlet />
        </div>
      </main>
      <Footer />
      {isDemoMode ? (
        <div className="demo-banner" role="note">
          <span>Static GitHub Pages preview · browsing is live; accounts, enquiries and the admin studio need the Node API.</span>
          <a href="https://github.com/Dev-scripture/atelier-estates#quick-start" target="_blank" rel="noreferrer">
            Run the full app
          </a>
        </div>
      ) : null}
    </div>
  );
}
