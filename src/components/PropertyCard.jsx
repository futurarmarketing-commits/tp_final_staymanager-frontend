import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';

export default function PropertyCard({ property }) {
  return (
    <article className="card property-card">
      <span className="badge">{property.category?.name}</span>
      <h3>
        <Link to={`/properties/${property._id}`}>{property.title}</Link>
      </h3>
      <p className="muted">{property.address}</p>
      <div className="property-card-footer">
        <span>
          <strong>{formatPrice(property.pricePerNight)}</strong> / noche
        </span>
        <span className="muted">Hasta {property.capacity} huéspedes</span>
      </div>
    </article>
  );
}
