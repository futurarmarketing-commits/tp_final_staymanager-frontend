import { Link } from 'react-router-dom';
import PropertyImage from './PropertyImage.jsx';
import { countNights, formatDate, formatPrice } from '../utils/format.js';

const statusLabels = {
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
};

// Muestra una reserva. Las acciones (editar, cancelar, eliminar) se pasan como children
export default function ReservationItem({ reservation, showGuest = false, children }) {
  const { property } = reservation;
  const nights = countNights(reservation.checkIn, reservation.checkOut);

  return (
    <article className="card reservation-item">
      <PropertyImage property={property} className="reservation-thumb" />
      <div className="reservation-main">
        <div className="reservation-heading">
          <h3>
            <Link to={`/properties/${property._id}`}>{property.title}</Link>
          </h3>
          <span className={`status status-${reservation.status}`}>
            {statusLabels[reservation.status]}
          </span>
        </div>

        <p className="muted">{property.address}</p>

        <dl className="reservation-data">
          <div>
            <dt>Entrada</dt>
            <dd>{formatDate(reservation.checkIn)}</dd>
          </div>
          <div>
            <dt>Salida</dt>
            <dd>{formatDate(reservation.checkOut)}</dd>
          </div>
          <div>
            <dt>Huéspedes</dt>
            <dd>{reservation.guests}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{formatPrice(nights * property.pricePerNight)}</dd>
          </div>
          {showGuest && (
            <div>
              <dt>Reservó</dt>
              <dd>{reservation.user.name}</dd>
            </div>
          )}
        </dl>
      </div>

      {children && <div className="reservation-actions">{children}</div>}
    </article>
  );
}
