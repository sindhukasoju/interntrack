import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getStats } from '../api/applications';
import { getErrorMessage } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { STATUSES, STATUS_HINTS } from '../utils/constants';
import { describeDeadline } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // `ignore` stops a slow, outdated response from overwriting newer state.
    let ignore = false;
    setError('');
    getStats()
      .then((data) => { if (!ignore) setStats(data); })
      .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
    return () => { ignore = true; };
  }, [reloadKey]);

  const firstName = user.name.split(' ')[0];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Hi, {firstName}</h1>
          <p className="muted">Here is where your applications stand.</p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">+ Add application</Link>
      </div>

      {error && <Alert onRetry={() => setReloadKey((k) => k + 1)}>{error}</Alert>}
      {!error && !stats && <Loader />}

      {stats && stats.total === 0 && (
        <div className="card empty-state">
          <h2>No applications yet</h2>
          <p className="muted">Add the internships you have applied to (or want to) and track each one from application to offer.</p>
          <Link to="/applications/new" className="btn btn-primary">Add your first application</Link>
        </div>
      )}

      {stats && stats.total > 0 && (
        <>
          <section className="stat-grid" aria-label="Applications by status">
            <Link to="/applications" className="stat-card stat-total">
              <span className="stat-number">{stats.total}</span>
              <span className="stat-label">Total</span>
            </Link>
            {STATUSES.map((status) => (
              <Link
                key={status}
                to={`/applications?status=${status}`}
                className={`stat-card stat-${status.toLowerCase()}`}
                title={STATUS_HINTS[status]}
              >
                <span className="stat-number">{stats.byStatus[status]}</span>
                <span className="stat-label">{status}</span>
              </Link>
            ))}
          </section>

          <section className="card">
            <div className="card-header">
              <h2>Due in the next 7 days</h2>
              <Link to="/applications?sort=deadline" className="link">See all by deadline →</Link>
            </div>
            {stats.upcoming.length === 0 ? (
              <p className="muted">Nothing due this week.</p>
            ) : (
              <ul className="upcoming-list">
                {stats.upcoming.map((app) => {
                  const deadline = describeDeadline(app.deadline, app.status);
                  return (
                    <li key={app._id}>
                      <Link to={`/applications/${app._id}/edit`} className="upcoming-item">
                        <span>
                          <strong>{app.company}</strong>
                          <span className="muted"> · {app.role}</span>
                        </span>
                        <span className="upcoming-meta">
                          <StatusBadge status={app.status} />
                          <span className={`deadline deadline-${deadline.tone}`}>{deadline.text}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
