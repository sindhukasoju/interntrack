import { useState } from 'react';
import { Link } from 'react-router';
import FormField from './FormField';
import Alert from './Alert';
import { STATUSES, WORK_MODES, PRIORITIES } from '../utils/constants';
import { toDateInput } from '../utils/format';
import { validateApplication } from '../utils/validation';
import { getErrorMessage, getFieldErrors } from '../api/http';

const EMPTY_VALUES = {
  company: '',
  role: '',
  status: 'Applied',
  workMode: 'On-site',
  priority: 'Medium',
  location: '',
  stipend: '',
  jobLink: '',
  deadline: '',
  appliedOn: '',
  notes: '',
};

// Turns an application from the API into the string values the inputs need.
export function toFormValues(application) {
  return {
    ...EMPTY_VALUES,
    company: application.company,
    role: application.role,
    status: application.status,
    workMode: application.workMode,
    priority: application.priority || 'Medium',
    location: application.location || '',
    stipend: application.stipend ?? '',
    jobLink: application.jobLink || '',
    deadline: toDateInput(application.deadline),
    appliedOn: toDateInput(application.appliedOn),
    notes: application.notes || '',
  };
}

// Turns form values back into what the API expects. Empty optional values become null.
function toPayload(values) {
  return {
    company: values.company.trim(),
    role: values.role.trim(),
    status: values.status,
    workMode: values.workMode,
    priority: values.priority,
    location: values.location.trim(),
    stipend: values.stipend === '' ? null : Number(values.stipend),
    jobLink: values.jobLink.trim(),
    deadline: values.deadline || null,
    appliedOn: values.appliedOn || null,
    notes: values.notes.trim(),
  };
}

// Shared by the "new" and "edit" pages. `onSubmit` receives the API payload;
// if it throws, the server's error messages are shown on the form.
export default function ApplicationForm({ initialValues = EMPTY_VALUES, onSubmit, submitLabel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear a field's error as soon as the user edits it.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const clientErrors = validateApplication(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      setFormError('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit(toPayload(values));
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  // Props shared by every input: value, change handler and accessibility attributes.
  const inputProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <Alert>{formError}</Alert>

      <div className="form-grid">
        <FormField id="company" label="Company" error={errors.company} required>
          <input {...inputProps('company')} maxLength={100} placeholder="e.g. Frigga Cloud Labs" autoFocus />
        </FormField>

        <FormField id="role" label="Role" error={errors.role} required>
          <input {...inputProps('role')} maxLength={100} placeholder="e.g. Software Developer Intern" />
        </FormField>

        <FormField id="status" label="Status" error={errors.status}>
          <select {...inputProps('status')}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </FormField>

        <FormField id="workMode" label="Work mode" error={errors.workMode}>
          <select {...inputProps('workMode')}>
            {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </FormField>

        <FormField id="priority" label="Priority" error={errors.priority}>
          <select {...inputProps('priority')}>
            {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
          </select>
        </FormField>

        <FormField id="location" label="Location" error={errors.location}>
          <input {...inputProps('location')} maxLength={100} placeholder="e.g. Hyderabad" />
        </FormField>

        <FormField id="stipend" label="Stipend (₹ per month)" error={errors.stipend}>
          <input {...inputProps('stipend')} type="number" min="0" step="500" inputMode="numeric" placeholder="e.g. 30000" />
        </FormField>

        <FormField id="deadline" label="Next deadline" error={errors.deadline} hint="Apply-by date or assessment due date">
          <input {...inputProps('deadline')} type="date" />
        </FormField>

        <FormField id="appliedOn" label="Applied on" error={errors.appliedOn}>
          <input {...inputProps('appliedOn')} type="date" />
        </FormField>

        <div className="span-2">
          <FormField id="jobLink" label="Job posting link" error={errors.jobLink}>
            <input {...inputProps('jobLink')} type="url" placeholder="https://…" />
          </FormField>
        </div>

        <div className="span-2">
          <FormField
            id="notes"
            label="Notes"
            error={errors.notes}
            hint={`${values.notes.length}/1000 — contacts, rounds, what to prepare`}
          >
            <textarea {...inputProps('notes')} rows={4} maxLength={1000} />
          </FormField>
        </div>
      </div>

      <div className="form-actions">
        <Link to="/applications" className="btn btn-ghost">Cancel</Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
