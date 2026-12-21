import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Tags,
  Users,
  X,
} from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLockBody } from '../../lib/useLockBody.js';
import { initials } from '../../lib/format.js';

const links = [
  ['/admin', 'Overview', LayoutDashboard, true],
  ['/admin/properties', 'Properties', Building2],
  ['/admin/users', 'Users & agents', Users],
  ['/admin/enquiries', 'Enquiries', MessageSquare],
  ['/admin/viewings', 'Viewings', CalendarDays],
  ['/admin/categories', 'Categories', Tags],
];

const titles = {
  '/admin': 'Overview',
  '/admin/properties': 'Properties',
  '/admin/users': 'Users & agents',
  '/admin/enquiries': 'Enquiries',
  '/admin/viewings': 'Viewings',
  '/admin/categories': 'Categories',
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useLockBody(menuOpen);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  async function signOut() {
    await logout();
    notify('You have been signed out.');
    navigate('/');
  }

  return (
    <div className="admin-shell">
      <Seo title="Studio" description="Private ATELIER ESTATES administration studio." noindex />
      <aside className={`admin-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="admin-sidebar-top">
          <Link to="/admin" className="wordmark wordmark-light">
            <span>ATELIER</span>
            <small>ESTATES</small>
          </Link>
          <span className="admin-studio-label">Studio</span>
          <button
            type="button"
            className="icon-button icon-button-light admin-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close admin menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {links.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'is-active' : '')}>
              <Icon size={17} strokeWidth={1.4} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <Link to="/" className="admin-back">
            <ArrowLeft size={15} /> View the website
          </Link>
          <div className="admin-user">
            <span>{initials(user?.name)}</span>
            <div>
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </div>
            <button type="button" onClick={signOut} aria-label="Sign out">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className={`admin-backdrop ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen(false)} />

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="icon-button admin-menu-toggle"
            onClick={() => setMenuOpen(true)}
            aria-label="Open admin menu"
          >
            <Menu size={20} />
          </button>
          <div>
            <p className="eyebrow">ATELIER ESTATES · Studio</p>
            <h1>{titles[location.pathname] || 'Studio'}</h1>
          </div>
          <span className="admin-date">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </span>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
