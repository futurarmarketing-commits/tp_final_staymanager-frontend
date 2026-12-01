import { useState } from 'react';

// Muestra la foto de la propiedad. Si no tiene, o si la URL no carga,
// muestra un fondo con la inicial del título.
export default function PropertyImage({ property, className = '' }) {
  const [hasError, setHasError] = useState(false);
  const showImage = property.imageUrl && !hasError;

  return (
    <div className={`property-image ${className}`}>
      {showImage ? (
        <img
          src={property.imageUrl}
          alt={property.title}
          loading="lazy"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="property-image-placeholder" aria-hidden="true">
          {property.title.charAt(0)}
        </div>
      )}
    </div>
  );
}
