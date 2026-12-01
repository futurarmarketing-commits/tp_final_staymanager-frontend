import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { createProperty, getProperty, updateProperty } from '../api/propertyApi.js';
import { getCategories } from '../api/categoryApi.js';
import FormField from '../components/FormField.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import PropertyImage from '../components/PropertyImage.jsx';

const emptyValues = {
  title: '',
  description: '',
  address: '',
  pricePerNight: '',
  capacity: '',
  category: '',
  imageUrl: '',
};

function validate(values) {
  const errors = {};
  const price = Number(values.pricePerNight);
  const capacity = Number(values.capacity);

  if (values.title.trim().length < 3 || values.title.trim().length > 100) {
    errors.title = 'El título debe tener entre 3 y 100 caracteres';
  }
  if (!values.description.trim()) {
    errors.description = 'Agregá una descripción';
  } else if (values.description.length > 1000) {
    errors.description = 'La descripción puede tener como máximo 1000 caracteres';
  }
  if (!values.address.trim()) {
    errors.address = 'Ingresá la dirección';
  }
  if (!values.pricePerNight || !(price > 0)) {
    errors.pricePerNight = 'El precio debe ser mayor a 0';
  }
  if (!Number.isInteger(capacity) || capacity < 1) {
    errors.capacity = 'La capacidad debe ser un número entero mayor a 0';
  }
  if (!values.category) {
    errors.category = 'Elegí una categoría';
  }
  if (values.imageUrl.trim() && !/^https?:\/\/\S+$/.test(values.imageUrl.trim())) {
    errors.imageUrl = 'La URL tiene que empezar con http:// o https://';
  }

  return errors;
}

// Sirve para crear (/properties/new) y para editar (/properties/:id/edit)
export default function PropertyFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState(emptyValues);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const categoriesData = await getCategories();
        setCategories(categoriesData);

        if (isEditing) {
          const property = await getProperty(id);
          if (property.owner._id !== user.id) {
            setLoadError('Solo el dueño puede editar esta propiedad.');
            return;
          }
          setValues({
            title: property.title,
            description: property.description,
            address: property.address,
            pricePerNight: String(property.pricePerNight),
            capacity: String(property.capacity),
            category: property.category._id,
            imageUrl: property.imageUrl || '',
          });
        }
      } catch (err) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id, isEditing, user.id]);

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

    const data = {
      ...values,
      pricePerNight: Number(values.pricePerNight),
      capacity: Number(values.capacity),
    };

    setSubmitting(true);
    try {
      const saved = isEditing ? await updateProperty(id, data) : await createProperty(data);
      const message = isEditing ? 'Cambios guardados' : 'Propiedad publicada';
      navigate(`/properties/${saved._id}`, { state: { message } });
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
        <Link to="/">Volver a las propiedades</Link>
      </section>
    );
  }

  return (
    <section className="form-page">
      <h1>{isEditing ? 'Editar propiedad' : 'Publicar propiedad'}</h1>

      {categories.length === 0 && (
        <Alert type="info">
          Para publicar una propiedad primero tiene que existir al menos una categoría.{' '}
          <Link to="/categories/new">Crear categoría</Link>
        </Alert>
      )}

      <div className="card">
        <Alert>{submitError}</Alert>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <FormField label="Título" htmlFor="title" error={errors.title}>
            <input id="title" name="title" value={values.title} onChange={handleChange} />
          </FormField>

          <FormField label="Categoría" htmlFor="category" error={errors.category}>
            <select id="category" name="category" value={values.category} onChange={handleChange}>
              <option value="">Elegí una categoría</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Dirección" htmlFor="address" error={errors.address}>
            <input id="address" name="address" value={values.address} onChange={handleChange} />
          </FormField>

          <div className="form-row">
            <FormField label="Precio por noche (ARS)" htmlFor="pricePerNight" error={errors.pricePerNight}>
              <input
                id="pricePerNight"
                name="pricePerNight"
                type="number"
                min="1"
                value={values.pricePerNight}
                onChange={handleChange}
              />
            </FormField>

            <FormField label="Capacidad (huéspedes)" htmlFor="capacity" error={errors.capacity}>
              <input
                id="capacity"
                name="capacity"
                type="number"
                min="1"
                step="1"
                value={values.capacity}
                onChange={handleChange}
              />
            </FormField>
          </div>

          <FormField
            label="Foto (URL, opcional)"
            htmlFor="imageUrl"
            error={errors.imageUrl}
            hint="Pegá la dirección de una imagen publicada en internet"
          >
            <input
              id="imageUrl"
              name="imageUrl"
              type="url"
              placeholder="https://..."
              value={values.imageUrl}
              onChange={handleChange}
            />
          </FormField>

          {values.imageUrl.trim() && !errors.imageUrl && (
            <PropertyImage
              key={values.imageUrl}
              property={{ title: values.title || 'Vista previa', imageUrl: values.imageUrl.trim() }}
              className="image-preview"
            />
          )}

          <FormField label="Descripción" htmlFor="description" error={errors.description}>
            <textarea
              id="description"
              name="description"
              rows="5"
              value={values.description}
              onChange={handleChange}
            />
          </FormField>

          <div className="actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Publicar'}
            </button>
            <Link to={isEditing ? `/properties/${id}` : '/dashboard'} className="btn btn-secondary">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}
