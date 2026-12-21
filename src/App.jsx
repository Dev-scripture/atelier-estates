import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const Properties = lazy(() => import('./pages/Properties.jsx'));
const PropertyDetail = lazy(() => import('./pages/PropertyDetail.jsx'));
const Agents = lazy(() => import('./pages/Agents.jsx'));
const AgentDetail = lazy(() => import('./pages/AgentDetail.jsx'));
const Developments = lazy(() => import('./pages/Developments.jsx'));
const DevelopmentDetail = lazy(() => import('./pages/DevelopmentDetail.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Sell = lazy(() => import('./pages/Sell.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const SignIn = lazy(() => import('./pages/SignIn.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const Privacy = lazy(() => import('./pages/Privacy.jsx'));
const Terms = lazy(() => import('./pages/Terms.jsx'));
const Credits = lazy(() => import('./pages/Credits.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const PropertiesAdmin = lazy(() => import('./pages/admin/PropertiesAdmin.jsx'));
const UsersAdmin = lazy(() => import('./pages/admin/UsersAdmin.jsx'));
const EnquiriesAdmin = lazy(() => import('./pages/admin/EnquiriesAdmin.jsx'));
const ViewingsAdmin = lazy(() => import('./pages/admin/ViewingsAdmin.jsx'));
const CategoriesAdmin = lazy(() => import('./pages/admin/CategoriesAdmin.jsx'));

function RouteFallback() {
  return (
    <div className="page-loader route-loader" role="status" aria-live="polite">
      <span className="loader-mark">AE</span>
      <span>Opening the collection…</span>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="properties" element={<Properties />} />
          <Route path="properties/:slug" element={<PropertyDetail />} />
          <Route path="agents" element={<Agents />} />
          <Route path="agents/:id" element={<AgentDetail />} />
          <Route path="developments" element={<Developments />} />
          <Route path="developments/:slug" element={<DevelopmentDetail />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="sell" element={<Sell />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="credits" element={<Credits />} />
          <Route
            path="profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="properties" element={<PropertiesAdmin />} />
          <Route path="users" element={<UsersAdmin />} />
          <Route path="enquiries" element={<EnquiriesAdmin />} />
          <Route path="viewings" element={<ViewingsAdmin />} />
          <Route path="categories" element={<CategoriesAdmin />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
