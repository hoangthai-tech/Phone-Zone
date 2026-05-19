import api from './axios'
import axios from 'axios'

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  staffLogin: (data) => api.post('/auth/staff/login', data),
  refresh: (refreshToken) => axios.post('/api/auth/refresh', { refreshToken }),
  logout: (refreshToken, isStaff = false) => api.post(`/auth/logout?isStaff=${isStaff}`, { refreshToken })
}
