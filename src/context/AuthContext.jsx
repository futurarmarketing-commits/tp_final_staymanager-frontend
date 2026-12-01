import { createContext, useContext, useEffect, useState } from 'react';
import { getProfile, loginUser } from '../api/authApi.js';

const AuthContext = createContext(null);

function getSavedUser() {
  const savedUser = localStorage.getItem('user');
  return savedUser ? JSON.parse(savedUser) : null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);

  async function login(email, password) {
    const data = await loginUser({ email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  // client.js dispara este evento cuando la API responde 401 (token vencido o inválido)
  useEffect(() => {
    window.addEventListener('session-expired', logout);
    return () => window.removeEventListener('session-expired', logout);
  }, []);

  // Al abrir la app con una sesión guardada, se comprueba que el token siga siendo válido
  useEffect(() => {
    if (localStorage.getItem('token')) {
      getProfile().catch(() => {});
    }
  }, []);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
