import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/PageHero.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api, uploadImages } from '../lib/api.js';

const categories = [
  'Luxury Villas',
  'Modern Apartments',
  'Penthouses',
  'Waterfront Homes',
  'Contemporary Houses',
  'Luxury Estates',
];

const steps = [
  { number: '01', label: 'The residence' },
  { number: '02', label: 'Place & proportion' },
  { number: '03', label: 'Photographs & contact' },
];

export default function Sell() {
  const { user } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInput = useRef(null);
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Luxury Villas',
    listingType: 'buy',
    price: '',
    address: '',
    city: '',
    country: '',
    latitude: '',
    longitude: '',
    bedrooms: '4',
    bathrooms: '4',
    areaSqm: '',
    yearBuilt: '',
    features: '',
    amenities: '',
    contactName: user?.name || '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
  });

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
    const combined = [...files, ...incoming].slice(0, 10);
    setFiles(combined);
    setPreviews(combined.map((file) => URL.createObjectURL(file)));
  }

  function removeFile(index) {
    const next = files.filter((_, itemIndex) => itemIndex !== index);
    setFiles(next);
    setPreviews(next.map((file) => URL.createObjectURL(file)));
  }

  function validateStep() {
    if (step === 0) {
      if (form.title.trim().length < 3) return 'Please add a property title.';
      if (form.description.trim().length < 40) return 'Please write at least 40 characters about the residence.';
      if (!form.price || Number(form.price) <= 0) return 'Please add a valid asking price.';
    }
    if (step === 1) {
      if (!form.address.trim() || !form.city.trim() || !form.country.trim()) {
        return 'Please complete the property address.';
      }
      if (!form.areaSqm || Number(form.areaSqm) <= 0) return 'Please add the internal area in square metres.';
    }
    return '';
  }

  function nextStep() {
    const message = validateStep();
    if (message) {
      setError(message);
      return;
    }
    setError('');
    setStep((current) => Math.min(2, current + 1));
    window.scrollTo({ top: 180, behavior: 'smooth' });
  }

  async function submit(event) {
    event.preventDefault();
    if (!files.length) {
      setError('Please add at least one photograph of the property.');
      return;
    }
    if (!form.contactName.trim() || !form.contactEmail.trim()) {
      setError('Please add the best contact details for this submission.');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      const uploadResult = await uploadImages(files);
      const result = await api('/api/properties', {
        method: 'POST',
        body: {
          ...form,
          price: Number(form.price),
          bedrooms: Number(form.bedrooms),
          bathrooms: Number(form.bathrooms),
          areaSqm: Number(form.areaSqm),
          yearBuilt: form.yearBuilt ? Number(form.yearBuilt) : null,
          latitude: form.latitude ? Number(form.latitude) : null,
          longitude: form.longitude ? Number(form.longitude) : null,
          features: form.features
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          amenities: form.amenities
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          images: uploadResult.data.urls,
        },
      });
      setSubmitted(result.data);
      setStatus('success');
      notify('Your property has been submitted for review.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (requestError) {
      setError(requestError.message);
      setStatus('error');
    }
  }

  if (!user) {
    return (
      <>
        <Seo title="List your property" description="Entrust ATELIER ESTATES with the sale or rental of your exceptional property." />
        <PageHero
          eyebrow="For owners & agents"
          title="Entrust us with your property."
          description="A considered, discreet route to the right buyer or tenant — supported by editorial photography, verified details and an international network."
          image="/images/editorial/experience.webp"
          compact
        />
        <section className="section container sell-guest">
          <div className="sell-guest-copy">
            <p className="eyebrow">A private submission</p>
            <h2 className="display">Begin with an account.</h2>
            <p>
              To protect the integrity of the collection, property submissions are tied to a verified
              account. Creating one takes a moment. Every submission is reviewed by an ATELIER
              editor before it becomes visible.
            </p>
            <div className="sell-steps">
              <div>
                <span>01</span>
                <p>Create or sign in to your account.</p>
              </div>
              <div>
                <span>02</span>
                <p>Submit the residence, photography and contact details.</p>
              </div>
              <div>
                <span>03</span>
                <p>An editor reviews the listing and responds personally.</p>
              </div>
            </div>
            <div className="sell-guest-actions">
              <Link to={`/sign-in?redirect=${encodeURIComponent(location.pathname)}`} className="button button-primary">
                Sign in to continue <ArrowRight size={15} />
              </Link>
              <Link to={`/register?redirect=${encodeURIComponent(location.pathname)}`} className="button button-outline">
                Create an account
              </Link>
            </div>
          </div>
          <div className="sell-guest-aside">
            <ShieldCheck size={24} strokeWidth={1.2} />
            <h3>Reviewed by people.</h3>
            <p>
              Ownership, specification and imagery are checked before publication. We would rather
              show fewer, better residences.
            </p>
            <div className="sell-guest-note">
              <LockKeyhole size={16} strokeWidth={1.4} />
              Your contact details are never published. Enquiries are routed privately.
            </div>
          </div>
        </section>
      </>
    );
  }

  if (submitted) {
    return (
      <>
        <Seo title="Submission received" description="Your property has been submitted to ATELIER ESTATES." />
        <section className="section container submission-success">
          <span className="success-icon">
            <Check size={22} strokeWidth={1.5} />
          </span>
          <p className="eyebrow">Submission received</p>
          <h1 className="display">Thank you. Your residence is with our editors.</h1>
          <p>
            <strong>{submitted.title}</strong> has entered the review queue. An ATELIER ESTATES editor
            will check the details and photographs, and will contact you at{' '}
            <strong>{form.contactEmail}</strong>.
          </p>
          <div className="submission-status">
            <span>Status</span>
            <strong>Pending editorial approval</strong>
          </div>
          <div className="submission-actions">
            <Link to={`/properties/${submitted.slug}`} className="button button-primary">
              Preview your submission <ArrowRight size={15} />
            </Link>
            <Link to="/profile" className="button button-outline">
              Return to your account
            </Link>
          </div>
          <p className="submission-fineprint">
            Your listing is not yet publicly visible. You can preview it while it is under review.
          </p>
        </section>
      </>
    );
  }

  return (
    <>
      <Seo title="List your property" description="Submit your property to the ATELIER ESTATES collection." />
      <PageHero
        eyebrow="For owners & agents"
        title="List your property."
        description="Tell us about the residence. Every submission is reviewed by an editor before it joins the public collection."
        image="/images/editorial/experience.webp"
        compact
      />

      <section className="section sell-section">
        <div className="container sell-layout">
          <aside className="sell-aside">
            <p className="eyebrow">The submission</p>
            <h2 className="display-sm">A few considered details.</h2>
            <p>
              Write as you would to a knowledgeable friend. We are more interested in light,
              proportion and provenance than in a list of superlatives.
            </p>
            <div className="sell-stepper">
              {steps.map((item, index) => (
                <button
                  key={item.number}
                  type="button"
                  className={index === step ? 'is-active' : index < step ? 'is-complete' : ''}
                  onClick={() => index < step && setStep(index)}
                >
                  <span>{index < step ? <Check size={12} /> : item.number}</span>
                  <strong>{item.label}</strong>
                </button>
              ))}
            </div>
            <div className="sell-aside-note">
              <Sparkles size={16} strokeWidth={1.3} />
              <p>
                Listings are reviewed within two working days. We may suggest photography or
                editorial changes before publication.
              </p>
            </div>
          </aside>

          <form className="sell-form" onSubmit={submit}>
            {step === 0 ? (
              <div className="sell-form-step">
                <div className="sell-form-head">
                  <p className="eyebrow">Step one</p>
                  <h2 className="display-sm">The residence.</h2>
                </div>
                <label className="field">
                  <span>Property title</span>
                  <input
                    value={form.title}
                    onChange={(event) => update('title', event.target.value)}
                    placeholder="e.g. The Courtyard House"
                    required
                  />
                </label>
                <div className="form-grid form-grid-two">
                  <label className="field">
                    <span>Property category</span>
                    <select value={form.category} onChange={(event) => update('category', event.target.value)}>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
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
                </div>
                <label className="field">
                  <span>{form.listingType === 'rent' ? 'Monthly rent (USD)' : 'Asking price (USD)'}</span>
                  <input
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={(event) => update('price', event.target.value)}
                    placeholder={form.listingType === 'rent' ? '9500' : '4750000'}
                    required
                  />
                </label>
                <label className="field">
                  <span>Description</span>
                  <textarea
                    rows={8}
                    value={form.description}
                    onChange={(event) => update('description', event.target.value)}
                    placeholder="Describe the architecture, the setting, the light, the materials and what makes the house exceptional."
                    required
                    minLength={40}
                  />
                  <small className="field-hint">{form.description.length} characters · minimum 40</small>
                </label>
                <div className="sell-form-actions">
                  <span />
                  <button type="button" className="button button-primary" onClick={nextStep}>
                    Continue <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : null}

            {step === 1 ? (
              <div className="sell-form-step">
                <div className="sell-form-head">
                  <p className="eyebrow">Step two</p>
                  <h2 className="display-sm">Place & proportion.</h2>
                </div>
                <label className="field">
                  <span>Full address</span>
                  <input
                    value={form.address}
                    onChange={(event) => update('address', event.target.value)}
                    placeholder="Street, district, city"
                    required
                  />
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
                  <label className="field">
                    <span>Year built</span>
                    <input
                      type="number"
                      min="1700"
                      max="2100"
                      value={form.yearBuilt}
                      onChange={(event) => update('yearBuilt', event.target.value)}
                      placeholder="Optional"
                    />
                  </label>
                </div>
                <div className="form-grid form-grid-two">
                  <label className="field">
                    <span>Latitude <em>optional</em></span>
                    <input
                      type="number"
                      step="any"
                      value={form.latitude}
                      onChange={(event) => update('latitude', event.target.value)}
                      placeholder="51.4975"
                    />
                  </label>
                  <label className="field">
                    <span>Longitude <em>optional</em></span>
                    <input
                      type="number"
                      step="any"
                      value={form.longitude}
                      onChange={(event) => update('longitude', event.target.value)}
                      placeholder="-0.1540"
                    />
                  </label>
                </div>
                <div className="form-grid form-grid-three">
                  <label className="field">
                    <span>Bedrooms</span>
                    <input
                      type="number"
                      min="0"
                      value={form.bedrooms}
                      onChange={(event) => update('bedrooms', event.target.value)}
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Bathrooms</span>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={form.bathrooms}
                      onChange={(event) => update('bathrooms', event.target.value)}
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Internal area (m²)</span>
                    <input
                      type="number"
                      min="1"
                      value={form.areaSqm}
                      onChange={(event) => update('areaSqm', event.target.value)}
                      required
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Features <em>separate with commas</em></span>
                  <input
                    value={form.features}
                    onChange={(event) => update('features', event.target.value)}
                    placeholder="Private garden, Wine cellar, Passenger lift"
                  />
                </label>
                <label className="field">
                  <span>Amenities <em>separate with commas</em></span>
                  <input
                    value={form.amenities}
                    onChange={(event) => update('amenities', event.target.value)}
                    placeholder="Concierge, Gymnasium, Swimming pool"
                  />
                </label>
                <div className="sell-form-actions">
                  <button type="button" className="button button-quiet" onClick={() => setStep(0)}>
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button type="button" className="button button-primary" onClick={nextStep}>
                    Continue <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="sell-form-step">
                <div className="sell-form-head">
                  <p className="eyebrow">Step three</p>
                  <h2 className="display-sm">Photographs & contact.</h2>
                </div>
                <div className="upload-zone">
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    onChange={(event) => addFiles(event.target.files)}
                    className="sr-only"
                    id="property-photos"
                  />
                  <ImagePlus size={26} strokeWidth={1.2} />
                  <h3>Add photographs of the residence</h3>
                  <p>Up to ten images, each under 8MB. Exterior, principal rooms and details.</p>
                  <button type="button" className="button button-outline" onClick={() => fileInput.current?.click()}>
                    <Upload size={15} /> Choose photographs
                  </button>
                </div>
                {previews.length ? (
                  <div className="upload-previews">
                    {previews.map((preview, index) => (
                      <div key={preview} className="upload-preview">
                        <img src={preview} alt={`Upload preview ${index + 1}`} />
                        <button type="button" onClick={() => removeFile(index)} aria-label="Remove photograph">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
                <div className="form-grid form-grid-two">
                  <label className="field">
                    <span>Contact name</span>
                    <input value={form.contactName} onChange={(event) => update('contactName', event.target.value)} required />
                  </label>
                  <label className="field">
                    <span>Contact email</span>
                    <input
                      type="email"
                      value={form.contactEmail}
                      onChange={(event) => update('contactEmail', event.target.value)}
                      required
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Contact telephone <em>optional</em></span>
                  <input value={form.contactPhone} onChange={(event) => update('contactPhone', event.target.value)} />
                </label>
                <div className="submission-terms">
                  <ShieldCheck size={17} strokeWidth={1.4} />
                  <p>
                    By submitting, you confirm that you are authorised to list this property and that
                    the information is accurate. Your listing will be reviewed before publication.
                  </p>
                </div>
                {error ? <p className="form-error" role="alert">{error}</p> : null}
                <div className="sell-form-actions">
                  <button type="button" className="button button-quiet" onClick={() => setStep(1)}>
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button type="submit" className="button button-primary" disabled={status === 'loading'}>
                    {status === 'loading' ? 'Submitting…' : 'Submit for review'}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : null}

            {error && step < 2 ? <p className="form-error" role="alert">{error}</p> : null}
          </form>
        </div>
      </section>
    </>
  );
}
