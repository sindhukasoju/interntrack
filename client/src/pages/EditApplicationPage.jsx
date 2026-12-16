import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { deleteApplication, getApplication, updateApplication } from '../api/applications';
import { getErrorMessage } from '../api/http';
import { formatDate } from '../utils/format';
import ApplicationForm, { toFormValues } from '../components/ApplicationForm';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;
    setApplication(null);
    setLoadError('');
    setNotFound(false);
    getApplication(id)
      .then((data) => { if (!ignore) setApplication(data); })
      .catch((err) => {
        if (ignore) return;
        const code = err.response?.status;
        if (code === 404 || code === 400) setNotFound(true);
        else setLoadError(getErrorMessage(err));
      });
    return () => { ignore = true; };
  }, [id]);

  async function handleUpdate(payload) {
    await updateApplication(id, payload);
    navigate('/applications', { state: { flash: 'Changes saved.' } });
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${application.role}" at ${application.company}? This cannot be undone.`)) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteApplication(id);
      navigate('/applications', { state: { flash: 'Application deleted.' } });
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      setDeleting(false);
    }
  }

  if (notFound) {
    return (
      <div className="card empty-state">
        <h1>Application not found</h1>
        <p className="muted">It may have been deleted, or the link is wrong.</p>
        <Link to="/applications" className="btn btn-primary">Back to applications</Link>
      </div>
    );
  }
  if (loadError) return <Alert>{loadError}</Alert>;
  if (!application) return <Loader />;

  return (
    <>
      <div className="page-header">
        <div>
          <Link to="/applications" className="link small">← All applications</Link>
          <h1>{application.company}</h1>
          <p className="muted">{application.role}</p>
        </div>
        <button type="button" className="btn btn-danger-ghost" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>

      <Alert>{deleteError}</Alert>

      <div className="edit-layout">
        {/* key resets the form if a different application is opened */}
        <ApplicationForm
          key={application._id}
          initialValues={toFormValues(application)}
          onSubmit={handleUpdate}
          submitLabel="Save changes"
        />

        <aside className="card history">
          <h2>Status history</h2>
          <ol className="timeline">
            {[...application.statusHistory].reverse().map((entry, index) => (
              <li key={`${entry.status}-${entry.changedAt}-${index}`}>
                <StatusBadge status={entry.status} />
                <span className="muted small">
                  {new Date(entry.changedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </li>
            ))}
          </ol>
          <p className="muted small">Added on {formatDate(application.createdAt)}</p>
        </aside>
      </div>
    </>
  );
}
