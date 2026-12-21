import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-loader" role="status" aria-live="polite">
        <span className="loader-mark">AE</span>
        <span>Opening your account…</span>
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/sign-in?redirect=${redirect}`} replace />;
  }

  if (role && user.role !== role) {
    return (
      <section className="section container access-denied">
        <p className="eyebrow">Private area</p>
        <h1 className="display">This room is not open to you.</h1>
        <p>
          The administrative studio is restricted to ATELIER ESTATES staff. If you believe you should
          have access, please contact the practice.
        </p>
        <Link to="/" className="button button-primary">
          Return home
        </Link>
      </section>
    );
  }

  return children;
}
