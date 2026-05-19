import api from './axios'

export const cartApi = {
  getCart: () => api.get('/cart'),
  addToCart: (data) => api.post('/cart', data),
  updateCart: (cartId, data) => api.put(`/cart/${cartId}`, data),
  removeItem: (cartId) => api.delete(`/cart/${cartId}`),
  clearCart: () => api.delete('/cart/clear')
}
