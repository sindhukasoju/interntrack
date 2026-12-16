// Client-side checks give instant feedback. The server checks everything again,
// because a request can always be sent without going through this form.

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const URL_PATTERN = /^https?:\/\/\S+\.\S+/i;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Email is required';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Please provide a valid email';
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = validateLogin({ email, password });
  if (!name.trim()) errors.name = 'Name is required';
  else if (name.trim().length > 50) errors.name = 'Name can be at most 50 characters';
  if (password && password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateApplication(values) {
  const errors = {};
  if (!values.company.trim()) errors.company = 'Company is required';
  else if (values.company.trim().length > 100) errors.company = 'Company can be at most 100 characters';

  if (!values.role.trim()) errors.role = 'Role is required';
  else if (values.role.trim().length > 100) errors.role = 'Role can be at most 100 characters';

  if (values.stipend !== '' && (Number.isNaN(Number(values.stipend)) || Number(values.stipend) < 0)) {
    errors.stipend = 'Stipend must be a positive number';
  }
  if (values.jobLink.trim() && !URL_PATTERN.test(values.jobLink.trim())) {
    errors.jobLink = 'Use a full link starting with http:// or https://';
  }
  if (values.notes.length > 1000) errors.notes = 'Notes can be at most 1000 characters';
  return errors;
}
