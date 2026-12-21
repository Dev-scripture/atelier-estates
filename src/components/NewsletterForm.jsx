import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '../lib/api.js';

export default function NewsletterForm({ light = false }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const result = await api('/api/newsletter', { method: 'POST', body: { email } });
      setStatus('success');
      setMessage(result.data.message);
      setEmail('');
    } catch (requestError) {
      setStatus('error');
      setError(requestError.message);
    }
  }

  if (status === 'success') {
    return (
      <div className={`newsletter-success ${light ? 'is-light' : ''}`} role="status">
        <Check size={18} strokeWidth={1.5} />
        <p>{message}</p>
      </div>
    );
  }

  return (
    <form className={`newsletter-form ${light ? 'is-light' : ''}`} onSubmit={submit}>
      <label className="sr-only" htmlFor="newsletter-email">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email address"
        autoComplete="email"
      />
      <button type="submit" className="button button-primary" disabled={status === 'loading'}>
        {status === 'loading' ? 'Joining…' : 'Subscribe'}
        <ArrowRight size={14} strokeWidth={1.5} />
      </button>
      {error ? <p className="form-error newsletter-error">{error}</p> : null}
    </form>
  );
}
