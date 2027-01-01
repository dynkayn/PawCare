import http from './http'
import { USE_MOCK } from '../utils/constants'
import { mockGetStaff, mockCreateStaff, mockResetStaffPassword, mockDeleteStaff } from '../mocks/staff.mock'

// Quan ly tai khoan nhan vien (chi quan tri vien)
export function getStaff() {
  if (USE_MOCK) return mockGetStaff()
  return http.get('/admin/staff').then((r) => r.data)
}

export function createStaff(payload) {
  if (USE_MOCK) return mockCreateStaff(payload)
  return http.post('/admin/staff', payload).then((r) => r.data)
}

export function resetStaffPassword(id, newPassword) {
  if (USE_MOCK) return mockResetStaffPassword(id, newPassword)
  return http.put(`/admin/staff/${id}/password`, { newPassword }).then((r) => r.data)
}

export function deleteStaff(id) {
  if (USE_MOCK) return mockDeleteStaff(id)
  return http.delete(`/admin/staff/${id}`).then((r) => r.data)
}
