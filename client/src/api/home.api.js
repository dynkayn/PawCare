import http from './http'
import { USE_MOCK } from '../utils/constants'
import { mockGetHomeContent, mockUpdateHomeContent } from '../mocks/home.mock'

export function getHomeContent() {
  if (USE_MOCK) return mockGetHomeContent()
  return http.get('/home-content').then((r) => r.data)
}

export function updateHomeContent(payload) {
  if (USE_MOCK) return mockUpdateHomeContent(payload)
  return http.put('/home-content', payload).then((r) => r.data)
}
