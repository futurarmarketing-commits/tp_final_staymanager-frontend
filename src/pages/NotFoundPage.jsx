import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="empty-state not-found">
      <h1>Página no encontrada</h1>
      <p className="muted">La dirección que buscás no existe o fue movida.</p>
      <Link to="/" className="btn btn-primary">
        Ir a las propiedades
      </Link>
    </section>
  );
}
