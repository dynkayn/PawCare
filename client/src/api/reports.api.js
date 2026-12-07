import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockGetSummary,
  mockGetRevenue,
  mockGetByService,
  mockGetTopProducts,
  mockGetPeakHours,
  mockGetLowStock,
  mockGetRecentTransactions,
} from '../mocks/reports.mock'

export function getSummary(params = {}) {
  if (USE_MOCK) return mockGetSummary(params)
  return http.get('/admin/reports/summary', { params }).then((r) => r.data)
}

export function getRevenue(params = {}) {
  if (USE_MOCK) return mockGetRevenue(params)
  return http.get('/admin/reports/revenue', { params }).then((r) => r.data)
}

export function getByService(params = {}) {
  if (USE_MOCK) return mockGetByService(params)
  return http.get('/admin/reports/by-service', { params }).then((r) => r.data)
}

export function getTopProducts(params = {}) {
  if (USE_MOCK) return mockGetTopProducts(params)
  return http.get('/admin/reports/top-products', { params }).then((r) => r.data)
}

export function getPeakHours(params = {}) {
  if (USE_MOCK) return mockGetPeakHours(params)
  return http.get('/admin/reports/peak-hours', { params }).then((r) => r.data)
}

export function getLowStock(params = {}) {
  if (USE_MOCK) return mockGetLowStock(params)
  return http.get('/admin/reports/low-stock', { params }).then((r) => r.data)
}

export function getRecentTransactions(params = {}) {
  if (USE_MOCK) return mockGetRecentTransactions(params)
  return http.get('/admin/reports/transactions', { params }).then((r) => r.data)
}
