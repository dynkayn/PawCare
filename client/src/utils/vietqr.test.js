import { expect, it } from 'vitest'
import { awaitsTransfer, paymentInfo } from './payment'
import { buildVietQr, crc16, transferContent } from './vietqr'

// Doc lai chuoi EMVCo thanh { id: gia tri }
function parse(text) {
  const out = {}
  for (let i = 0; i < text.length; ) {
    const len = Number(text.slice(i + 2, i + 4))
    out[text.slice(i, i + 2)] = text.slice(i + 4, i + 4 + len)
    i += 4 + len
  }
  return out
}

it('CRC dung voi gia tri chuan', () => expect(crc16('123456789')).toBe('29B1'))

it('ma QR co dung ngan hang, tai khoan, so tien, noi dung va ma kiem tra', () => {
  const qr = buildVietQr({ bin: '970407', account: '0123456789', amount: 450000, content: transferContent('ord-1a2b') })
  const data = parse(qr)
  const receiver = parse(data['38'])
  expect(receiver['00']).toBe('A000000727')
  expect(parse(receiver['01'])).toEqual({ '00': '970407', '01': '0123456789' })
  expect(receiver['02']).toBe('QRIBFTTA')
  expect(data['53']).toBe('704')
  expect(data['54']).toBe('450000')
  expect(parse(data['62'])['08']).toBe('PAWCARE ORD1A2B')
  expect(data['63']).toBe(crc16(qr.slice(0, -4)))
})

it('nhan tinh trang tien', () => {
  const order = { paymentMethod: 'bank_transfer', paymentStatus: 'unpaid', status: 'pending' }
  expect(paymentInfo(order).label).toBe('Chờ chuyển khoản')
  expect(paymentInfo({ ...order, transferReportedAt: 'x' }).label).toBe('Chờ xác nhận tiền')
  expect(paymentInfo({ ...order, paymentStatus: 'paid' }).label).toBe('Đã thanh toán')
  expect(paymentInfo({ ...order, paymentStatus: 'paid', status: 'cancelled' }).label).toBe('Chờ hoàn tiền')
  expect(awaitsTransfer({ ...order, paymentMethod: 'cod' })).toBe(false)
})
