import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  cancelReservation,
  deleteReservation,
  getMyReservations,
  getReservationsForMyProperties,
} from '../api/reservationApi.js';
import ReservationItem from '../components/ReservationItem.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import { todayInputDate } from '../utils/format.js';

export default function ReservationsPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab === 'received' ? 'received' : 'mine');
  const [myReservations, setMyReservations] = useState([]);
  const [receivedReservations, setReceivedReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.message || '');

  function loadReservations() {
    return Promise.all([getMyReservations(), getReservationsForMyProperties()])
      .then(([mine, received]) => {
        setMyReservations(mine);
        setReceivedReservations(received);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadReservations();
  }, []);

  async function runAction(action, confirmText, doneText) {
    if (!window.confirm(confirmText)) {
      return;
    }

    setError('');
    setSuccessMessage('');
    try {
      await action();
      setSuccessMessage(doneText);
      await loadReservations();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleCancel(reservation) {
    runAction(
      () => cancelReservation(reservation._id),
      '¿Cancelar esta reserva? Las fechas quedan libres para otras personas.',
      'Reserva cancelada'
    );
  }

  function handleDelete(reservation) {
    runAction(
      () => deleteReservation(reservation._id),
      '¿Eliminar esta reserva del historial? Esta acción no se puede deshacer.',
      'Reserva eliminada'
    );
  }

  const reservations = activeTab === 'mine' ? myReservations : receivedReservations;
  const today = todayInputDate();

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Reservas</h1>
          <p className="muted">Tus estadías y las reservas que recibieron tus propiedades.</p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'mine'}
          className={activeTab === 'mine' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('mine')}
        >
          Mis reservas ({myReservations.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'received'}
          className={activeTab === 'received' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('received')}
        >
          Recibidas ({receivedReservations.length})
        </button>
      </div>

      <Alert type="success">{successMessage}</Alert>
      <Alert>{error}</Alert>

      {loading && <Loader />}

      {!loading && reservations.length === 0 && (
        <div className="empty-state">
          {activeTab === 'mine' ? (
            <>
              <p>Todavía no hiciste ninguna reserva.</p>
              <Link to="/" className="btn btn-secondary">
                Ver alojamientos
              </Link>
            </>
          ) : (
            <p>Tus propiedades todavía no recibieron reservas.</p>
          )}
        </div>
      )}

      <div className="list">
        {activeTab === 'mine' &&
          myReservations.map((reservation) => {
            const canEdit =
              reservation.status === 'confirmed' && reservation.checkIn.slice(0, 10) >= today;

            return (
              <ReservationItem key={reservation._id} reservation={reservation}>
                {canEdit && (
                  <Link to={`/reservations/${reservation._id}/edit`} className="btn btn-secondary btn-small">
                    Editar
                  </Link>
                )}
                {reservation.status === 'confirmed' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => handleCancel(reservation)}
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => handleDelete(reservation)}
                >
                  Eliminar
                </button>
              </ReservationItem>
            );
          })}

        {activeTab === 'received' &&
          receivedReservations.map((reservation) => (
            <ReservationItem key={reservation._id} reservation={reservation} showGuest />
          ))}
      </div>
    </section>
  );
}
