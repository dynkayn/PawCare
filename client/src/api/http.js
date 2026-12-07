import axios from 'axios'
import { API_URL } from '../utils/constants'

const http = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('pawcare.token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      window.localStorage.removeItem('pawcare.token')
      window.localStorage.removeItem('pawcare.user')
      if (!window.location.pathname.startsWith('/dang-nhap')) {
        window.location.href = '/dang-nhap'
      }
    }
    const message =
      error.response?.data?.message || error.message || 'Đã có lỗi xảy ra, vui lòng thử lại'
    return Promise.reject(Object.assign(new Error(message), { code: status || 500, error }))
  }
)

export default http
