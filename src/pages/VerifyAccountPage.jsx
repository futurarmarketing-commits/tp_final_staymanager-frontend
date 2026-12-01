import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { verifyAccount } from '../api/authApi.js';
import Alert from '../components/Alert.jsx';
import Loader from '../components/Loader.jsx';

export default function VerifyAccountPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  // En desarrollo, React.StrictMode ejecuta los efectos dos veces. Como el token
  // se puede usar una sola vez, la segunda llamada fallaría; el ref lo evita.
  const alreadyRequested = useRef(false);

  useEffect(() => {
    if (alreadyRequested.current) {
      return;
    }
    alreadyRequested.current = true;

    verifyAccount(token)
      .then((data) => {
        setStatus('success');
        setMessage(data.message);
      })
      .catch((error) => {
        setStatus('error');
        setMessage(error.message);
      });
  }, [token]);

  return (
    <section className="auth-page">
      <div className="card auth-card">
        <h1>Verificación de cuenta</h1>

        {status === 'loading' && <Loader text="Verificando tu cuenta..." />}

        {status === 'success' && (
          <>
            <Alert type="success">{message}</Alert>
            <Link
              to="/login"
              state={{ message: 'Cuenta verificada. Ya podés ingresar.' }}
              className="btn btn-primary btn-block"
            >
              Ingresar
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <Alert>{message}</Alert>
            <p className="muted">
              Si el enlace venció, registrate de nuevo con el mismo email y te enviamos uno nuevo.
            </p>
            <Link to="/register" className="btn btn-secondary btn-block">
              Volver al registro
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
