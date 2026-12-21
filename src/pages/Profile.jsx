import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  Heart,
  LogOut,
  Mail,
  MessageSquare,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { agentImage, assetUrl, formatDate, formatDateLong, initials, statusLabel, timeLabel } from '../lib/format.js';

const tabs = [
  ['profile', 'Profile', UserRound],
  ['saved', 'Saved', Heart],
  ['enquiries', 'Enquiries', MessageSquare],
  ['viewings', 'Viewings', CalendarDays],
];

export default function Profile() {
  const { user, updateProfile, logout, favouriteIds } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';
  const [saved, setSaved] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [viewings, setViewings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [profileStatus, setProfileStatus] = useState('idle');
  const [passwordStatus, setPasswordStatus] = useState('idle');

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      phone: user?.phone || '',
      location: user?.location || '',
      bio: user?.bio || '',
    });
  }, [user]);

  useEffect(() => {
    if (activeTab !== 'saved') return;
    setSaved((current) => current.filter((property) => favouriteIds.includes(property.id)));
  }, [activeTab, favouriteIds]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        if (activeTab === 'saved') {
          const result = await api('/api/favourites');
          if (!cancelled) setSaved(result.data);
        } else if (activeTab === 'enquiries') {
          const result = await api('/api/enquiries/mine');
          if (!cancelled) setEnquiries(result.data);
        } else if (activeTab === 'viewings') {
          const result = await api('/api/viewings/mine');
          if (!cancelled) setViewings(result.data);
        }
      } catch (error) {
        if (!cancelled) notify(error.message, 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [activeTab, notify]);

  function setTab(tab) {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next);
  }

  async function saveProfile(event) {
    event.preventDefault();
    setProfileStatus('loading');
    try {
      await updateProfile(profileForm);
      notify('Your profile has been updated.');
      setProfileStatus('success');
    } catch (error) {
      notify(error.message, 'error');
      setProfileStatus('error');
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordStatus('loading');
    try {
      await api('/api/auth/change-password', { method: 'POST', body: passwordForm });
      notify('Your password has been updated.');
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setPasswordStatus('success');
    } catch (error) {
      notify(error.message, 'error');
      setPasswordStatus('error');
    }
  }

  async function cancelViewing(id) {
    try {
      await api(`/api/viewings/${id}/cancel`, { method: 'PATCH' });
      setViewings((current) =>
        current.map((viewing) => (viewing.id === id ? { ...viewing, status: 'cancelled' } : viewing)),
      );
      notify('Your viewing request has been cancelled.');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function signOut() {
    await logout();
    notify('You have been signed out.');
    navigate('/');
  }

  return (
    <>
      <Seo title="Your account" description="Manage your ATELIER ESTATES account, saved properties, enquiries and viewings." noindex />
      <section className="account-header">
        <div className="container account-header-inner">
          <div className="account-identity">
            <span className="account-avatar">{initials(user?.name)}</span>
            <div>
              <p className="eyebrow">Your account</p>
              <h1 className="display">{user?.name}</h1>
              <p>
                {user?.email} · Member since {formatDate(user?.createdAt)}
              </p>
            </div>
          </div>
          <div className="account-header-actions">
            {user?.role === 'admin' ? (
              <Link to="/admin" className="button button-outline">
                <ShieldCheck size={15} /> Admin studio
              </Link>
            ) : null}
            <button type="button" className="button button-quiet" onClick={signOut}>
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </section>

      <section className="section account-section">
        <div className="container account-layout">
          <aside className="account-nav">
            {tabs.map(([key, label, Icon]) => (
              <button
                type="button"
                key={key}
                className={activeTab === key ? 'is-active' : ''}
                onClick={() => setTab(key)}
              >
                <Icon size={16} strokeWidth={1.4} />
                <span>{label}</span>
                {key === 'saved' && favouriteIds.length ? <small>{favouriteIds.length}</small> : null}
              </button>
            ))}
          </aside>

          <div className="account-content">
            {activeTab === 'profile' ? (
              <div className="account-panel">
                <div className="account-panel-head">
                  <p className="eyebrow">Personal details</p>
                  <h2 className="display-sm">A little about you.</h2>
                  <p>Your advisor uses these details to tailor your search and correspondence.</p>
                </div>
                <form className="account-form" onSubmit={saveProfile}>
                  <div className="form-grid form-grid-two">
                    <label className="field">
                      <span>Full name</span>
                      <input
                        value={profileForm.name}
                        onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))}
                        required
                      />
                    </label>
                    <label className="field">
                      <span>Email address</span>
                      <input value={user?.email || ''} readOnly disabled />
                    </label>
                  </div>
                  <div className="form-grid form-grid-two">
                    <label className="field">
                      <span>Telephone</span>
                      <input
                        value={profileForm.phone}
                        onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))}
                        placeholder="Optional"
                      />
                    </label>
                    <label className="field">
                      <span>Location</span>
                      <input
                        value={profileForm.location}
                        onChange={(event) => setProfileForm((current) => ({ ...current, location: event.target.value }))}
                        placeholder="City or region"
                      />
                    </label>
                  </div>
                  <label className="field">
                    <span>About you <em>optional</em></span>
                    <textarea
                      rows={4}
                      value={profileForm.bio}
                      onChange={(event) => setProfileForm((current) => ({ ...current, bio: event.target.value }))}
                      placeholder="Tell your advisor about the kind of home you are looking for."
                    />
                  </label>
                  <button type="submit" className="button button-primary" disabled={profileStatus === 'loading'}>
                    {profileStatus === 'loading' ? 'Saving…' : 'Save changes'}
                  </button>
                </form>

                <div className="account-divider" />

                <div className="account-panel-head">
                  <p className="eyebrow">Security</p>
                  <h2 className="display-sm">Change your password.</h2>
                </div>
                <form className="account-form" onSubmit={changePassword}>
                  <div className="form-grid form-grid-two">
                    <label className="field">
                      <span>Current password</span>
                      <input
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))
                        }
                        required
                        autoComplete="current-password"
                      />
                    </label>
                    <label className="field">
                      <span>New password</span>
                      <input
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))
                        }
                        required
                        minLength={8}
                        autoComplete="new-password"
                      />
                    </label>
                  </div>
                  <button type="submit" className="button button-outline" disabled={passwordStatus === 'loading'}>
                    {passwordStatus === 'loading' ? 'Updating…' : 'Update password'}
                  </button>
                </form>
              </div>
            ) : null}

            {activeTab === 'saved' ? (
              <div className="account-panel">
                <div className="account-panel-head account-panel-head-row">
                  <div>
                    <p className="eyebrow">Your collection</p>
                    <h2 className="display-sm">Saved residences.</h2>
                  </div>
                  <span className="account-count">{saved.length}</span>
                </div>
                {loading ? (
                  <div className="account-loading">Loading your collection…</div>
                ) : saved.length ? (
                  <div className="property-grid property-grid-standard">
                    {saved.map((property, index) => (
                      <PropertyCard key={property.id} property={property} index={index + 1} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="Your collection is quiet."
                    description="Save a residence with the heart icon and it will appear here."
                    action={
                      <Link to="/properties" className="button button-outline">
                        Explore properties
                      </Link>
                    }
                  />
                )}
              </div>
            ) : null}

            {activeTab === 'enquiries' ? (
              <div className="account-panel">
                <div className="account-panel-head account-panel-head-row">
                  <div>
                    <p className="eyebrow">Correspondence</p>
                    <h2 className="display-sm">Your enquiries.</h2>
                  </div>
                  <span className="account-count">{enquiries.length}</span>
                </div>
                {loading ? (
                  <div className="account-loading">Loading your enquiries…</div>
                ) : enquiries.length ? (
                  <div className="enquiry-list">
                    {enquiries.map((enquiry) => (
                      <article key={enquiry.id} className="enquiry-row">
                        <div className="enquiry-row-head">
                          <div>
                            <span className={`status-dot status-${enquiry.status}`}>{statusLabel(enquiry.status)}</span>
                            <span className="enquiry-date">{formatDate(enquiry.createdAt)}</span>
                          </div>
                          {enquiry.property ? (
                            <Link to={`/properties/${enquiry.property.slug}`} className="text-link">
                              {enquiry.property.title} <ArrowUpRight size={13} />
                            </Link>
                          ) : (
                            <span className="enquiry-general">General enquiry</span>
                          )}
                        </div>
                        <p>{enquiry.message}</p>
                        {enquiry.agent ? (
                          <div className="enquiry-agent">
                            <img src={agentImage(enquiry.agent)} alt="" />
                            <span>With {enquiry.agent.name}</span>
                          </div>
                        ) : null}
                      </article>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No enquiries yet."
                    description="When you enquire about a residence, the conversation will be kept here."
                    action={
                      <Link to="/properties" className="button button-outline">
                        Find a residence
                      </Link>
                    }
                  />
                )}
              </div>
            ) : null}

            {activeTab === 'viewings' ? (
              <div className="account-panel">
                <div className="account-panel-head account-panel-head-row">
                  <div>
                    <p className="eyebrow">Appointments</p>
                    <h2 className="display-sm">Scheduled viewings.</h2>
                  </div>
                  <span className="account-count">{viewings.length}</span>
                </div>
                {loading ? (
                  <div className="account-loading">Loading your viewings…</div>
                ) : viewings.length ? (
                  <div className="viewing-list">
                    {viewings.map((viewing) => (
                      <article key={viewing.id} className="viewing-row">
                        <Link to={`/properties/${viewing.property.slug}`} className="viewing-row-image">
                          <img src={assetUrl(viewing.property.image)} alt="" />
                        </Link>
                        <div className="viewing-row-copy">
                          <span className={`status-dot status-${viewing.status}`}>{statusLabel(viewing.status)}</span>
                          <h3>
                            <Link to={`/properties/${viewing.property.slug}`}>{viewing.property.title}</Link>
                          </h3>
                          <p>{viewing.property.location}</p>
                          <div className="viewing-when">
                            <CalendarDays size={14} />
                            {formatDateLong(viewing.preferredDate)} at {timeLabel(viewing.preferredTime)}
                          </div>
                        </div>
                        {['pending', 'confirmed'].includes(viewing.status) ? (
                          <button type="button" className="text-link" onClick={() => cancelViewing(viewing.id)}>
                            Cancel
                          </button>
                        ) : null}
                      </article>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No viewings arranged."
                    description="Request a private viewing from any property page and it will appear here."
                    action={
                      <Link to="/properties" className="button button-outline">
                        Browse properties
                      </Link>
                    }
                  />
                )}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
