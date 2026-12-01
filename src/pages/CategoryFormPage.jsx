import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createCategory, getCategory, updateCategory } from '../api/categoryApi.js';
import FormField from '../components/FormField.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';

function validate(values) {
  const errors = {};
  const name = values.name.trim();

  if (name.length < 2 || name.length > 50) {
    errors.name = 'El nombre debe tener entre 2 y 50 caracteres';
  }
  if (values.description.length > 300) {
    errors.description = 'La descripción puede tener como máximo 300 caracteres';
  }

  return errors;
}

// Sirve para crear (/categories/new) y para editar (/categories/:id/edit)
export default function CategoryFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    getCategory(id)
      .then((category) => setValues({ name: category.name, description: category.description || '' }))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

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
      const saved = isEditing ? await updateCategory(id, values) : await createCategory(values);
      const message = isEditing ? 'Cambios guardados' : 'Categoría creada';
      navigate(`/categories/${saved._id}`, { state: { message } });
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  }

  if (loading) {
    return <Loader />;
  }

  if (loadError) {
    return (
      <section className="form-page">
        <Alert>{loadError}</Alert>
        <Link to="/categories">Volver a las categorías</Link>
      </section>
    );
  }

  return (
    <section className="form-page">
      <h1>{isEditing ? 'Editar categoría' : 'Nueva categoría'}</h1>

      <div className="card">
        <Alert>{submitError}</Alert>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <FormField label="Nombre" htmlFor="name" error={errors.name}>
            <input id="name" name="name" value={values.name} onChange={handleChange} />
          </FormField>

          <FormField
            label="Descripción (opcional)"
            htmlFor="description"
            error={errors.description}
            hint={`${values.description.length}/300`}
          >
            <textarea
              id="description"
              name="description"
              rows="3"
              value={values.description}
              onChange={handleChange}
            />
          </FormField>

          <div className="actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear categoría'}
            </button>
            <Link to={isEditing ? `/categories/${id}` : '/categories'} className="btn btn-secondary">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}
