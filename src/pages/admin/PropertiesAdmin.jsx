import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Eye,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate, formatPrice, statusLabel, thumb } from '../../lib/format.js';
import PropertyModal from './PropertyModal.jsx';
import Pagination from '../../components/Pagination.jsx';

const tabs = [
  ['', 'All'],
  ['pending', 'Pending'],
  ['approved', 'Live'],
  ['rejected', 'Declined'],
  ['archived', 'Archived'],
];

export default function PropertiesAdmin() {
  const { notify } = useToast();
  const [properties, setProperties] = useState([]);
  const [agents, setAgents] = useState([]);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    api('/api/agents')
      .then((result) => setAgents(result.data))
      .catch(() => setAgents([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (search) params.set('q', search);
    params.set('page', page);
    params.set('limit', 20);
    setLoading(true);
    api(`/api/admin/properties?${params.toString()}`)
      .then((result) => {
        if (cancelled) return;
        setProperties(result.data);
        setMeta(result.meta);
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
  }, [status, search, page, refreshKey, notify]);

  function refresh() {
    setRefreshKey((key) => key + 1);
  }

  async function updateStatus(id, nextStatus) {
    try {
      await api(`/api/admin/properties/${id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      notify(nextStatus === 'approved' ? 'Property published.' : `Property ${nextStatus}.`);
      refresh();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function toggleFlag(property, field) {
    try {
      await api(`/api/admin/properties/${property.id}/featured`, {
        method: 'PATCH',
        body: {
          featured: field === 'featured' ? !property.featured : property.featured,
          signature: field === 'signature' ? !property.signature : property.signature,
        },
      });
      notify('Collection flags updated.');
      refresh();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function remove(property) {
    if (!window.confirm(`Delete “${property.title}”? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/properties/${property.id}`, { method: 'DELETE' });
      notify('Property deleted.');
      refresh();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    setSearch(query.trim());
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <p className="eyebrow">The collection</p>
          <h2 className="display-sm">Properties</h2>
          <p>Manage every listing, review submissions and curate the public collection.</p>
        </div>
        <button type="button" className="button button-primary" onClick={() => setModal({ mode: 'create' })}>
          <Plus size={15} /> Add property
        </button>
      </div>

      <div className="admin-toolbar">
        <div className="admin-tabs">
          {tabs.map(([value, label]) => (
            <button
              key={label}
              type="button"
              className={status === value ? 'is-active' : ''}
              onClick={() => {
                setStatus(value);
                setPage(1);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <form className="admin-search" onSubmit={submitSearch}>
          <Search size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, city or address"
            aria-label="Search properties"
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Residence</th>
              <th>Location</th>
              <th>Price</th>
              <th>Status</th>
              <th>Collection</th>
              <th>Added</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="admin-table-loading">Loading the collection…</td>
              </tr>
            ) : properties.length ? (
              properties.map((property) => (
                <tr key={property.id}>
                  <td>
                    <div className="admin-table-property">
                      <img src={thumb(property.images?.[0]?.url)} alt="" />
                      <div>
                        <strong>{property.title}</strong>
                        <span>{property.category} · {property.bedrooms} bed</span>
                      </div>
                    </div>
                  </td>
                  <td>{property.location}</td>
                  <td>{formatPrice(property.price, property.listingType)}</td>
                  <td>
                    <span className={`admin-status admin-status-${property.status}`}>
                      {statusLabel(property.status)}
                    </span>
                  </td>
                  <td>
                    <div className="admin-flag-buttons">
                      <button
                        type="button"
                        className={property.featured ? 'is-active' : ''}
                        onClick={() => toggleFlag(property, 'featured')}
                        aria-label="Toggle featured"
                        title="Featured"
                      >
                        <Star size={13} fill={property.featured ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        className={property.signature ? 'is-active' : ''}
                        onClick={() => toggleFlag(property, 'signature')}
                        aria-label="Toggle signature collection"
                        title="Signature collection"
                      >
                        <span>SC</span>
                      </button>
                    </div>
                  </td>
                  <td>{formatDate(property.createdAt)}</td>
                  <td>
                    <div className="admin-table-actions">
                      {property.status === 'pending' ? (
                        <>
                          <button type="button" onClick={() => updateStatus(property.id, 'approved')} title="Approve">
                            <Check size={14} />
                          </button>
                          <button type="button" onClick={() => updateStatus(property.id, 'rejected')} title="Reject">
                            <X size={14} />
                          </button>
                        </>
                      ) : null}
                      <Link to={`/properties/${property.slug}`} title="View">
                        <Eye size={14} />
                      </Link>
                      <button type="button" onClick={() => setModal({ mode: 'edit', property })} title="Edit">
                        <Pencil size={14} />
                      </button>
                      <button type="button" className="is-danger" onClick={() => remove(property)} title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="admin-table-loading">No properties match this view.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="admin-pagination">
        <span>{meta ? `${meta.total} properties` : ''}</span>
        {meta ? <Pagination page={meta.page} pages={meta.pages} onChange={setPage} /> : null}
      </div>

      {modal ? (
        <PropertyModal
          key={modal.property?.id || 'new'}
          property={modal.property}
          agents={agents}
          onClose={() => setModal(null)}
          onSaved={refresh}
        />
      ) : null}

      <div className="admin-hint">
        <ArrowUpRight size={14} />
        Pending listings are invisible on the public site until approved.
      </div>
    </div>
  );
}
