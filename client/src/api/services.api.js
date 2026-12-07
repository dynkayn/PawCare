import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockGetServices,
  mockGetService,
  mockCreateService,
  mockUpdateService,
  mockToggleService,
} from '../mocks/services.mock'

export function getServices(params = {}) {
  if (USE_MOCK) return mockGetServices(params)
  return http.get('/services', { params }).then((r) => r.data)
}

export function getService(id) {
  if (USE_MOCK) return mockGetService(id)
  return http.get(`/services/${id}`).then((r) => r.data)
}

export function createService(payload) {
  if (USE_MOCK) return mockCreateService(payload)
  return http.post('/services', payload).then((r) => r.data)
}

export function updateService(id, payload) {
  if (USE_MOCK) return mockUpdateService(id, payload)
  return http.put(`/services/${id}`, payload).then((r) => r.data)
}

export function toggleService(id) {
  if (USE_MOCK) return mockToggleService(id)
  return http.patch(`/services/${id}/toggle`).then((r) => r.data)
}
