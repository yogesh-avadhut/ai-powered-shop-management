import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const readWeightFromScale = async (): Promise<number | null> => {
  try {
    const res = await api.get('/weight/read')
    return res.data.data.weight
  } catch {
    return null
  }
}

export const generateQRLabel = async (data: {
  productName: string
  weight: number
  unit: string
  pricePerKg: number
}) => {
  const res = await api.post('/qr/generate', data)
  return res.data.data
}

export const getProducts = async () => {
  const res = await api.get('/products')
  return res.data.data
}
