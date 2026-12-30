import api from './api.js';

export const catalogService = {
  getProducts: (params = {}) => api.get('/products', { params }),
  getProductsByIds: (ids) => api.get('/products/by-ids', { params: { ids: ids.join(',') } }),
  getProductBySlug: (slug) => api.get(`/products/${slug}`),
  getProductById: (id) => api.get(`/products/id/${id}`),
  getCategories: (all = false) => api.get('/categories', { params: { all } }),
  getBanners: (position) => api.get('/banners', { params: position ? { position } : {} }),
  getReviews: (productId) => api.get(`/reviews/product/${productId}`),
  getFeaturedReviews: () => api.get('/reviews/featured'),
  createReview: (data) => api.post('/reviews', data),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
  getPublicCoupons: () => api.get('/coupons/public'),
  validateCoupon: (code, subtotal) => api.post('/coupons/validate', { code, subtotal }),
  subscribeNewsletter: (email) => api.post('/newsletter', { email }),
  getPaymentConfig: () => api.get('/payments/config'),
};
