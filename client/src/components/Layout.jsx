import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">✓</span>
            InternTrack
          </Link>

          <nav className="nav" aria-label="Main">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/applications" end>Applications</NavLink>
          </nav>

          <div className="topbar-user">
            <span className="user-name" title={user.email}>{user.name}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>Log out</button>
          </div>
        </div>
      </header>

      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
