import { Link } from 'react-router-dom';
import PropertyImage from './PropertyImage.jsx';
import { formatPrice } from '../utils/format.js';

export default function PropertyCard({ property }) {
  return (
    <Link to={`/properties/${property._id}`} className="property-card">
      <div className="property-card-media">
        <PropertyImage property={property} />
        {property.category && <span className="image-badge">{property.category.name}</span>}
      </div>
      <div className="property-card-body">
        <h3>{property.title}</h3>
        <p className="muted">{property.address}</p>
        <p className="muted">Hasta {property.capacity} huéspedes</p>
        <p className="property-card-price">
          <strong>{formatPrice(property.pricePerNight)}</strong> noche
        </p>
      </div>
    </Link>
  );
}
