// Khung chat: the huong dan, nut goi y, gui lai khi loi, nho chu de truoc
import { readFileSync, readdirSync } from 'node:fs'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { sendMessage } from '../../api/chat.api'
import { mockSendMessage } from '../../mocks/chatbot.mock'
import ChatWidget from './ChatWidget'

vi.mock('../../api/chat.api', () => ({ sendMessage: vi.fn() }))
vi.mock('../../context/AuthContext', () => ({ CHAT_KEY: 'chat', useAuth: () => ({ user: null }) }))

async function openChat() {
  render(
    <MemoryRouter>
      <ChatWidget />
    </MemoryRouter>
  )
  const user = userEvent.setup()
  await user.click(screen.getByLabelText('Mở khung chat PawCare'))
  return user
}

beforeEach(() => {
  window.sessionStorage.clear()
  window.localStorage.clear()
  sendMessage.mockReset()
})

it('hien the huong dan va bam goi y thi gui dung cau, kem chu de truoc', async () => {
  sendMessage.mockImplementation(mockSendMessage)
  const user = await openChat()
  await user.type(screen.getByLabelText('Nội dung tin nhắn'), 'tắm cho chó con thế nào{Enter}')
  expect(await screen.findByText('Tắm cho thú cưng đúng cách', {}, { timeout: 3000 })).toBeInTheDocument()
  expect(screen.getByText('Khi nào cần gặp bác sĩ')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Vệ sinh tai thế nào?' }))
  expect(await screen.findByText('Vệ sinh tai và dấu hiệu viêm tai', {}, { timeout: 3000 })).toBeInTheDocument()
  expect(sendMessage.mock.calls[1][0]).toMatchObject({
    message: 'Vệ sinh tai thế nào?',
    context: { kind: 'topic', topic: 'bath', species: 'dog' },
  })
}, 15000)

it('dong duoc khung chat roi mo lai', async () => {
  const user = await openChat()
  await user.click(screen.getByLabelText('Đóng khung chat'))
  expect(screen.queryByLabelText('Nội dung tin nhắn')).toBeNull()
  await user.click(screen.getByLabelText('Mở khung chat PawCare'))
  expect(screen.getByLabelText('Nội dung tin nhắn')).toBeInTheDocument()
})

it('gui loi thi nut Gui lai gui dung noi dung cu, khong lap tin nhan', async () => {
  sendMessage.mockRejectedValueOnce(new Error('Mất mạng'))
  const user = await openChat()
  await user.type(screen.getByLabelText('Nội dung tin nhắn'), 'mèo bị ho{Enter}')
  await screen.findByText('Mất mạng')
  sendMessage.mockResolvedValueOnce({ sessionId: 's', blocks: [{ type: 'text', text: 'Giữ ấm cho bé' }] })
  await user.click(screen.getByRole('button', { name: /Gửi lại/ }))
  expect(await screen.findByText('Giữ ấm cho bé')).toBeInTheDocument()
  expect(sendMessage.mock.calls[1][0].message).toBe('mèo bị ho')
  expect(screen.getAllByText('mèo bị ho')).toHaveLength(1)
  await waitFor(() => expect(screen.queryByText('Mất mạng')).toBeNull())
})

it('kien thuc cua ban du lieu gia giong het server', () => {
  const server = '../server/src/chat/'
  for (const file of readdirSync(server)) {
    expect(readFileSync(`src/mocks/chat/${file}`, 'utf8')).toBe(readFileSync(server + file, 'utf8'))
  }
})
