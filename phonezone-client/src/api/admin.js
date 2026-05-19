import api from './axios'

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),

  // Orders — managed via /orders with Admin/Staff role
  getOrders: (params) => api.get('/orders', { params }),
  updateOrderStatus: (id, status) => api.put(`/orders/${id}/status`, JSON.stringify(status), {
    headers: { 'Content-Type': 'application/json' }
  }),

  // Customers
  getCustomers: (params) => api.get('/admin/customers', { params }),

  // Staff
  getStaff: () => api.get('/admin/staff'),
  createStaff: (data) => api.post('/admin/staff', data),
  changeStaffRole: (id, role) => api.put(`/admin/staff/${id}/role`, { role }),

  // Products — managed via /products with Admin/Staff role
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),
  uploadImage: (formData) => api.post('/products/upload-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
}
