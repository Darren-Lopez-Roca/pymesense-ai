import axios from 'axios'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Auth
export const auth = {
  login: (email: string, password: string) =>
    api.post('/auth/login', new URLSearchParams({ username: email, password }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }),
  register: (data: { email: string; password: string; business_name: string }) =>
    api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
}

// Products
export const products = {
  list: () => api.get('/products/'),
  listWithStats: () => api.get('/products/stats'),
  get: (id: number) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products/', data),
  update: (id: number, data: any) => api.put(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
  categories: () => api.get('/products/categories/list'),
}

// Sales
export const sales = {
  list: (params?: any) => api.get('/sales/', { params }),
  summary: (params?: any) => api.get('/sales/summary', { params }),
  create: (data: any) => api.post('/sales/', data),
  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/sales/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  daily: (days?: number) => api.get('/sales/daily', { params: { days } }),
}

// Predictions
export const predictions = {
  generate: (data: { product_id?: number; days_ahead?: number }) =>
    api.post('/predictions/generate', data),
  list: (params?: any) => api.get('/predictions/', { params }),
  summary: (days?: number) => api.get('/predictions/summary', { params: { days_ahead: days } }),
  clear: (productId?: number) => api.delete('/predictions/', { params: { product_id: productId } }),
}

// Recommendations
export const recommendations = {
  generate: () => api.post('/recommendations/generate'),
  list: (params?: any) => api.get('/recommendations/', { params }),
  summary: () => api.get('/recommendations/summary'),
  update: (id: number, data: any) => api.put(`/recommendations/${id}`, data),
  clear: (days?: number) => api.delete('/recommendations/clear', { params: { days } }),
}

// Dashboard
export const dashboard = {
  stats: () => api.get('/dashboard/stats'),
  salesTrend: (days?: number) => api.get('/dashboard/sales-trend', { params: { days } }),
  topProducts: (limit?: number, days?: number) =>
    api.get('/dashboard/top-products', { params: { limit, days } }),
  stockAlerts: () => api.get('/dashboard/stock-alerts'),
  full: () => api.get('/dashboard/'),
}

export default api
