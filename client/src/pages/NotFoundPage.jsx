import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="auth-page">
      <div className="card empty-state">
        <h1>Page not found</h1>
        <p className="muted">There is nothing at this address.</p>
        <Link to="/" className="btn btn-primary">Go to dashboard</Link>
      </div>
    </div>
  );
}
