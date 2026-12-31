import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockAddCartItem,
  mockClearCart,
  mockGetCart,
  mockMergeCart,
  mockRemoveCartItem,
  mockSetCartItem,
} from '../mocks/cart.mock'

// Gio hang cua nguoi da dang nhap. Moi ham tra ve ca gio moi nhat:
// { items: [{ product, qty }], notices: [loi nhan khi hang het / giam ton kho] }
const itemUrl = (productId) => `/cart/items/${encodeURIComponent(productId)}`

export function getCart() {
  if (USE_MOCK) return mockGetCart()
  return http.get('/cart').then((r) => r.data)
}

export function addCartItem(productId, qty) {
  if (USE_MOCK) return mockAddCartItem(productId, qty)
  return http.post('/cart/items', { productId, qty }).then((r) => r.data)
}

export function setCartItem(productId, qty, index) {
  if (USE_MOCK) return mockSetCartItem(productId, qty, index)
  return http.put(itemUrl(productId), { qty, index }).then((r) => r.data)
}

export function removeCartItem(productId) {
  if (USE_MOCK) return mockRemoveCartItem(productId)
  return http.delete(itemUrl(productId)).then((r) => r.data)
}

export function clearCart() {
  if (USE_MOCK) return mockClearCart()
  return http.delete('/cart').then((r) => r.data)
}

// mergeId giong nhau thi may chu chi gop mot lan
export function mergeCart(items, mergeId) {
  if (USE_MOCK) return mockMergeCart(items)
  return http.post('/cart/merge', { items, mergeId }).then((r) => r.data)
}
