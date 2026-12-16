import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

// Wraps the login and register pages. As soon as there is a logged-in user
// (already logged in, or just logged in / registered), it redirects: back to the
// page the user originally asked for if ProtectedRoute saved one, otherwise to the dashboard.
// This is the only place that redirects after login, so there is no race between two redirects.
export default function PublicOnlyRoute() {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <Loader label="Checking your session…" fullPage />;
  if (user) return <Navigate to={location.state?.from || '/'} replace />;
  return <Outlet />;
}
