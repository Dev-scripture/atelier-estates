import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, CalendarDays, Check, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLockBody } from '../lib/useLockBody.js';

const times = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
];

export default function ViewingModal({ property, open, onClose }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    preferredDate: '',
    preferredTime: '11:00',
    notes: '',
  });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useLockBody(open);

  useEffect(() => {
    if (!open) return undefined;
    setStatus('idle');
    setError('');
    setMessage('');
    setForm((current) => ({
      ...current,
      name: current.name || user?.name || '',
      email: current.email || user?.email || '',
      phone: current.phone || user?.phone || '',
    }));
    function onKey(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, user]);

  if (!open) return null;
  const today = new Date().toISOString().slice(0, 10);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const result = await api('/api/viewings', {
        method: 'POST',
        body: { ...form, propertyId: property.id },
      });
      setStatus('success');
      setMessage(result.data.message);
      notify('Your viewing request has been received.');
    } catch (requestError) {
      setStatus('error');
      setError(requestError.message);
    }
  }

  return createPortal(
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-panel viewing-modal" role="dialog" aria-modal="true" aria-labelledby="viewing-title">
        <div className="modal-top">
          <div>
            <p className="eyebrow">Private viewing</p>
            <h2 id="viewing-title" className="display">{property.title}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close viewing form">
            <X size={20} strokeWidth={1.4} />
          </button>
        </div>

        {status === 'success' ? (
          <div className="viewing-success" role="status">
            <span className="success-icon">
              <Check size={20} strokeWidth={1.6} />
            </span>
            <h3>Your request is with our team.</h3>
            <p>{message}</p>
            <div className="viewing-summary">
              <CalendarDays size={17} strokeWidth={1.4} />
              <span>
                {form.preferredDate} at {form.preferredTime}
              </span>
            </div>
            <button type="button" className="button button-primary" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <form className="viewing-form" onSubmit={submit}>
            <p className="form-intro">
              Choose a preferred date and time. Our advisor will confirm the appointment personally.
            </p>
            <div className="form-grid form-grid-two">
              <label className="field">
                <span>Full name</span>
                <input value={form.name} onChange={(event) => update('name', event.target.value)} required />
              </label>
              <label className="field">
                <span>Email address</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  required
                />
              </label>
            </div>
            <div className="form-grid form-grid-two">
              <label className="field">
                <span>Preferred date</span>
                <input
                  type="date"
                  min={today}
                  value={form.preferredDate}
                  onChange={(event) => update('preferredDate', event.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Preferred time</span>
                <select value={form.preferredTime} onChange={(event) => update('preferredTime', event.target.value)}>
                  {times.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-grid form-grid-two">
              <label className="field">
                <span>Telephone <em>optional</em></span>
                <input type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} />
              </label>
              <label className="field">
                <span>Notes <em>optional</em></span>
                <input
                  value={form.notes}
                  onChange={(event) => update('notes', event.target.value)}
                  placeholder="Anything we should know?"
                />
              </label>
            </div>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button type="submit" className="button button-primary form-submit" disabled={status === 'loading'}>
              {status === 'loading' ? 'Requesting…' : 'Request viewing'}
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
