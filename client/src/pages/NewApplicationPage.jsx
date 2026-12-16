import { useNavigate } from 'react-router';
import { createApplication } from '../api/applications';
import ApplicationForm from '../components/ApplicationForm';

export default function NewApplicationPage() {
  const navigate = useNavigate();

  async function handleCreate(payload) {
    const created = await createApplication(payload);
    navigate('/applications', { state: { flash: `Added ${created.role} at ${created.company}.` } });
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Add application</h1>
          <p className="muted">Fields marked * are required.</p>
        </div>
      </div>
      <ApplicationForm onSubmit={handleCreate} submitLabel="Add application" />
    </>
  );
}
