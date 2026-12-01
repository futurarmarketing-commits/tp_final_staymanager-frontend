import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getMyProperties } from '../api/propertyApi.js';
import { getMyReservations, getReservationsForMyProperties } from '../api/reservationApi.js';
import PropertyCard from '../components/PropertyCard.jsx';
import ReservationItem from '../components/ReservationItem.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import { todayInputDate } from '../utils/format.js';

function isUpcoming(reservation) {
  return reservation.status === 'confirmed' && reservation.checkOut.slice(0, 10) >= todayInputDate();
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [myReservations, setMyReservations] = useState([]);
  const [receivedReservations, setReceivedReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getMyProperties(), getMyReservations(), getReservationsForMyProperties()])
      .then(([propertiesData, myReservationsData, receivedData]) => {
        setProperties(propertiesData);
        setMyReservations(myReservationsData.filter(isUpcoming));
        setReceivedReservations(receivedData.filter(isUpcoming));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader />;
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Hola, {user.name}</h1>
          <p className="muted">Este es el resumen de tus alojamientos y estadías.</p>
        </div>
        <Link to="/properties/new" className="btn btn-primary">
          Publicar propiedad
        </Link>
      </div>

      <Alert>{error}</Alert>

      <div className="summary">
        <a href="#mis-propiedades" className="summary-item">
          <strong>{properties.length}</strong>
          <span>Propiedades publicadas</span>
        </a>
        <Link to="/reservations" className="summary-item">
          <strong>{myReservations.length}</strong>
          <span>Próximas estadías</span>
        </Link>
        <Link to="/reservations" state={{ tab: 'received' }} className="summary-item">
          <strong>{receivedReservations.length}</strong>
          <span>Reservas recibidas</span>
        </Link>
      </div>

      <div className="section" id="mis-propiedades">
        <h2>Mis propiedades</h2>
        {properties.length === 0 ? (
          <div className="empty-state">
            <p>Todavía no publicaste ninguna propiedad.</p>
            <Link to="/properties/new" className="btn btn-secondary">
              Publicar la primera
            </Link>
          </div>
        ) : (
          <div className="grid">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Próximas estadías</h2>
          <Link to="/reservations">Ver todas las reservas</Link>
        </div>
        {myReservations.length === 0 ? (
          <div className="empty-state">
            <p>No tenés estadías próximas.</p>
            <Link to="/" className="btn btn-secondary">
              Buscar alojamiento
            </Link>
          </div>
        ) : (
          <div className="list">
            {myReservations.slice(0, 3).map((reservation) => (
              <ReservationItem key={reservation._id} reservation={reservation} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
