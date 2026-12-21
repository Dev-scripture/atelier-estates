import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import Seo from '../components/Seo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function SignIn() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/profile';
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setStatus('loading');
    setError('');
    try {
      await login(form);
      notify('Welcome back.');
      navigate(redirect, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      setStatus('error');
    }
  }

  function useDemo(kind) {
    setForm(
      kind === 'admin'
        ? { email: 'admin@atelierestates.com', password: 'Atelier!Admin2026' }
        : { email: 'demo@atelierestates.com', password: 'Atelier!Demo2026' },
    );
  }

  return (
    <AuthLayout
      image="/images/editorial/interior-detail.webp"
      eyebrow="Private access"
      title="Welcome back."
      intro="Sign in to revisit saved residences, enquiries and private viewing appointments."
      quote="A home is the quiet architecture of a life."
    >
      <Seo title="Sign in" description="Sign in to your ATELIER ESTATES account." noindex />
      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>Email address</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            required
            autoComplete="email"
          />
        </label>
        <label className="field">
          <span>Password</span>
          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>
        <div className="auth-form-row">
          <Link to="/forgot-password" className="text-link">
            Forgot password?
          </Link>
        </div>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        <button type="submit" className="button button-primary auth-submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Signing in…' : 'Sign in'}
          <ArrowRight size={15} strokeWidth={1.5} />
        </button>
      </form>

      <p className="auth-switch">
        New to ATELIER ESTATES? <Link to="/register">Create an account</Link>
      </p>

      {import.meta.env.DEV ? (
        <div className="demo-access">
          <p className="eyebrow">Development access</p>
          <p>Use a demonstration account to explore the complete platform.</p>
          <div>
            <button type="button" onClick={() => useDemo('client')}>
              Client demo
            </button>
            <button type="button" onClick={() => useDemo('admin')}>
              Administrator demo
            </button>
          </div>
        </div>
      ) : null}
    </AuthLayout>
  );
}
