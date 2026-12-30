import api from './api.js';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleConfig: () => api.get('/auth/google/config'),
  googleLogin: (credential, intent = 'signin') => api.post('/auth/google', { credential, intent }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (password, token) => api.post(`/auth/reset-password/${token || ''}`, { password }),
  changePassword: (currentPassword, newPassword) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
};
