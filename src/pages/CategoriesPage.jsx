import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { deleteCategory, getCategories } from '../api/categoryApi.js';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';

export default function CategoriesPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.message || '');

  function loadCategories() {
    return getCategories()
      .then(setCategories)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleDelete(category) {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) {
      return;
    }

    setError('');
    setSuccessMessage('');
    try {
      await deleteCategory(category._id);
      setSuccessMessage('Categoría eliminada');
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Categorías</h1>
          <p className="muted">Tipos de alojamiento disponibles para clasificar las propiedades.</p>
        </div>
        {user && (
          <Link to="/categories/new" className="btn btn-primary">
            Nueva categoría
          </Link>
        )}
      </div>

      <Alert type="success">{successMessage}</Alert>
      <Alert>{error}</Alert>

      {loading && <Loader />}

      {!loading && categories.length === 0 && (
        <div className="empty-state">
          <p>Todavía no hay categorías cargadas.</p>
        </div>
      )}

      <div className="grid">
        {categories.map((category) => (
          <article key={category._id} className="card category-card">
            <h3>
              <Link to={`/categories/${category._id}`}>{category.name}</Link>
            </h3>
            <p className="muted">{category.description || 'Sin descripción'}</p>

            {user && (
              <div className="actions">
                <Link to={`/categories/${category._id}/edit`} className="btn btn-secondary btn-small">
                  Editar
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => handleDelete(category)}
                >
                  Eliminar
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
