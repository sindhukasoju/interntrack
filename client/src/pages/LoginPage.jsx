import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import useForm from '../hooks/useForm';
import { validateLogin } from '../utils/validation';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

export default function LoginPage() {
  const { login } = useAuth();
  const { errors, formError, submitting, handleSubmit, field } = useForm({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    // On success the user is set in AuthContext and PublicOnlyRoute redirects
    // to the page they originally asked for (or the dashboard).
    onSubmit: (values) => login({ email: values.email.trim(), password: values.password }),
  });

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-brand"><span className="brand-mark" aria-hidden="true">✓</span> InternTrack</div>
        <h1>Welcome back</h1>
        <p className="muted">Log in to see your applications and deadlines.</p>

        <form onSubmit={handleSubmit} noValidate>
          <Alert>{formError}</Alert>
          <FormField id="email" label="Email" error={errors.email}>
            <input {...field('email')} type="email" autoComplete="email" autoFocus />
          </FormField>
          <FormField id="password" label="Password" error={errors.password}>
            <input {...field('password')} type="password" autoComplete="current-password" />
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
