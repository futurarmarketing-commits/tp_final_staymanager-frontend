import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { registerUser } from '../api/authApi.js';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';

function validate(values) {
  const errors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Ingresá un email válido';
  }
  if (values.password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres';
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden';
  }

  return errors;
}

export default function RegisterPage() {
  const { user } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    setSubmitError('');

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({ name: values.name, email: values.email, password: values.password });
      setRegisteredEmail(values.email.trim());
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (registeredEmail) {
    return (
      <section className="auth-page">
        <div className="card auth-card">
          <h1>Revisá tu email</h1>
          <Alert type="success">
            Te enviamos un enlace de activación a <strong>{registeredEmail}</strong>.
          </Alert>
          <p className="muted">
            Abrí el enlace para verificar tu cuenta y después iniciá sesión. El enlace vence en 24
            horas. Si no lo encontrás, revisá la carpeta de spam.
          </p>
          <Link to="/login" className="btn btn-secondary btn-block">
            Ir a ingresar
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-page">
      <div className="card auth-card">
        <h1>Crear cuenta</h1>
        <p className="muted">Con una cuenta podés publicar alojamientos y hacer reservas.</p>

        <Alert>{submitError}</Alert>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <FormField label="Nombre" htmlFor="name" error={errors.name}>
            <input id="name" name="name" autoComplete="name" value={values.name} onChange={handleChange} />
          </FormField>

          <FormField label="Email" htmlFor="email" error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
            />
          </FormField>

          <FormField
            label="Contraseña"
            htmlFor="password"
            error={errors.password}
            hint="Mínimo 6 caracteres"
          >
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
            />
          </FormField>

          <FormField label="Repetir contraseña" htmlFor="confirmPassword" error={errors.confirmPassword}>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={handleChange}
            />
          </FormField>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth-switch">
          ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
        </p>
      </div>
    </section>
  );
}
