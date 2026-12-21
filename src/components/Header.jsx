import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLockBody } from '../lib/useLockBody.js';
import { initials } from '../lib/format.js';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Buy', to: '/properties?listingType=buy' },
  { label: 'Rent', to: '/properties?listingType=rent' },
  { label: 'Sell', to: '/sell' },
  { label: 'Developments', to: '/developments' },
  { label: 'About', to: '/about' },
];

const quickLocations = [
  ['London', 'london'],
  ['Dubai', 'dubai'],
  ['New York', 'new-york'],
  ['Paris', 'paris'],
  ['Lagos', 'lagos'],
  ['Cape Town', 'cape-town'],
  ['Monaco', 'monaco'],
];

function SearchOverlay({ open, onClose }) {
  const [term, setTerm] = useState('');
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, [open]);

  function submit(event) {
    event.preventDefault();
    const query = term.trim();
    onClose();
    navigate(query ? `/properties?q=${encodeURIComponent(query)}` : '/properties');
  }

  return (
    <div className={`search-overlay ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="search-overlay-bar container">
        <span className="eyebrow">Search the collection</span>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close search">
          <X size={20} strokeWidth={1.4} />
        </button>
      </div>
      <div className="search-overlay-body container">
        <form onSubmit={submit} className="search-overlay-form">
          <Search size={22} strokeWidth={1.2} />
          <input
            ref={inputRef}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="A place, an address, a city…"
            aria-label="Search properties"
            tabIndex={open ? 0 : -1}
          />
          <button type="submit" className="button button-primary">
            Search
          </button>
        </form>
        <div className="search-overlay-locations">
          <p className="eyebrow">Or begin with a place</p>
          <div>
            {quickLocations.map(([label, slug]) => (
              <Link key={slug} to={`/properties?location=${slug}`} onClick={onClose}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose }) {
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  async function signOut() {
    await logout();
    notify('You have been signed out.');
    onClose();
    navigate('/');
  }

  return (
    <div className={`mobile-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="mobile-menu-top container">
        <Link to="/" className="wordmark wordmark-light" onClick={onClose}>
          <span>ATELIER</span>
          <small>ESTATES</small>
        </Link>
        <button type="button" className="icon-button icon-button-light" onClick={onClose} aria-label="Close menu">
          <X size={22} strokeWidth={1.3} />
        </button>
      </div>
      <nav className="mobile-menu-nav container" aria-label="Mobile navigation">
        {navItems.map((item, index) => (
          <Link
            key={item.label}
            to={item.to}
            onClick={onClose}
            style={{ transitionDelay: open ? `${90 + index * 55}ms` : '0ms' }}
          >
            <span>{item.label}</span>
            <small>{String(index + 1).padStart(2, '0')}</small>
          </Link>
        ))}
      </nav>
      <div className="mobile-menu-foot container">
        {user ? (
          <>
            <div className="mobile-menu-user">
              <span>{initials(user.name)}</span>
              <div>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </div>
            </div>
            <div className="mobile-menu-actions">
              <Link to="/profile" onClick={onClose}>
                <UserRound size={16} /> Your account
              </Link>
              <Link to="/profile?tab=saved" onClick={onClose}>
                <Heart size={16} /> Saved properties
              </Link>
              {user.role === 'admin' ? (
                <Link to="/admin" onClick={onClose}>
                  <ShieldCheck size={16} /> Admin studio
                </Link>
              ) : null}
              <button type="button" onClick={signOut}>
                <LogOut size={16} /> Sign out
              </button>
            </div>
          </>
        ) : (
          <div className="mobile-menu-actions">
            <Link to="/sign-in" onClick={onClose}>
              <UserRound size={16} /> Sign in
            </Link>
            <Link to="/register" onClick={onClose}>
              Create an account
            </Link>
            <Link to="/sell" className="button button-light" onClick={onClose}>
              List your property
            </Link>
          </div>
        )}
        <p className="mobile-menu-contact">
          London · Dubai · New York · Lagos
          <a href="mailto:concierge@atelierestates.com">concierge@atelierestates.com</a>
        </p>
      </div>
    </div>
  );
}

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();
  const { notify } = useToast();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const isHome = location.pathname === '/';
  const solid = scrolled || !isHome || menuOpen;
  const listingIntent = new URLSearchParams(location.search).get('listingType');

  function navIsActive(item) {
    if (item.label === 'Home') return location.pathname === '/';
    if (item.label === 'Buy') return location.pathname === '/properties' && listingIntent === 'buy';
    if (item.label === 'Rent') return location.pathname === '/properties' && listingIntent === 'rent';
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  }

  useLockBody(searchOpen || menuOpen);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 36);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function onClick(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  async function handleSignOut() {
    await logout();
    setAccountOpen(false);
    notify('You have been signed out.');
    navigate('/');
  }

  return (
    <>
      <header className={`site-header ${solid ? 'is-solid' : ''} ${menuOpen ? 'is-menu-open' : ''}`}>
        <div className="header-inner container">
          <Link to="/" className="wordmark" aria-label="ATELIER ESTATES home">
            <span>ATELIER</span>
            <small>ESTATES</small>
          </Link>

          <nav className="primary-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className={navIsActive(item) ? 'is-active' : ''}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-button header-search"
              onClick={() => setSearchOpen(true)}
              aria-label="Search properties"
            >
              <Search size={18} strokeWidth={1.4} />
            </button>

            {!loading && user ? (
              <div className="account-menu" ref={accountRef}>
                <button
                  type="button"
                  className="account-trigger"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-expanded={accountOpen}
                >
                  <span className="account-monogram">{initials(user.name)}</span>
                  <span className="account-name">{user.name.split(' ')[0]}</span>
                  <ChevronDown size={13} strokeWidth={1.4} />
                </button>
                <div className={`account-dropdown ${accountOpen ? 'is-open' : ''}`}>
                  <div className="account-dropdown-head">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <Link to="/profile">
                    <UserRound size={15} /> Your account
                  </Link>
                  <Link to="/profile?tab=saved">
                    <Heart size={15} /> Saved properties
                  </Link>
                  {user.role === 'admin' ? (
                    <Link to="/admin">
                      <ShieldCheck size={15} /> Admin studio
                    </Link>
                  ) : null}
                  <button type="button" onClick={handleSignOut}>
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/sign-in" className="header-signin">
                Sign in
              </Link>
            )}

            <Link to="/sell" className="button button-outline header-cta">
              List your property
            </Link>

            <button
              type="button"
              className="icon-button mobile-toggle"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
