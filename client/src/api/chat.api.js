import http from './http'
import { USE_MOCK } from '../utils/constants'
import { mockSendMessage } from '../mocks/chatbot.mock'

export function sendMessage(payload) {
  if (USE_MOCK) return mockSendMessage(payload)
  return http.post('/chat', payload).then((r) => r.data)
}
