import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    logout();
    closeMenu();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="brand" onClick={closeMenu}>
          StayManager
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-label="Abrir menú"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'Cerrar' : 'Menú'}
        </button>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <NavLink to="/" end onClick={closeMenu}>
            Propiedades
          </NavLink>
          <NavLink to="/categories" onClick={closeMenu}>
            Categorías
          </NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard" onClick={closeMenu}>
                Mi panel
              </NavLink>
              <NavLink to="/reservations" onClick={closeMenu}>
                Reservas
              </NavLink>
              <span className="nav-user">{user.name}</span>
              <button type="button" className="btn btn-secondary btn-small" onClick={handleLogout}>
                Salir
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMenu}>
                Ingresar
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-small" onClick={closeMenu}>
                Crear cuenta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
