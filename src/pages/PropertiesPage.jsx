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
      <div className="page-header">
        <div>
          <h1>Alojamientos</h1>
          <p className="muted">Encontrá un lugar para tu próxima estadía.</p>
        </div>
        {user && (
          <Link to="/properties/new" className="btn btn-primary">
            Publicar propiedad
          </Link>
        )}
      </div>

      <Alert type="success">{location.state?.message}</Alert>
      <Alert>{error}</Alert>

      <div className="filters">
        <input
          type="search"
          placeholder="Buscar por nombre o ubicación"
          aria-label="Buscar por nombre o ubicación"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          aria-label="Filtrar por categoría"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option value="">Todas las categorías</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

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
