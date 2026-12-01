import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { deleteCategory, getCategory } from '../api/categoryApi.js';
import PropertyCard from '../components/PropertyCard.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';

export default function CategoryDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategory(id)
      .then(setCategory)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) {
      return;
    }

    try {
      await deleteCategory(id);
      navigate('/categories', { state: { message: 'Categoría eliminada' } });
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <Loader />;
  }

  if (!category) {
    return (
      <section>
        <Alert>{error}</Alert>
        <Link to="/categories">Volver a las categorías</Link>
      </section>
    );
  }

  return (
    <section>
      <Link to="/categories" className="back-link">
        ← Volver a las categorías
      </Link>

      <Alert type="success">{location.state?.message}</Alert>
      <Alert>{error}</Alert>

      <div className="page-header">
        <div>
          <h1>{category.name}</h1>
          <p className="muted">{category.description || 'Sin descripción'}</p>
        </div>
        {user && (
          <div className="actions">
            <Link to={`/categories/${id}/edit`} className="btn btn-secondary">
              Editar
            </Link>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>
              Eliminar
            </button>
          </div>
        )}
      </div>

      <h2>
        Propiedades en esta categoría <span className="muted">({category.properties.length})</span>
      </h2>

      {category.properties.length === 0 ? (
        <div className="empty-state">
          <p>Todavía no hay propiedades en esta categoría.</p>
        </div>
      ) : (
        <div className="grid">
          {category.properties.map((property) => (
            <PropertyCard key={property._id} property={property} />
          ))}
        </div>
      )}
    </section>
  );
}
