import http from './http'
import { USE_MOCK } from '../utils/constants'
import { mockAddFavorite, mockGetFavorites, mockRemoveFavorite } from '../mocks/favorites.mock'

// Moi ham tra ve ca danh sach moi nhat: { items: [product] }
const url = (productId) => `/favorites/${encodeURIComponent(productId)}`

export function getFavorites() {
  if (USE_MOCK) return mockGetFavorites()
  return http.get('/favorites').then((r) => r.data)
}

export function addFavorite(productId) {
  if (USE_MOCK) return mockAddFavorite(productId)
  return http.put(url(productId)).then((r) => r.data)
}

export function removeFavorite(productId) {
  if (USE_MOCK) return mockRemoveFavorite(productId)
  return http.delete(url(productId)).then((r) => r.data)
}
