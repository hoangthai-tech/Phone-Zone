import api from './axios'

export const productApi = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  getBrands: () => api.get('/products/brands'),
  getFeatured: () => api.get('/products/featured'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  uploadImage: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/products/upload-image', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  }
}
