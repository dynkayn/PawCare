import http from './http'
import { USE_MOCK } from '../utils/constants'
import { mockGetNews, mockGetNewsItem } from '../mocks/news.mock'

// params: { type, page, pageSize } -> { items, total, page, pageSize }
export function getNews(params = {}) {
  if (USE_MOCK) return mockGetNews(params)
  return http.get('/news', { params }).then((r) => r.data)
}

export function getNewsItem(id) {
  if (USE_MOCK) return mockGetNewsItem(id)
  return http.get(`/news/${id}`).then((r) => r.data)
}
