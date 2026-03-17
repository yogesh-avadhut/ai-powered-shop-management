import api from './api'
export const stickyNoteService = { getAll: () => api.get('/sticky-notes'), create: (d: any) => api.post('/sticky-notes', d), delete: (id: string) => api.delete(`/sticky-notes/${id}`) }
