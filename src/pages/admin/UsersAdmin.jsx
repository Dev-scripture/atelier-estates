import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pencil, Plus, Search, Trash2, UserPlus, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLockBody } from '../../lib/useLockBody.js';
import { formatDate, initials } from '../../lib/format.js';

function UserModal({ user, onClose, onSaved }) {
  const { notify } = useToast();
  const isNew = !user;
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'agent',
    phone: user?.phone || '',
    title: user?.title || '',
    specialization: user?.specialization || '',
    location: user?.location || '',
    avatarUrl: user?.avatarUrl || '',
    bio: user?.bio || '',
  });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useLockBody(true);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setStatus('loading');
    setError('');
    try {
      if (isNew) {
        await api('/api/admin/users', { method: 'POST', body: form });
        notify('User created.');
      } else {
        await api(`/api/admin/users/${user.id}`, { method: 'PATCH', body: form });
        notify('User updated.');
      }
      onSaved();
      onClose();
    } catch (requestError) {
      setError(requestError.message);
      setStatus('error');
    }
  }

  return createPortal(
    <div className="modal-backdrop admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-panel admin-user-modal" role="dialog" aria-modal="true">
        <div className="modal-top">
          <div>
            <p className="eyebrow">{isNew ? 'New account' : 'Edit account'}</p>
            <h2 className="display-sm">{isNew ? 'Add a user or agent' : user.name}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <form className="admin-property-form" onSubmit={submit}>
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
                disabled={!isNew}
              />
            </label>
          </div>
          {isNew ? (
            <label className="field">
              <span>Temporary password</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => update('password', event.target.value)}
                required
                minLength={8}
              />
            </label>
          ) : null}
          <div className="form-grid form-grid-two">
            <label className="field">
              <span>Role</span>
              <select value={form.role} onChange={(event) => update('role', event.target.value)}>
                <option value="user">Client</option>
                <option value="agent">Agent / advisor</option>
                <option value="admin">Administrator</option>
              </select>
            </label>
            <label className="field">
              <span>Telephone</span>
              <input value={form.phone} onChange={(event) => update('phone', event.target.value)} />
            </label>
          </div>
          {form.role === 'agent' || form.role === 'admin' ? (
            <>
              <div className="form-grid form-grid-two">
                <label className="field">
                  <span>Title</span>
                  <input value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="Senior Partner" />
                </label>
                <label className="field">
                  <span>Location</span>
                  <input value={form.location} onChange={(event) => update('location', event.target.value)} placeholder="London" />
                </label>
              </div>
              <label className="field">
                <span>Specialisation</span>
                <input
                  value={form.specialization}
                  onChange={(event) => update('specialization', event.target.value)}
                  placeholder="Prime Central London & Country Estates"
                />
              </label>
              <label className="field">
                <span>Portrait URL <em>optional</em></span>
                <input
                  value={form.avatarUrl}
                  onChange={(event) => update('avatarUrl', event.target.value)}
                  placeholder="/images/agents/name.webp or https://…"
                />
              </label>
              <label className="field">
                <span>Biography</span>
                <textarea rows={4} value={form.bio} onChange={(event) => update('bio', event.target.value)} />
              </label>
            </>
          ) : null}
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <div className="admin-form-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={status === 'loading'}>
              {status === 'loading' ? 'Saving…' : isNew ? 'Create account' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

export default function UsersAdmin() {
  const { user: currentUser } = useAuth();
  const { notify } = useToast();
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    setLoading(true);
    api(`/api/admin/users?${params.toString()}`)
      .then((result) => {
        if (!cancelled) setUsers(result.data);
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
  }, [search, refreshKey, notify]);

  function refresh() {
    setRefreshKey((key) => key + 1);
  }

  async function changeRole(user, role) {
    try {
      await api(`/api/admin/users/${user.id}`, { method: 'PATCH', body: { role } });
      notify('Role updated.');
      refresh();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function remove(user) {
    if (!window.confirm(`Remove ${user.name}? Their listings will remain but become unassigned.`)) return;
    try {
      await api(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      notify('User removed.');
      refresh();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    setSearch(query.trim());
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <p className="eyebrow">People</p>
          <h2 className="display-sm">Users & agents</h2>
          <p>Manage client accounts, advisor profiles and administrative access.</p>
        </div>
        <button type="button" className="button button-primary" onClick={() => setModal({ mode: 'new' })}>
          <UserPlus size={15} /> Add user
        </button>
      </div>

      <div className="admin-toolbar">
        <div className="admin-toolbar-note">
          <Plus size={14} /> Roles are enforced by the API, not just the interface.
        </div>
        <form className="admin-search" onSubmit={submitSearch}>
          <Search size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or email"
            aria-label="Search users"
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table admin-users-table">
          <thead>
            <tr>
              <th>Person</th>
              <th>Role</th>
              <th>Location</th>
              <th>Listings</th>
              <th>Enquiries</th>
              <th>Joined</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="admin-table-loading">Loading accounts…</td></tr>
            ) : users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="admin-user-cell">
                    <span>{initials(user.name)}</span>
                    <div>
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <select
                    className={`admin-role-select role-${user.role}`}
                    value={user.role}
                    onChange={(event) => changeRole(user, event.target.value)}
                    disabled={user.id === currentUser?.id}
                  >
                    <option value="user">Client</option>
                    <option value="agent">Agent</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>{user.location || '—'}</td>
                <td>{user.propertyCount}</td>
                <td>{user.enquiryCount}</td>
                <td>{formatDate(user.createdAt)}</td>
                <td>
                  <div className="admin-table-actions">
                    <button type="button" onClick={() => setModal({ mode: 'edit', user })} title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="is-danger"
                      onClick={() => remove(user)}
                      disabled={user.id === currentUser?.id}
                      title="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="admin-user-summary">
        <div>
          <span>Administrators</span>
          <strong>{users.filter((user) => user.role === 'admin').length}</strong>
        </div>
        <div>
          <span>Advisors</span>
          <strong>{users.filter((user) => user.role === 'agent').length}</strong>
        </div>
        <div>
          <span>Clients</span>
          <strong>{users.filter((user) => user.role === 'user').length}</strong>
        </div>
      </div>

      {modal ? (
        <UserModal
          user={modal.user}
          onClose={() => setModal(null)}
          onSaved={refresh}
        />
      ) : null}
    </div>
  );
}
