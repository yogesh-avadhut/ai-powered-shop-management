import api from './api'
export const reportService = { getDashboardKPI: () => api.get('/reports/dashboard-kpi'), generateDaily: () => api.post('/reports/generate-daily'), getDaily: (date?: string) => api.get('/reports/daily', { params: { date } }), getByRange: (from: string, to: string) => api.get('/reports/range', { params: { from, to } }) }
