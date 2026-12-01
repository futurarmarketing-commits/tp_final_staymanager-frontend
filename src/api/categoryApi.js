import { apiRequest } from './client.js';

export function getCategories() {
  return apiRequest('/categories');
}

export function getCategory(id) {
  return apiRequest(`/categories/${id}`);
}

export function createCategory(data) {
  return apiRequest('/categories', { method: 'POST', body: data });
}

export function updateCategory(id, data) {
  return apiRequest(`/categories/${id}`, { method: 'PUT', body: data });
}

export function deleteCategory(id) {
  return apiRequest(`/categories/${id}`, { method: 'DELETE' });
}
