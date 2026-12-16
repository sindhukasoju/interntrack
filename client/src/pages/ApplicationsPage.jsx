import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { deleteApplication, listApplications, updateApplication } from '../api/applications';
import { getErrorMessage } from '../api/http';
import { SORT_OPTIONS, STATUSES } from '../utils/constants';
import { describeDeadline, formatStipend } from '../utils/format';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

export default function ApplicationsPage() {
  const location = useLocation();
  // Filters live in the URL (?status=…&search=…&sort=…), so they survive a refresh
  // and dashboard cards can link straight to a filtered list.
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [searchInput, setSearchInput] = useState(search);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  function setParam(key, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  }

  // Wait until the user stops typing for 300 ms before searching (debounce).
  // Only `searchInput` is a dependency on purpose: the effect should run when the typed text changes.
  useEffect(() => {
    const timer = setTimeout(() => setParam('search', searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    listApplications({ status, search, sort })
      .then((data) => { if (!ignore) setApplications(data); })
      .catch((err) => { if (!ignore) setError(getErrorMessage(err)); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [status, search, sort, reloadKey]);

  async function handleStatusChange(application, newStatus) {
    setSavingId(application._id);
    setError('');
    try {
      const updated = await updateApplication(application._id, { status: newStatus });
      setApplications((list) => list.map((a) => (a._id === updated._id ? updated : a)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(application) {
    const confirmed = window.confirm(
      `Delete "${application.role}" at ${application.company}? This cannot be undone.`
    );
    if (!confirmed) return;
    setError('');
    try {
      await deleteApplication(application._id);
      setApplications((list) => list.filter((a) => a._id !== application._id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const hasFilters = Boolean(status || search);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Applications</h1>
          <p className="muted">
            {loading ? 'Loading…' : `${applications.length} ${applications.length === 1 ? 'application' : 'applications'}${hasFilters ? ' match your filters' : ''}`}
          </p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">+ Add application</Link>
      </div>

      {location.state?.flash && <Alert type="success">{location.state.flash}</Alert>}

      <div className="card filters" role="search">
        <input
          type="search"
          placeholder="Search company or role…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Search company or role"
          maxLength={100}
        />
        <select value={status} onChange={(e) => setParam('status', e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={sort}
          onChange={(e) => setParam('sort', e.target.value === 'newest' ? '' : e.target.value)}
          aria-label="Sort by"
        >
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {hasFilters && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => { setSearchInput(''); setSearchParams({}, { replace: true }); }}
          >
            Clear filters
          </button>
        )}
      </div>

      {error && <Alert onRetry={() => setReloadKey((k) => k + 1)}>{error}</Alert>}

      {loading && applications.length === 0 && <Loader />}

      {!loading && !error && applications.length === 0 && (
        <div className="card empty-state">
          {hasFilters ? (
            <p className="muted">No applications match these filters.</p>
          ) : (
            <>
              <h2>Nothing here yet</h2>
              <p className="muted">Add an application to start tracking it.</p>
              <Link to="/applications/new" className="btn btn-primary">Add application</Link>
            </>
          )}
        </div>
      )}

      {applications.length > 0 && (
        <div className={`card table-card ${loading ? 'is-refreshing' : ''}`}>
          <table className="app-table">
            <thead>
              <tr>
                <th scope="col">Company &amp; role</th>
                <th scope="col">Status</th>
                <th scope="col">Deadline</th>
                <th scope="col">Stipend</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => {
                const deadline = describeDeadline(app.deadline, app.status);
                return (
                  <tr key={app._id}>
                    <td data-label="Company & role">
                      <Link to={`/applications/${app._id}/edit`} className="app-company">{app.company}</Link>
                      <div className="muted small">
                        {app.role} · {app.workMode}{app.location ? ` · ${app.location}` : ''} · Priority: {app.priority || 'Medium'}
                      </div>
                    </td>
                    <td data-label="Status">
                      <select
                        className={`status-select badge-${app.status.toLowerCase()}`}
                        value={app.status}
                        disabled={savingId === app._id}
                        onChange={(e) => handleStatusChange(app, e.target.value)}
                        aria-label={`Status for ${app.company}`}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td data-label="Deadline">
                      {deadline ? <span className={`deadline deadline-${deadline.tone}`}>{deadline.text}</span> : <span className="muted">—</span>}
                    </td>
                    <td data-label="Stipend">{formatStipend(app.stipend)}</td>
                    <td className="row-actions">
                      {app.jobLink && (
                        <a href={app.jobLink} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">Posting ↗</a>
                      )}
                      <Link to={`/applications/${app._id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
                      <button type="button" className="btn btn-danger-ghost btn-sm" onClick={() => handleDelete(app)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
