import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Check, Clock3, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate, formatDateLong, statusLabel, timeLabel } from '../../lib/format.js';

const tabs = [
  ['', 'All'],
  ['pending', 'Pending'],
  ['confirmed', 'Confirmed'],
  ['cancelled', 'Cancelled'],
];

export default function ViewingsAdmin() {
  const { notify } = useToast();
  const [viewings, setViewings] = useState([]);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api('/api/admin/viewings')
      .then((result) => {
        if (cancelled) return;
        setViewings(result.data);
      })
      .catch((error) => {
        if (!cancelled) notify(error.message, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey, notify]);

  async function update(id, nextStatus) {
    try {
      await api(`/api/admin/viewings/${id}`, { method: 'PATCH', body: { status: nextStatus } });
      notify('Viewing updated.');
      setRefreshKey((key) => key + 1);
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  const visible = status ? viewings.filter((viewing) => viewing.status === status) : viewings;

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <p className="eyebrow">Appointments</p>
          <h2 className="display-sm">Scheduled viewings</h2>
          <p>Confirm, decline or review private viewing requests across the collection.</p>
        </div>
        <span className="admin-page-count">{visible.length} in view</span>
      </div>

      <div className="admin-toolbar">
        <div className="admin-tabs">
          {tabs.map(([value, label]) => (
            <button
              key={label}
              type="button"
              className={status === value ? 'is-active' : ''}
              onClick={() => setStatus(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="admin-loading">Loading viewing diary…</div>
      ) : visible.length ? (
        <div className="admin-viewings">
          {visible.map((viewing) => (
            <article key={viewing.id} className="admin-viewing-card">
              <div className="admin-viewing-date">
                <CalendarDays size={18} strokeWidth={1.3} />
                <strong>{formatDateLong(viewing.preferredDate)}</strong>
                <span><Clock3 size={13} /> {timeLabel(viewing.preferredTime)}</span>
              </div>
              <div className="admin-viewing-main">
                <div className="admin-viewing-head">
                  <span className={`admin-status admin-status-${viewing.status}`}>
                    {statusLabel(viewing.status)}
                  </span>
                  <small>Requested {formatDate(viewing.createdAt)}</small>
                </div>
                <h3>
                  <Link to={`/properties/${viewing.property.slug}`}>
                    {viewing.property.title} <ArrowUpRight size={13} />
                  </Link>
                </h3>
                <p>{viewing.name} · {viewing.email}{viewing.phone ? ` · ${viewing.phone}` : ''}</p>
                {viewing.notes ? <blockquote>{viewing.notes}</blockquote> : null}
                <div className="admin-viewing-meta">
                  {viewing.agentName ? <span>Advisor: {viewing.agentName}</span> : null}
                  {viewing.accountName ? <span>Account: {viewing.accountName}</span> : null}
                </div>
              </div>
              <div className="admin-viewing-actions">
                {viewing.status !== 'confirmed' ? (
                  <button type="button" onClick={() => update(viewing.id, 'confirmed')}>
                    <Check size={14} /> Confirm
                  </button>
                ) : null}
                {viewing.status !== 'cancelled' ? (
                  <button type="button" className="button-quiet" onClick={() => update(viewing.id, 'cancelled')}>
                    <X size={14} /> Cancel
                  </button>
                ) : (
                  <button type="button" className="button-quiet" onClick={() => update(viewing.id, 'pending')}>
                    Reopen
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-empty">
          <p>No viewings in this view.</p>
        </div>
      )}
    </div>
  );
}
