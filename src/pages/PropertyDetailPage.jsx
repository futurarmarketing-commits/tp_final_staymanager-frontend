import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { deleteProperty, getProperty } from '../api/propertyApi.js';
import { createReservation } from '../api/reservationApi.js';
import ReservationForm from '../components/ReservationForm.jsx';
import PropertyImage from '../components/PropertyImage.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import { formatPrice } from '../utils/format.js';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getProperty(id)
      .then(setProperty)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      '¿Eliminar esta propiedad? También se van a eliminar todas sus reservas.'
    );
    if (!confirmed) {
      return;
    }

    setDeleting(true);
    try {
      await deleteProperty(id);
      navigate('/dashboard', { state: { message: 'Propiedad eliminada' } });
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  async function handleReservation(values) {
    await createReservation({ property: id, ...values });
    navigate('/reservations', { state: { message: '¡Listo! Tu reserva quedó confirmada.' } });
  }

  if (loading) {
    return <Loader />;
  }

  if (!property) {
    return (
      <section>
        <Alert>{error}</Alert>
        <Link to="/">Volver a las propiedades</Link>
      </section>
    );
  }

  const isOwner = user?.id === property.owner._id;

  return (
    <section>
      <Link to="/" className="back-link">
        ← Volver a los alojamientos
      </Link>

      <Alert type="success">{location.state?.message}</Alert>
      <Alert>{error}</Alert>

      <div className="detail-header">
        <div>
          <h1>{property.title}</h1>
          <p className="muted">
            {property.address} ·{' '}
            <Link to={`/categories/${property.category._id}`}>{property.category.name}</Link>
          </p>
        </div>
        {isOwner && (
          <div className="actions">
            <Link to={`/properties/${id}/edit`} className="btn btn-secondary">
              Editar
            </Link>
            <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Eliminando...' : 'Eliminar'}
            </button>
          </div>
        )}
      </div>

      <PropertyImage property={property} className="detail-image" />

      <div className="detail-layout">
        <div>
          <ul className="facts">
            <li>
              <span>Capacidad</span>
              <strong>{property.capacity} huéspedes</strong>
            </li>
            <li>
              <span>Categoría</span>
              <strong>{property.category.name}</strong>
            </li>
            <li>
              <span>Publicada por</span>
              <strong>{isOwner ? 'Vos' : property.owner.name}</strong>
            </li>
          </ul>

          <h2>Acerca de este alojamiento</h2>
          <p className="description">{property.description}</p>
        </div>

        <aside className="booking-card">
          <p className="booking-price">
            <strong>{formatPrice(property.pricePerNight)}</strong> noche
          </p>
          {!user && (
            <p className="muted">
              <Link to="/login" state={{ from: location.pathname }}>
                Iniciá sesión
              </Link>{' '}
              para reservar este alojamiento.
            </p>
          )}
          {isOwner && (
            <p className="muted">
              Esta es tu propiedad. Las reservas que reciba aparecen en{' '}
              <Link to="/reservations" state={{ tab: 'received' }}>
                Reservas
              </Link>
              .
            </p>
          )}
          {user && !isOwner && (
            <ReservationForm property={property} submitText="Reservar" onSubmit={handleReservation} />
          )}
        </aside>
      </div>
    </section>
  );
}
