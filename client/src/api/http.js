import axios from 'axios'
import { API_URL } from '../utils/constants'

export const SESSION_EXPIRED_EVENT = 'pawcare:session-expired'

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
    // Token het han / khong con hop le: AuthProvider se dang xuat va bao cho nguoi dung.
    // Dang nhap sai mat khau cung tra 401 nhung khong phai het phien.
    if (status === 401 && error.config?.headers?.Authorization && error.config.url !== '/auth/login') {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }
    let message = error.response?.data?.message
    if (!message) {
      if (error.code === 'ECONNABORTED') message = 'Máy chủ phản hồi quá lâu, vui lòng thử lại'
      else if (!error.response) message = 'Không kết nối được máy chủ, vui lòng kiểm tra mạng rồi thử lại'
      else message = 'Đã có lỗi xảy ra, vui lòng thử lại'
    }
    return Promise.reject(Object.assign(new Error(message), { code: status || 500, error }))
  }
)

export default http
