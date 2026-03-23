import axios from 'axios'
import { clearAccessToken, getAccessToken } from '@/lib/authToken'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7032'

export const apiClient = axios.create({
  baseURL,
  timeout: 120_000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const t = getAccessToken()
  if (t) {
    config.headers.Authorization = `Bearer ${t}`
  }
  return config
})

apiClient.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = String(err?.config?.url ?? '')
    const isLogin = url.includes('/api/Auth/login')
    if (err?.response?.status === 401 && !isLogin) {
      clearAccessToken()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login')
      }
    }
    return Promise.reject(err)
  }
)

export { baseURL as apiBaseUrl }
