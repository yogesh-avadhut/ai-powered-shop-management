import api from './api'
export const returnService = { getAll: () => api.get('/returns'), getById: (id: string) => api.get(`/returns/${id}`), create: (d: any) => api.post('/returns', d), softDelete: (id: string) => api.delete(`/returns/${id}`), restore: (id: string) => api.patch(`/returns/${id}/restore`) }
