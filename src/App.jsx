import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PropertiesPage from './pages/PropertiesPage.jsx';
import PropertyDetailPage from './pages/PropertyDetailPage.jsx';
import PropertyFormPage from './pages/PropertyFormPage.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import CategoryDetailPage from './pages/CategoryDetailPage.jsx';
import CategoryFormPage from './pages/CategoryFormPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import VerifyAccountPage from './pages/VerifyAccountPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ReservationsPage from './pages/ReservationsPage.jsx';
import ReservationEditPage from './pages/ReservationEditPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container main">
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<PropertiesPage />} />
          <Route path="/properties/:id" element={<PropertyDetailPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/categories/:id" element={<CategoryDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify/:token" element={<VerifyAccountPage />} />

          {/* Rutas que requieren sesión */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/properties/new" element={<ProtectedRoute><PropertyFormPage /></ProtectedRoute>} />
          <Route path="/properties/:id/edit" element={<ProtectedRoute><PropertyFormPage /></ProtectedRoute>} />
          <Route path="/categories/new" element={<ProtectedRoute><CategoryFormPage /></ProtectedRoute>} />
          <Route path="/categories/:id/edit" element={<ProtectedRoute><CategoryFormPage /></ProtectedRoute>} />
          <Route path="/reservations" element={<ProtectedRoute><ReservationsPage /></ProtectedRoute>} />
          <Route path="/reservations/:id/edit" element={<ProtectedRoute><ReservationEditPage /></ProtectedRoute>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">StayManager · Trabajo integrador final Full-Stack</div>
      </footer>
    </>
  );
}
