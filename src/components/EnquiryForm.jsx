import { useId, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function EnquiryForm({
  propertyId,
  agentId,
  type = 'property',
  title = 'Make an enquiry',
  description,
  buttonLabel = 'Send enquiry',
  compact = false,
  defaultMessage = '',
}) {
  const { user } = useAuth();
  const { notify } = useToast();
  const id = useId();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: defaultMessage,
  });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const result = await api('/api/enquiries', {
        method: 'POST',
        body: {
          ...form,
          propertyId: propertyId || null,
          agentId: agentId || null,
          type,
        },
      });
      setStatus('success');
      setSent(result.data.message);
      notify('Your enquiry has been sent.');
      setForm((current) => ({ ...current, message: '' }));
    } catch (requestError) {
      setStatus('error');
      setError(requestError.message);
    }
  }

  if (status === 'success') {
    return (
      <div className={`enquiry-success ${compact ? 'is-compact' : ''}`} role="status">
        <span className="success-icon">
          <Check size={18} strokeWidth={1.6} />
        </span>
        <h3>Thank you. Your note is with us.</h3>
        <p>{sent}</p>
        <button type="button" className="text-link" onClick={() => setStatus('idle')}>
          Send another enquiry <ArrowRight size={14} strokeWidth={1.4} />
        </button>
      </div>
    );
  }

  return (
    <form className={`enquiry-form ${compact ? 'is-compact' : ''}`} onSubmit={submit}>
      {title ? <h3 className="form-title">{title}</h3> : null}
      {description ? <p className="form-intro">{description}</p> : null}
      <div className="form-grid form-grid-two">
        <label className="field">
          <span>Full name</span>
          <input
            id={`${id}-name`}
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            required
            autoComplete="name"
            minLength={2}
          />
        </label>
        <label className="field">
          <span>Email address</span>
          <input
            id={`${id}-email`}
            type="email"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            required
            autoComplete="email"
          />
        </label>
      </div>
      <label className="field">
        <span>Telephone <em>optional</em></span>
        <input
          id={`${id}-phone`}
          type="tel"
          value={form.phone}
          onChange={(event) => update('phone', event.target.value)}
          autoComplete="tel"
        />
      </label>
      <label className="field">
        <span>Message</span>
        <textarea
          id={`${id}-message`}
          rows={compact ? 4 : 5}
          value={form.message}
          onChange={(event) => update('message', event.target.value)}
          required
          minLength={10}
          placeholder="Tell us what you are looking for, or when you would like to visit."
        />
      </label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button type="submit" className="button button-primary form-submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Sending…' : buttonLabel}
        <ArrowRight size={15} strokeWidth={1.5} />
      </button>
      <p className="form-fineprint">
        Your details are used only to respond to this enquiry. We never sell personal information.
      </p>
    </form>
  );
}
