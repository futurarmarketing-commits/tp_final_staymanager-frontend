const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Función base para todas las llamadas a la API: agrega el token si hay sesión
// y convierte las respuestas con error en excepciones con un mensaje legible.
export async function apiRequest(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Probá de nuevo en unos segundos.');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Si el token venció o es inválido, se avisa al AuthContext para cerrar la sesión
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event('session-expired'));
    }

    const message = data?.errors?.join('. ') || data?.message || 'Ocurrió un error inesperado';
    throw new Error(message);
  }

  return data;
}
