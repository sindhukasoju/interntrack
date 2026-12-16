import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../api/http';
import { validateLogin } from '../utils/validation';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

export default function LoginPage() {
  const { login } = useAuth();

  const [values, setValues] = useState({ email: '', password: '' });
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
    const clientErrors = validateLogin(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    setFormError('');
    try {
      // On success the user is set in AuthContext and PublicOnlyRoute redirects
      // to the page they originally asked for (or the dashboard).
      await login({ email: values.email.trim(), password: values.password });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-brand"><span className="brand-mark" aria-hidden="true">✓</span> InternTrack</div>
        <h1>Welcome back</h1>
        <p className="muted">Log in to see your applications and deadlines.</p>

        <form onSubmit={handleSubmit} noValidate>
          <Alert>{formError}</Alert>
          <FormField id="email" label="Email" error={errors.email}>
            <input id="email" name="email" type="email" autoComplete="email" value={values.email}
              onChange={handleChange} aria-invalid={Boolean(errors.email)} autoFocus />
          </FormField>
          <FormField id="password" label="Password" error={errors.password}>
            <input id="password" name="password" type="password" autoComplete="current-password"
              value={values.password} onChange={handleChange} aria-invalid={Boolean(errors.password)} />
          </FormField>
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}
