import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Mail, Phone } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate, statusLabel } from '../../lib/format.js';

const tabs = [
  ['', 'All'],
  ['new', 'New'],
  ['contacted', 'Contacted'],
  ['closed', 'Closed'],
];

export default function EnquiriesAdmin() {
  const { notify } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [status, setStatus] = useState('new');
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    setLoading(true);
    api(`/api/admin/enquiries?${params.toString()}`)
      .then((result) => {
        if (!cancelled) setEnquiries(result.data);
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
  }, [status, refreshKey, notify]);

  async function update(id, nextStatus) {
    try {
      await api(`/api/admin/enquiries/${id}`, { method: 'PATCH', body: { status: nextStatus } });
      notify('Enquiry updated.');
      setRefreshKey((key) => key + 1);
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <p className="eyebrow">Correspondence</p>
          <h2 className="display-sm">Enquiries</h2>
          <p>Every note from a client or prospective buyer, routed to the relevant advisor.</p>
        </div>
        <span className="admin-page-count">{enquiries.length} in view</span>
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
        <div className="admin-loading">Loading correspondence…</div>
      ) : enquiries.length ? (
        <div className="admin-enquiries">
          {enquiries.map((enquiry) => (
            <article key={enquiry.id} className="admin-enquiry-card">
              <div className="admin-enquiry-side">
                <span className={`admin-status admin-status-${enquiry.status}`}>
                  {statusLabel(enquiry.status)}
                </span>
                <small>{formatDate(enquiry.createdAt)}</small>
                <span className="admin-enquiry-type">{enquiry.type}</span>
              </div>
              <div className="admin-enquiry-main">
                <div className="admin-enquiry-head">
                  <div>
                    <h3>{enquiry.name}</h3>
                    <p>{enquiry.accountName ? `Account: ${enquiry.accountName}` : 'Guest enquiry'}</p>
                  </div>
                  {enquiry.property ? (
                    <Link to={`/properties/${enquiry.property.slug}`} className="text-link">
                      {enquiry.property.title} <ArrowUpRight size={13} />
                    </Link>
                  ) : null}
                </div>
                <p className="admin-enquiry-message">{enquiry.message}</p>
                <div className="admin-enquiry-meta">
                  <a href={`mailto:${enquiry.email}`}><Mail size={14} /> {enquiry.email}</a>
                  {enquiry.phone ? <a href={`tel:${enquiry.phone}`}><Phone size={14} /> {enquiry.phone}</a> : null}
                  {enquiry.agentName ? <span>Advisor: {enquiry.agentName}</span> : null}
                </div>
              </div>
              <div className="admin-enquiry-actions">
                {enquiry.status !== 'contacted' ? (
                  <button type="button" onClick={() => update(enquiry.id, 'contacted')}>
                    <Check size={14} /> Mark contacted
                  </button>
                ) : null}
                {enquiry.status !== 'closed' ? (
                  <button type="button" className="button-quiet" onClick={() => update(enquiry.id, 'closed')}>
                    Close
                  </button>
                ) : (
                  <button type="button" className="button-quiet" onClick={() => update(enquiry.id, 'new')}>
                    Reopen
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-empty">
          <p>No enquiries in this view.</p>
        </div>
      )}
    </div>
  );
}
