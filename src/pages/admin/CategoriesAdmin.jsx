import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pencil, Plus, Tags, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useLockBody } from '../../lib/useLockBody.js';

function CategoryModal({ category, onClose, onSaved }) {
  const { notify } = useToast();
  const [form, setForm] = useState({
    name: category?.name || '',
    description: category?.description || '',
    sortOrder: category?.sort_order ?? 0,
  });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useLockBody(true);

  async function submit(event) {
    event.preventDefault();
    setStatus('loading');
    setError('');
    try {
      if (category) {
        await api(`/api/admin/categories/${category.id}`, { method: 'PATCH', body: form });
        notify('Category updated.');
      } else {
        await api('/api/admin/categories', { method: 'POST', body: form });
        notify('Category created.');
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
      <div className="modal-panel admin-category-modal" role="dialog" aria-modal="true">
        <div className="modal-top">
          <div>
            <p className="eyebrow">{category ? 'Edit category' : 'New category'}</p>
            <h2 className="display-sm">{category ? category.name : 'Add a category'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <form className="admin-property-form" onSubmit={submit}>
          <label className="field">
            <span>Category name</span>
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
            />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </label>
          <label className="field">
            <span>Sort order</span>
            <input
              type="number"
              min="0"
              value={form.sortOrder}
              onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))}
            />
          </label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <div className="admin-form-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={status === 'loading'}>
              {status === 'loading' ? 'Saving…' : category ? 'Save changes' : 'Create category'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

export default function CategoriesAdmin() {
  const { notify } = useToast();
  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    api('/api/admin/categories')
      .then((result) => setCategories(result.data))
      .catch((error) => notify(error.message, 'error'));
  }, [refreshKey, notify]);

  async function remove(category) {
    if (!window.confirm(`Delete “${category.name}”?`)) return;
    try {
      await api(`/api/admin/categories/${category.id}`, { method: 'DELETE' });
      notify('Category deleted.');
      setRefreshKey((key) => key + 1);
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <p className="eyebrow">Taxonomy</p>
          <h2 className="display-sm">Property categories</h2>
          <p>Categories organise the public collection and power the search filters.</p>
        </div>
        <button type="button" className="button button-primary" onClick={() => setModal({ mode: 'new' })}>
          <Plus size={15} /> Add category
        </button>
      </div>

      <div className="admin-category-grid">
        {categories.map((category) => (
          <article key={category.id} className="admin-category-card">
            <div className="admin-category-top">
              <Tags size={18} strokeWidth={1.3} />
              <span>{category.property_count} properties</span>
            </div>
            <h3>{category.name}</h3>
            <p>{category.description || 'No description yet.'}</p>
            <div className="admin-category-actions">
              <button type="button" onClick={() => setModal({ mode: 'edit', category })}>
                <Pencil size={14} /> Edit
              </button>
              <button type="button" className="is-danger" onClick={() => remove(category)}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="admin-hint">
        <Tags size={14} />
        A category cannot be deleted while properties are assigned to it.
      </div>

      {modal ? (
        <CategoryModal
          category={modal.category}
          onClose={() => setModal(null)}
          onSaved={() => setRefreshKey((key) => key + 1)}
        />
      ) : null}
    </div>
  );
}
