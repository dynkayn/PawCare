import http from './http'
import { USE_MOCK } from '../utils/constants'

// ---------------------------------------------------------------------------
// Yeu cau tu van (public)
// ---------------------------------------------------------------------------
export function createContactRequest(payload) {
  if (USE_MOCK) {
    // Mock: gia lap thanh cong de UI van chay khi khong co backend
    return Promise.resolve({
      id: `ct-${Date.now()}`,
      ...payload,
      status: 'new',
      createdAt: new Date().toISOString(),
    })
  }
  return http.post('/contact-requests', payload).then((r) => r.data)
}

// ---------------------------------------------------------------------------
// Dang ky nhan tin khuyen mai (public)
// ---------------------------------------------------------------------------
export function subscribeNewsletter(email) {
  if (USE_MOCK) {
    return Promise.resolve({
      id: `nl-${Date.now()}`,
      email,
      status: 'active',
      createdAt: new Date().toISOString(),
    })
  }
  return http.post('/newsletter', { email }).then((r) => r.data)
}

// ---------------------------------------------------------------------------
// Admin: quan ly yeu cau tu van
// ---------------------------------------------------------------------------
export function getContactRequests(params = {}) {
  if (USE_MOCK) {
    return Promise.resolve({ items: [], total: 0, newCount: 0, page: 1, pageSize: 10 })
  }
  return http.get('/admin/contact-requests', { params }).then((r) => r.data)
}

export function updateContactRequest(id, payload) {
  if (USE_MOCK) return Promise.resolve({ id, ...payload })
  return http.put(`/admin/contact-requests/${id}`, payload).then((r) => r.data)
}

export function deleteContactRequest(id) {
  if (USE_MOCK) return Promise.resolve({ message: 'Đã xóa' })
  return http.delete(`/admin/contact-requests/${id}`).then((r) => r.data)
}

// ---------------------------------------------------------------------------
// Admin: danh sach dang ky nhan tin
// ---------------------------------------------------------------------------
export function getNewsletterSubscribers(params = {}) {
  if (USE_MOCK) {
    return Promise.resolve({ items: [], total: 0, activeCount: 0, page: 1, pageSize: 20 })
  }
  return http.get('/admin/newsletter', { params }).then((r) => r.data)
}

export function unsubscribeNewsletter(id) {
  if (USE_MOCK) return Promise.resolve({ id, status: 'unsubscribed' })
  return http.put(`/admin/newsletter/${id}/unsubscribe`).then((r) => r.data)
}
