import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import Seo from '../components/Seo.jsx';
import { api } from '../lib/api.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const result = await api('/api/auth/forgot-password', { method: 'POST', body: { email } });
      setMessage(result.data.message);
      setDevResetUrl(result.data.devResetUrl || '');
      setStatus('success');
    } catch (requestError) {
      setError(requestError.message);
      setStatus('error');
    }
  }

  return (
    <AuthLayout
      image="/images/editorial/about-detail.webp"
      eyebrow="Account recovery"
      title="A new key."
      intro="Enter the email address associated with your account and we will create a secure reset link."
      quote="Every house keeps a little of the people who have lived in it."
    >
      <Seo title="Reset your password" description="Request a secure ATELIER ESTATES password reset link." noindex />
      {status === 'success' ? (
        <div className="auth-success" role="status">
          <span className="success-icon">
            <Mail size={18} strokeWidth={1.5} />
          </span>
          <h2>Check your inbox.</h2>
          <p>{message}</p>
          {devResetUrl ? (
            <div className="dev-reset">
              <p>Development mode — no email service is configured. Use this secure link:</p>
              <a href={devResetUrl} className="button button-outline">
                Open reset link
              </a>
            </div>
          ) : null}
          <Link to="/sign-in" className="text-link">
            Return to sign in <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          <label className="field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
            />
          </label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button type="submit" className="button button-primary auth-submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Creating link…' : 'Send reset link'}
            <ArrowRight size={15} strokeWidth={1.5} />
          </button>
          <p className="auth-switch">
            Remembered it? <Link to="/sign-in">Sign in</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
