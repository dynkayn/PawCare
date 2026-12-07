import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockRegister,
  mockLogin,
  mockGetMe,
  mockUpdateProfile,
  mockChangePassword,
  mockResetData,
} from '../mocks/auth.mock'

export function register(payload) {
  if (USE_MOCK) return mockRegister(payload)
  return http.post('/auth/register', payload).then((r) => r.data)
}

export function login(payload) {
  if (USE_MOCK) return mockLogin(payload)
  return http.post('/auth/login', payload).then((r) => r.data)
}

export function getMe() {
  if (USE_MOCK) return mockGetMe()
  return http.get('/auth/me').then((r) => r.data)
}

export function updateProfile(payload) {
  if (USE_MOCK) return mockUpdateProfile(payload)
  return http.put('/users/me', payload).then((r) => r.data)
}

export function changePassword(payload) {
  if (USE_MOCK) return mockChangePassword(payload)
  return http.put('/users/me/password', payload).then((r) => r.data)
}

export function resetSampleData() {
  if (USE_MOCK) return mockResetData()
  return http.post('/admin/reset-sample-data').then((r) => r.data)
}
