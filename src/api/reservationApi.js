import { apiRequest } from './client.js';

export function getMyReservations() {
  return apiRequest('/reservations/mine');
}

export function getReservationsForMyProperties() {
  return apiRequest('/reservations/my-properties');
}

export function getReservation(id) {
  return apiRequest(`/reservations/${id}`);
}

export function createReservation(data) {
  return apiRequest('/reservations', { method: 'POST', body: data });
}

export function updateReservation(id, data) {
  return apiRequest(`/reservations/${id}`, { method: 'PUT', body: data });
}

export function cancelReservation(id) {
  return apiRequest(`/reservations/${id}/cancel`, { method: 'PATCH' });
}

export function deleteReservation(id) {
  return apiRequest(`/reservations/${id}`, { method: 'DELETE' });
}
