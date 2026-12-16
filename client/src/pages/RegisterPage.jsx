import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import useForm from '../hooks/useForm';
import { validateRegister } from '../utils/validation';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

export default function RegisterPage() {
  const { register } = useAuth();
  const { errors, formError, submitting, handleSubmit, field } = useForm({
    initialValues: { name: '', email: '', password: '', confirmPassword: '' },
    validate: validateRegister,
    // On success PublicOnlyRoute sees the new user and redirects to the dashboard.
    onSubmit: (values) =>
      register({ name: values.name.trim(), email: values.email.trim(), password: values.password }),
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
