import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getProperties } from '../api/propertyApi.js';
import { getCategories } from '../api/categoryApi.js';
import PropertyCard from '../components/PropertyCard.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';

export default function PropertiesPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [properties, setProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getProperties(), getCategories()])
      .then(([propertiesData, categoriesData]) => {
        setProperties(propertiesData);
        setCategories(categoriesData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // El filtrado se hace en el navegador porque la lista completa ya está cargada
  const searchText = search.trim().toLowerCase();
  const filteredProperties = properties.filter((property) => {
    const matchesCategory = !selectedCategory || property.category?._id === selectedCategory;
    const matchesSearch =
      !searchText ||
      property.title.toLowerCase().includes(searchText) ||
      property.address.toLowerCase().includes(searchText);
    return matchesCategory && matchesSearch;
  });

  return (
    <section>
      <div className="hero">
        <div className="hero-content">
          <h1>Encontrá tu próxima estadía</h1>
          <p>Cabañas, departamentos y casas para todo tipo de viaje.</p>

          <div className="search-box">
            <label htmlFor="search">¿A dónde vas?</label>
            <input
              id="search"
              type="search"
              placeholder="Buscá por ciudad, provincia o nombre del alojamiento"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Filtrar por categoría">
        <button
          type="button"
          className={selectedCategory === '' ? 'chip active' : 'chip'}
          onClick={() => setSelectedCategory('')}
        >
          Todas
        </button>
        {categories.map((category) => (
          <button
            key={category._id}
            type="button"
            className={selectedCategory === category._id ? 'chip active' : 'chip'}
            onClick={() => setSelectedCategory(category._id)}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="section-header">
        <h2>
          {filteredProperties.length}{' '}
          {filteredProperties.length === 1 ? 'alojamiento' : 'alojamientos'}
        </h2>
        {user && (
          <Link to="/properties/new" className="btn btn-primary btn-small">
            Publicar propiedad
          </Link>
        )}
      </div>

      <Alert type="success">{location.state?.message}</Alert>
      <Alert>{error}</Alert>

      {loading && <Loader />}

      {!loading && !error && filteredProperties.length === 0 && (
        <div className="empty-state">
          <p>
            {properties.length === 0
              ? 'Todavía no hay propiedades publicadas.'
              : 'Ninguna propiedad coincide con la búsqueda.'}
          </p>
        </div>
      )}

      <div className="grid">
        {filteredProperties.map((property) => (
          <PropertyCard key={property._id} property={property} />
        ))}
      </div>
    </section>
  );
}
