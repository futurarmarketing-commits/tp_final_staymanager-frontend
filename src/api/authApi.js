import { apiRequest } from './client.js';

export function registerUser(data) {
  return apiRequest('/auth/register', { method: 'POST', body: data });
}

export function verifyAccount(token) {
  return apiRequest(`/auth/verify/${token}`);
}

export function loginUser(data) {
  return apiRequest('/auth/login', { method: 'POST', body: data });
}

export function getProfile() {
  return apiRequest('/auth/me');
}
