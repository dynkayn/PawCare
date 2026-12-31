import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockCreateOrder,
  mockGetMyOrders,
  mockGetOrderById,
  mockCancelOrder,
  mockReportTransfer,
  mockConfirmPayment,
  mockGetOrders,
  mockUpdateOrderStatus,
} from '../mocks/orders.mock'

export function createOrder(payload) {
  if (USE_MOCK) return mockCreateOrder(payload)
  return http.post('/orders', payload).then((r) => r.data)
}

export function getMyOrders(params = {}) {
  if (USE_MOCK) return mockGetMyOrders(params)
  return http.get('/orders/me', { params }).then((r) => r.data)
}

export function getOrder(id) {
  if (USE_MOCK) return mockGetOrderById(id)
  return http.get(`/orders/${id}`).then((r) => r.data)
}

export function cancelOrder(id) {
  if (USE_MOCK) return mockCancelOrder(id)
  return http.put(`/orders/${id}/cancel`).then((r) => r.data)
}

export function reportTransfer(id) {
  if (USE_MOCK) return mockReportTransfer(id)
  return http.put(`/orders/${id}/report-transfer`).then((r) => r.data)
}

export function confirmPayment(id) {
  if (USE_MOCK) return mockConfirmPayment(id)
  return http.put(`/orders/${id}/confirm-payment`).then((r) => r.data)
}

export function getOrders(params = {}) {
  if (USE_MOCK) return mockGetOrders(params)
  return http.get('/orders', { params }).then((r) => r.data)
}

export function updateOrderStatus(id, payload) {
  if (USE_MOCK) return mockUpdateOrderStatus(id, payload)
  return http.put(`/orders/${id}/status`, payload).then((r) => r.data)
}
