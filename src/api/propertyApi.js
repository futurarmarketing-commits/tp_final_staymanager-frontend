import { apiRequest } from './client.js';

export function getProperties() {
  return apiRequest('/properties');
}

export function getMyProperties() {
  return apiRequest('/properties/mine');
}

export function getProperty(id) {
  return apiRequest(`/properties/${id}`);
}

export function createProperty(data) {
  return apiRequest('/properties', { method: 'POST', body: data });
}

export function updateProperty(id, data) {
  return apiRequest(`/properties/${id}`, { method: 'PUT', body: data });
}

export function deleteProperty(id) {
  return apiRequest(`/properties/${id}`, { method: 'DELETE' });
}
