import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { assetUrl } from '../lib/format.js';
import { isDemoMode } from '../lib/demoMode.js';

export default function AuthLayout({ image, eyebrow, title, intro, children, quote }) {
  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <img src={assetUrl(image)} alt="" />
        <div className="auth-visual-shade" />
        <Link to="/" className="wordmark wordmark-light auth-wordmark">
          <span>ATELIER</span>
          <small>ESTATES</small>
        </Link>
        <div className="auth-quote">
          <p>“{quote || 'Architecture is the thoughtful making of space.'}”</p>
          <span>ATELIER ESTATES</span>
        </div>
      </div>
      <div className="auth-panel">
        <div className="auth-panel-top">
          <Link to="/" className="auth-back">
            <ArrowLeft size={15} strokeWidth={1.4} /> Return to the collection
          </Link>
        </div>
        <div className="auth-content">
          {isDemoMode ? (
            <p className="auth-demo-note">
              Static GitHub Pages preview — accounts are disabled.{' '}
              <a href="https://github.com/Dev-scripture/atelier-estates#quick-start" target="_blank" rel="noreferrer">
                Run the full app
              </a>
            </p>
          ) : null}
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display auth-title">{title}</h1>
          {intro ? <p className="auth-intro">{intro}</p> : null}
          {children}
        </div>
        <p className="auth-legal">
          By continuing you agree to our <Link to="/terms">Terms</Link> and{' '}
          <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
