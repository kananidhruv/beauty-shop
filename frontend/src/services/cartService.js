import api from './api.js';

export const cartService = {
  getCart: () => api.get('/cart'),
  addToCart: (productId, quantity = 1) => api.post('/cart', { productId, quantity }),
  updateItem: (productId, quantity) => api.patch(`/cart/item/${productId}`, { quantity }),
  removeItem: (productId) => api.delete(`/cart/item/${productId}`),
  clearCart: () => api.delete('/cart'),
  applyCoupon: (code) => api.post('/cart/coupon', { code }),
  mergeCart: (items) => api.post('/cart/merge', { items }),
};
