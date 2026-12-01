import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getReservation, updateReservation } from '../api/reservationApi.js';
import ReservationForm from '../components/ReservationForm.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import { toInputDate } from '../utils/format.js';

export default function ReservationEditPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getReservation(id)
      .then((data) => {
        if (data.user._id !== user.id) {
          setError('Solo quien hizo la reserva puede modificarla.');
        } else if (data.status === 'cancelled') {
          setError('Esta reserva está cancelada y no se puede modificar.');
        } else {
          setReservation(data);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, user.id]);

  async function handleSubmit(values) {
    await updateReservation(id, values);
    navigate('/reservations', { state: { message: 'Reserva actualizada' } });
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <section className="form-page">
      <Link to="/reservations" className="back-link">
        ← Volver a las reservas
      </Link>

      <h1>Editar reserva</h1>
      <Alert>{error}</Alert>

      {reservation && (
        <div className="card">
          <p>
            <strong>{reservation.property.title}</strong>
            <br />
            <span className="muted">{reservation.property.address}</span>
          </p>
          <ReservationForm
            property={reservation.property}
            initialValues={{
              checkIn: toInputDate(reservation.checkIn),
              checkOut: toInputDate(reservation.checkOut),
              guests: reservation.guests,
            }}
            submitText="Guardar cambios"
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </section>
  );
}
