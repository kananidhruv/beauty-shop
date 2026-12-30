import api from './api.js';

export const adminService = {
  getDashboard: (days = 14) => api.get('/admin/dashboard', { params: { days } }),
  getSubscribers: () => api.get('/admin/subscribers'),

  getProducts: (params = {}) => api.get('/admin/products', { params }),
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  uploadImages: (files) => {
    const form = new FormData();
    files.forEach((f) => form.append('images', f));
    return api.post('/admin/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  getCategories: () => api.get('/admin/categories', { params: { all: true } }),
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),

  getOrders: (params = {}) => api.get('/admin/orders', { params }),
  getOrder: (id) => api.get(`/admin/orders/${id}`),
  updateOrderStatus: (id, orderStatus, note = '') =>
    api.patch(`/admin/orders/${id}/status`, { orderStatus, note }),
  updatePaymentStatus: (id, paymentStatus, note = '') =>
    api.patch(`/admin/orders/${id}/payment`, { paymentStatus, note }),
  cancelOrder: (id) => api.post(`/admin/orders/${id}/cancel`, { reason: 'Cancelled by admin' }),

  getCustomers: (params = {}) => api.get('/admin/customers', { params }),
  updateCustomer: (id, data) => api.put(`/admin/customers/${id}`, data),
  deleteCustomer: (id) => api.delete(`/admin/customers/${id}`),

  getCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data) => api.post('/admin/coupons', data),
  updateCoupon: (id, data) => api.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`),

  getBanners: () => api.get('/admin/banners'),
  createBanner: (data) => api.post('/admin/banners', data),
  updateBanner: (id, data) => api.put(`/admin/banners/${id}`, data),
  deleteBanner: (id) => api.delete(`/admin/banners/${id}`),

  getReviews: (params = {}) => api.get('/admin/reviews', { params }),
  updateReviewApproval: (id, isApproved) => api.patch(`/admin/reviews/${id}`, { isApproved }),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};
