import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import Seo from '../components/Seo.jsx';
import { api } from '../lib/api.js';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (form.password !== form.confirm) {
      setError('The passwords do not match.');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      const result = await api('/api/auth/reset-password', {
        method: 'POST',
        body: { token, password: form.password },
      });
      setMessage(result.data.message);
      setStatus('success');
    } catch (requestError) {
      setError(requestError.message);
      setStatus('error');
    }
  }

  return (
    <AuthLayout
      image="/images/editorial/art-of-living-main.webp"
      eyebrow="Account recovery"
      title="Choose a new password."
      intro="Use at least eight characters, including an uppercase letter and a number."
      quote="Light, proportion, and the quiet pleasure of a well-made room."
    >
      <Seo title="Choose a new password" description="Choose a new password for your ATELIER ESTATES account." noindex />
      {!token ? (
        <div className="auth-success">
          <h2>This link is incomplete.</h2>
          <p>Please request a new password reset link to continue.</p>
          <Link to="/forgot-password" className="button button-outline">
            Request a new link
          </Link>
        </div>
      ) : status === 'success' ? (
        <div className="auth-success" role="status">
          <span className="success-icon">
            <Check size={18} strokeWidth={1.6} />
          </span>
          <h2>Your password is updated.</h2>
          <p>{message}</p>
          <Link to="/sign-in" className="button button-primary">
            Sign in <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          <label className="field">
            <span>New password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              required
              autoComplete="new-password"
              minLength={8}
            />
          </label>
          <label className="field">
            <span>Confirm new password</span>
            <input
              type="password"
              value={form.confirm}
              onChange={(event) => setForm((current) => ({ ...current, confirm: event.target.value }))}
              required
              autoComplete="new-password"
              minLength={8}
            />
          </label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button type="submit" className="button button-primary auth-submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Updating…' : 'Update password'}
            <ArrowRight size={15} strokeWidth={1.5} />
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
