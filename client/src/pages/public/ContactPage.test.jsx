import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HelmetProvider } from 'react-helmet-async'
import toast from 'react-hot-toast'
import ContactPage from './ContactPage'
import { createContactRequest } from '../../api/contact.api'

vi.mock('../../api/contact.api', () => ({ createContactRequest: vi.fn() }))
vi.mock('../../context/SettingsContext', () => ({ useSettings: () => ({ settings: {} }) }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

async function submit(phone) {
  const user = userEvent.setup()
  render(
    <HelmetProvider>
      <ContactPage />
    </HelmetProvider>
  )
  await user.type(screen.getByLabelText('Họ và tên'), 'Chị Lan')
  await user.type(screen.getByLabelText('Số điện thoại'), phone)
  await user.type(screen.getByLabelText('Lời nhắn'), 'Tư vấn khách sạn mèo')
  await user.click(screen.getByRole('button', { name: /gửi tin nhắn/i }))
}

describe('ContactPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('gui loi nhan len API roi moi bao thanh cong', async () => {
    createContactRequest.mockResolvedValue({})
    await submit('0909 123 456')
    await waitFor(() => expect(toast.success).toHaveBeenCalled())
    expect(createContactRequest).toHaveBeenCalledWith({
      name: 'Chị Lan',
      phone: '0909123456',
      email: '',
      message: 'Tư vấn khách sạn mèo',
    })
    expect(screen.getByLabelText('Lời nhắn')).toHaveValue('')
  })

  it('chan so dien thoai sai, khong goi API', async () => {
    await submit('abc')
    expect(toast.error).toHaveBeenCalledWith('Số điện thoại không hợp lệ')
    expect(createContactRequest).not.toHaveBeenCalled()
  })

  it('API loi thi bao loi va giu nguyen noi dung da nhap', async () => {
    createContactRequest.mockRejectedValue(new Error('Gửi quá nhiều lần'))
    await submit('0909123456')
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Gửi quá nhiều lần'))
    expect(toast.success).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Lời nhắn')).toHaveValue('Tư vấn khách sạn mèo')
  })
})
