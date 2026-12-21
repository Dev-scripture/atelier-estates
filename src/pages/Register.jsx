import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import Seo from '../components/Seo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/profile';
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('idle');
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
      await register({ name: form.name, email: form.email, password: form.password });
      notify('Your account is ready.');
      navigate(redirect, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      setStatus('error');
    }
  }

  const checks = [
    [form.password.length >= 8, 'At least 8 characters'],
    [/[a-z]/.test(form.password), 'One lowercase letter'],
    [/[A-Z]/.test(form.password), 'One uppercase letter'],
    [/[0-9]/.test(form.password), 'One number'],
  ];

  return (
    <AuthLayout
      image="/images/hero.webp"
      eyebrow="A private collection"
      title="Create your account."
      intro="Save residences, arrange viewings and receive private previews from the ATELIER collection."
      quote="The best houses are never simply found. They are understood."
    >
      <Seo title="Create an account" description="Create an ATELIER ESTATES account to save properties and arrange viewings." noindex />
      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>Full name</span>
          <input
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            required
            minLength={2}
            autoComplete="name"
          />
        </label>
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
              autoComplete="new-password"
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
        <ul className="password-checks">
          {checks.map(([passed, label]) => (
            <li key={label} className={passed ? 'is-passed' : ''}>
              <Check size={12} strokeWidth={1.6} /> {label}
            </li>
          ))}
        </ul>
        <label className="field">
          <span>Confirm password</span>
          <input
            type={showPassword ? 'text' : 'password'}
            value={form.confirm}
            onChange={(event) => setForm((current) => ({ ...current, confirm: event.target.value }))}
            required
            autoComplete="new-password"
          />
        </label>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        <button type="submit" className="button button-primary auth-submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Creating account…' : 'Create account'}
          <ArrowRight size={15} strokeWidth={1.5} />
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/sign-in">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
