import api from './api'
export const purchaseService = { getAll: (p?: any) => api.get('/purchases', { params: p }), getById: (id: string) => api.get(`/purchases/${id}`), create: (d: any) => api.post('/purchases', d), softDelete: (id: string) => api.delete(`/purchases/${id}`) }
