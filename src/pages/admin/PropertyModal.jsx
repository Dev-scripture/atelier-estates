import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { api, uploadImages } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useLockBody } from '../../lib/useLockBody.js';
import { assetUrl } from '../../lib/format.js';

const categories = [
  'Luxury Villas',
  'Modern Apartments',
  'Penthouses',
  'Waterfront Homes',
  'Contemporary Houses',
  'Luxury Estates',
];

const blank = {
  title: '',
  description: '',
  address: '',
  city: '',
  country: '',
  latitude: '',
  longitude: '',
  category: 'Luxury Villas',
  listingType: 'buy',
  price: '',
  bedrooms: '4',
  bathrooms: '4',
  areaSqm: '',
  yearBuilt: '',
  features: '',
  amenities: '',
  agentId: '',
  status: 'approved',
  featured: false,
  signature: false,
  contactName: '',
  contactEmail: '',
  contactPhone: '',
};

export default function PropertyModal({ property, agents, onClose, onSaved }) {
  const { notify } = useToast();
  const fileInput = useRef(null);
  const [form, setForm] = useState(() => {
    if (!property) return blank;
    return {
      title: property.title || '',
      description: property.description || '',
      address: property.address || '',
      city: property.city || '',
      country: property.country || '',
      latitude: property.latitude ?? '',
      longitude: property.longitude ?? '',
      category: property.category || 'Luxury Villas',
      listingType: property.listingType || 'buy',
      price: property.price ?? '',
      bedrooms: property.bedrooms ?? 4,
      bathrooms: property.bathrooms ?? 4,
      areaSqm: property.areaSqm ?? '',
      yearBuilt: property.yearBuilt ?? '',
      features: (property.features || []).join(', '),
      amenities: (property.amenities || []).join(', '),
      agentId: property.agent?.id ?? '',
      status: property.status || 'approved',
      featured: Boolean(property.featured),
      signature: Boolean(property.signature),
      contactName: property.contact?.name || '',
      contactEmail: property.contact?.email || '',
      contactPhone: property.contact?.phone || '',
    };
  });
  const [images, setImages] = useState(() => (property?.images || []).map((image) => image.url));
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useLockBody(true);

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleUpload(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const result = await uploadImages(files);
      setImages((current) => [...current, ...result.data.urls].slice(0, 12));
      notify('Photographs uploaded.');
    } catch (uploadError) {
      notify(uploadError.message, 'error');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  function addImageUrl() {
    if (!imageUrl.trim()) return;
    setImages((current) => [...current, imageUrl.trim()].slice(0, 12));
    setImageUrl('');
  }

  async function submit(event) {
    event.preventDefault();
    if (!images.length) {
      setError('Add at least one photograph.');
      return;
    }
    setStatus('loading');
    setError('');
    const payload = {
      ...form,
      price: Number(form.price),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      areaSqm: Number(form.areaSqm),
      yearBuilt: form.yearBuilt ? Number(form.yearBuilt) : null,
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
      agentId: form.agentId ? Number(form.agentId) : null,
      features: form.features.split(',').map((item) => item.trim()).filter(Boolean),
      amenities: form.amenities.split(',').map((item) => item.trim()).filter(Boolean),
      images,
    };
    try {
      if (property) {
        await api(`/api/admin/properties/${property.id}`, { method: 'PATCH', body: payload });
        notify('Property updated.');
      } else {
        await api('/api/admin/properties', { method: 'POST', body: payload });
        notify('Property created.');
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
      <div className="modal-panel admin-property-modal" role="dialog" aria-modal="true" aria-labelledby="admin-property-title">
        <div className="modal-top">
          <div>
            <p className="eyebrow">{property ? 'Edit residence' : 'New residence'}</p>
            <h2 id="admin-property-title" className="display-sm">
              {property ? property.title : 'Add a property'}
            </h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form className="admin-property-form" onSubmit={submit}>
          <div className="admin-form-section">
            <h3>The residence</h3>
            <label className="field">
              <span>Title</span>
              <input value={form.title} onChange={(event) => update('title', event.target.value)} required />
            </label>
            <label className="field">
              <span>Description</span>
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                required
                minLength={40}
              />
            </label>
            <div className="form-grid form-grid-three">
              <label className="field">
                <span>Category</span>
                <select value={form.category} onChange={(event) => update('category', event.target.value)}>
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Offering</span>
                <select value={form.listingType} onChange={(event) => update('listingType', event.target.value)}>
                  <option value="buy">For sale</option>
                  <option value="rent">To rent</option>
                </select>
              </label>
              <label className="field">
                <span>Status</span>
                <select value={form.status} onChange={(event) => update('status', event.target.value)}>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            </div>
            <div className="form-grid form-grid-three">
              <label className="field">
                <span>Price (USD)</span>
                <input type="number" min="1" value={form.price} onChange={(event) => update('price', event.target.value)} required />
              </label>
              <label className="field">
                <span>Bedrooms</span>
                <input type="number" min="0" value={form.bedrooms} onChange={(event) => update('bedrooms', event.target.value)} />
              </label>
              <label className="field">
                <span>Bathrooms</span>
                <input type="number" min="0" step="0.5" value={form.bathrooms} onChange={(event) => update('bathrooms', event.target.value)} />
              </label>
            </div>
            <div className="form-grid form-grid-three">
              <label className="field">
                <span>Internal area (m²)</span>
                <input type="number" min="1" value={form.areaSqm} onChange={(event) => update('areaSqm', event.target.value)} required />
              </label>
              <label className="field">
                <span>Year built</span>
                <input type="number" value={form.yearBuilt} onChange={(event) => update('yearBuilt', event.target.value)} />
              </label>
              <label className="field">
                <span>Agent</span>
                <select value={form.agentId} onChange={(event) => update('agentId', event.target.value)}>
                  <option value="">Unassigned</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>{agent.name}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              <span>Features <em>comma separated</em></span>
              <input value={form.features} onChange={(event) => update('features', event.target.value)} />
            </label>
            <label className="field">
              <span>Amenities <em>comma separated</em></span>
              <input value={form.amenities} onChange={(event) => update('amenities', event.target.value)} />
            </label>
          </div>

          <div className="admin-form-section">
            <h3>Location</h3>
            <label className="field">
              <span>Address</span>
              <input value={form.address} onChange={(event) => update('address', event.target.value)} required />
            </label>
            <div className="form-grid form-grid-three">
              <label className="field">
                <span>City</span>
                <input value={form.city} onChange={(event) => update('city', event.target.value)} required />
              </label>
              <label className="field">
                <span>Country</span>
                <input value={form.country} onChange={(event) => update('country', event.target.value)} required />
              </label>
              <span />
            </div>
            <div className="form-grid form-grid-two">
              <label className="field">
                <span>Latitude</span>
                <input type="number" step="any" value={form.latitude} onChange={(event) => update('latitude', event.target.value)} />
              </label>
              <label className="field">
                <span>Longitude</span>
                <input type="number" step="any" value={form.longitude} onChange={(event) => update('longitude', event.target.value)} />
              </label>
            </div>
          </div>

          <div className="admin-form-section">
            <h3>Photography</h3>
            <div className="admin-image-grid">
              {images.map((url, index) => (
                <div key={`${url}-${index}`} className="admin-image-item">
                  <img src={assetUrl(url)} alt="" />
                  <button type="button" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label="Remove image">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button type="button" className="admin-image-add" onClick={() => fileInput.current?.click()} disabled={uploading}>
                <ImagePlus size={20} strokeWidth={1.3} />
                <span>{uploading ? 'Uploading…' : 'Upload'}</span>
              </button>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="sr-only"
              onChange={handleUpload}
            />
            <div className="admin-image-url">
              <input
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="Or add an https image URL"
              />
              <button type="button" className="button button-quiet" onClick={addImageUrl}>
                <Plus size={14} /> Add
              </button>
            </div>
            <p className="field-hint">
              <Upload size={12} /> Uploaded files are stored in the application’s secure uploads folder.
            </p>
          </div>

          <div className="admin-form-section">
            <h3>Contact & flags</h3>
            <div className="form-grid form-grid-three">
              <label className="field">
                <span>Contact name</span>
                <input value={form.contactName} onChange={(event) => update('contactName', event.target.value)} />
              </label>
              <label className="field">
                <span>Contact email</span>
                <input type="email" value={form.contactEmail} onChange={(event) => update('contactEmail', event.target.value)} />
              </label>
              <label className="field">
                <span>Contact phone</span>
                <input value={form.contactPhone} onChange={(event) => update('contactPhone', event.target.value)} />
              </label>
            </div>
            <div className="admin-checkboxes">
              <label>
                <input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} />
                Featured on the homepage
              </label>
              <label>
                <input type="checkbox" checked={form.signature} onChange={(event) => update('signature', event.target.checked)} />
                Include in the Signature Collection
              </label>
            </div>
          </div>

          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <div className="admin-form-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={status === 'loading'}>
              {status === 'loading' ? 'Saving…' : property ? 'Save changes' : 'Create property'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
