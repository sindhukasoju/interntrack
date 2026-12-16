import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../api/http';
import { validateRegister } from '../utils/validation';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

export default function RegisterPage() {
  const { register } = useAuth();

  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const clientErrors = validateRegister(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    setFormError('');
    try {
      // On success PublicOnlyRoute sees the new user and redirects to the dashboard.
      await register({ name: values.name.trim(), email: values.email.trim(), password: values.password });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  const field = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
  });

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-brand"><span className="brand-mark" aria-hidden="true">✓</span> InternTrack</div>
        <h1>Create your account</h1>
        <p className="muted">Keep every internship application, status and deadline in one place.</p>

        <form onSubmit={handleSubmit} noValidate>
          <Alert>{formError}</Alert>
          <FormField id="name" label="Name" error={errors.name}>
            <input {...field('name')} autoComplete="name" maxLength={50} autoFocus />
          </FormField>
          <FormField id="email" label="Email" error={errors.email}>
            <input {...field('email')} type="email" autoComplete="email" />
          </FormField>
          <FormField id="password" label="Password" error={errors.password} hint="At least 6 characters">
            <input {...field('password')} type="password" autoComplete="new-password" />
          </FormField>
          <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
            <input {...field('confirmPassword')} type="password" autoComplete="new-password" />
          </FormField>
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  );
}
