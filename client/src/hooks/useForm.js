import { useState } from 'react';
import { getErrorMessage, getFieldErrors } from '../api/http';

/**
 * Manages form values, field validation, and async submit error state.
 */
export default function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues);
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
    if (validate) {
      const clientErrors = validate(values);
      setErrors(clientErrors);
      if (Object.keys(clientErrors).length > 0) return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit(values);
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  function field(name) {
    return {
      id: name,
      name,
      value: values[name],
      onChange: handleChange,
      'aria-invalid': Boolean(errors[name]),
    };
  }

  return { values, errors, formError, submitting, handleChange, handleSubmit, field };
}
