import http from './http'
import { USE_MOCK } from '../utils/constants'

export async function sendMessage(payload) {
  if (USE_MOCK) {
    // Chi tai bot gia khi can, khong lam nang ban chay API that
    const { mockSendMessage } = await import('../mocks/chatbot.mock')
    return mockSendMessage(payload)
  }
  // Tro ly AI co the mat lau hon cac API khac
  return http.post('/chat', payload, { timeout: 45000 }).then((r) => r.data)
}
