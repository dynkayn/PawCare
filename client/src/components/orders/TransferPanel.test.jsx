import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { reportTransfer } from '../../api/orders.api'
import TransferPanel from './TransferPanel'

const shop = vi.hoisted(() => ({ settings: {} }))
vi.mock('../../context/SettingsContext', () => ({ useSettings: () => shop }))
vi.mock('../../api/orders.api', () => ({ getOrder: vi.fn(), reportTransfer: vi.fn() }))
vi.mock('qrcode', () => ({ default: { toDataURL: async () => 'data:image/png;base64,AA' } }))

const order = { id: 'ord-1a2b', totalPrice: 450000, status: 'pending', paymentMethod: 'bank_transfer', paymentStatus: 'unpaid', transferReportedAt: null }
function Page({ initial }) {
  const [value, setValue] = useState(initial)
  return <TransferPanel order={value} onChange={setValue} />
}

beforeEach(() => {
  shop.settings = { bankBin: '970407', bankAccount: '0123456789', bankHolder: 'NGUYEN VAN A', phone: '0909' }
})

it('hien ma QR, thong tin chuyen khoan; bao da chuyen thi doi sang cho xac nhan', async () => {
  reportTransfer.mockResolvedValue({ ...order, transferReportedAt: new Date().toISOString() })
  render(<Page initial={order} />)
  expect(await screen.findByAltText(/Mã VietQR chuyển 450\.000/)).toBeInTheDocument()
  for (const text of ['Techcombank', '0123456789', 'NGUYEN VAN A', 'PAWCARE ORD1A2B']) {
    expect(screen.getByText(text)).toBeInTheDocument()
  }
  await userEvent.click(screen.getByRole('button', { name: 'Tôi đã chuyển khoản' }))
  expect(await screen.findByText(/PawCare đang kiểm tra/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Tôi đã chuyển khoản' })).toBeNull()
})

it('don COD khong hien gi, don da nhan tien khong hien ma QR', () => {
  const { container, unmount } = render(<Page initial={{ ...order, paymentMethod: 'cod' }} />)
  expect(container).toBeEmptyDOMElement()
  unmount()
  render(<Page initial={{ ...order, paymentStatus: 'paid' }} />)
  expect(screen.getByText(/đã nhận được tiền/)).toBeInTheDocument()
  expect(screen.queryByRole('img')).toBeNull()
})
