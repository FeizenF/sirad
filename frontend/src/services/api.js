import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'
export const TOKEN_KEY = 'sirad_token'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      const hadToken = Boolean(localStorage.getItem(TOKEN_KEY))
      localStorage.removeItem(TOKEN_KEY)
      if (hadToken && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth:logout'))
      }
    }
    return Promise.reject(error)
  },
)

export default api
