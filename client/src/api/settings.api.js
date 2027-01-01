import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockGetSettings,
  mockUpdateSettings,
  mockGetUsers,
  mockGetUserDetail,
  mockResetCustomerPassword,
} from '../mocks/settings.mock'

export function getSettings() {
  if (USE_MOCK) return mockGetSettings()
  return http.get('/settings').then((r) => r.data)
}

export function updateSettings(payload) {
  if (USE_MOCK) return mockUpdateSettings(payload)
  return http.put('/settings', payload).then((r) => r.data)
}

export function getUsers(params = {}) {
  if (USE_MOCK) return mockGetUsers(params)
  return http.get('/admin/users', { params }).then((r) => r.data)
}

export function getUserDetail(id) {
  if (USE_MOCK) return mockGetUserDetail(id)
  return http.get(`/admin/users/${id}`).then((r) => r.data)
}

export function resetCustomerPassword(id, newPassword) {
  if (USE_MOCK) return mockResetCustomerPassword(id, newPassword)
  return http.put(`/admin/users/${id}/password`, { newPassword }).then((r) => r.data)
}
