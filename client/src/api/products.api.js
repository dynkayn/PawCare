import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockGetProducts,
  mockGetProduct,
  mockCreateProduct,
  mockUpdateProduct,
  mockDeleteProduct,
  mockToggleProduct,
} from '../mocks/products.mock'
import {
  mockGetCategories,
  mockCreateCategory,
  mockUpdateCategory,
  mockDeleteCategory,
} from '../mocks/categories.mock'

export function getProducts(params = {}) {
  if (USE_MOCK) return mockGetProducts(params)
  return http.get('/products', { params }).then((r) => r.data)
}

export function getProduct(slug) {
  if (USE_MOCK) return mockGetProduct(slug)
  return http.get(`/products/${slug}`).then((r) => r.data)
}

export function createProduct(payload) {
  if (USE_MOCK) return mockCreateProduct(payload)
  return http.post('/products', payload).then((r) => r.data)
}

export function updateProduct(id, payload) {
  if (USE_MOCK) return mockUpdateProduct(id, payload)
  return http.put(`/products/${id}`, payload).then((r) => r.data)
}

export function deleteProduct(id) {
  if (USE_MOCK) return mockDeleteProduct(id)
  return http.delete(`/products/${id}`).then((r) => r.data)
}

export function toggleProduct(id, payload) {
  if (USE_MOCK) return mockToggleProduct(id, payload)
  return http.patch(`/products/${id}/toggle`, payload).then((r) => r.data)
}

export function getCategories() {
  if (USE_MOCK) return mockGetCategories()
  return http.get('/categories').then((r) => r.data)
}

export function createCategory(payload) {
  if (USE_MOCK) return mockCreateCategory(payload)
  return http.post('/categories', payload).then((r) => r.data)
}

export function updateCategory(id, payload) {
  if (USE_MOCK) return mockUpdateCategory(id, payload)
  return http.put(`/categories/${id}`, payload).then((r) => r.data)
}

export function deleteCategory(id) {
  if (USE_MOCK) return mockDeleteCategory(id)
  return http.delete(`/categories/${id}`).then((r) => r.data)
}
