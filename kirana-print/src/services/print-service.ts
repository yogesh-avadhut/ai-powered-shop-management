import api from './api'
export const printService = {
  readWeight: () => api.get('/weight/read'),
  generateQR: (data: { productName: string; weight: number; unit: string; pricePerKg: number }) => api.post('/qr/generate', data),
  getProducts: () => api.get('/products')
}
