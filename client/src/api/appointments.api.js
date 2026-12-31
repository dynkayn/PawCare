import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockGetAvailability,
  mockGetAvailabilityDays,
  mockCreateAppointment,
  mockGetMyAppointments,
  mockCancelAppointment,
  mockRescheduleAppointment,
  mockGetAppointments,
  mockUpdateAppointmentStatus,
} from '../mocks/appointments.mock'

export function getAvailability(date, serviceId) {
  if (USE_MOCK) return mockGetAvailability(date, serviceId)
  return http.get('/appointments/availability', { params: { date, serviceId } }).then((r) => r.data)
}

export function getAvailabilityDays(serviceId) {
  if (USE_MOCK) return mockGetAvailabilityDays(serviceId)
  return http.get('/appointments/availability/days', { params: { serviceId } }).then((r) => r.data)
}

export function createAppointment(payload) {
  if (USE_MOCK) return mockCreateAppointment(payload)
  return http.post('/appointments', payload).then((r) => r.data)
}

export function getMyAppointments(params = {}) {
  if (USE_MOCK) return mockGetMyAppointments(params)
  return http.get('/appointments/me', { params }).then((r) => r.data)
}

export function cancelAppointment(id) {
  if (USE_MOCK) return mockCancelAppointment(id)
  return http.put(`/appointments/${id}/cancel`).then((r) => r.data)
}

export function rescheduleAppointment(id, payload) {
  if (USE_MOCK) return mockRescheduleAppointment(id, payload)
  return http.put(`/appointments/${id}/reschedule`, payload).then((r) => r.data)
}

export function getAppointments(params = {}) {
  if (USE_MOCK) return mockGetAppointments(params)
  return http.get('/appointments', { params }).then((r) => r.data)
}

export function updateAppointmentStatus(id, payload) {
  if (USE_MOCK) return mockUpdateAppointmentStatus(id, payload)
  return http.put(`/appointments/${id}/status`, payload).then((r) => r.data)
}
