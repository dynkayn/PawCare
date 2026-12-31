// Sinh 40 don hang mau trong 90 ngay
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { PRODUCT_CATALOG } from './catalog'

dayjs.extend(utc)
dayjs.extend(timezone)

const TZ = 'Asia/Ho_Chi_Minh'

const USERS = ['usr-cus-1', 'usr-cus-2', 'usr-cus-3']
const STATUSES = ['pending', 'shipping', 'completed', 'cancelled']

export function buildOrders() {
  const now = dayjs().tz(TZ)
  const items = []
  for (let i = 0; i < 40; i += 1) {
    const created = now.subtract(Math.floor((i * 90) / 40), 'day')
    const qty = 1 + (i % 3)
    const itemsInOrder = [
      { productId: `prd-${(i % 30) + 1}`, name: PRODUCT_CATALOG[i % 30].name, price: PRODUCT_CATALOG[i % 30].price, qty },
    ]
    const total = itemsInOrder.reduce((sum, item) => sum + item.price * item.qty, 0)
    const status = STATUSES[i % STATUSES.length]
    items.push({
      id: `ord-${i + 1}`,
      userId: USERS[i % USERS.length],
      items: itemsInOrder,
      totalPrice: total,
      status,
      address: '123 Nguyễn Văn Linh, Quận 5, TP. Hồ Chí Minh',
      phone: `090200000${(i % 3) + 1}`,
      paymentStatus: status === 'completed' ? 'paid' : 'unpaid',
      createdAt: created.toISOString(),
    })
  }
  return items
}