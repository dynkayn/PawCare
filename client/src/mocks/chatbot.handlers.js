// Cac nhanh tra loi cua bot gia
import { getDb } from './db'
import { has, textBlock } from './chatbot.helpers'
import { serviceBlock, productBlock, slotsBlock } from './chatbot.blocks'
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

const TZ = 'Asia/Ho_Chi_Minh'

export function handleBooking(text, sessionId) {
  const db = getDb()
  const service = db.services.find((s) => s.type === 'grooming')
  const tomorrow = dayjs().tz(TZ).add(1, 'day').format('YYYY-MM-DD')
  const slots = openSlots(tomorrow, db.settings.capacity)
  return {
    sessionId,
    blocks: [
      textBlock('Mình giúp bạn đặt lịch nhé! Trước tiên là dịch vụ bạn muốn sử dụng:'),
      serviceBlock(service),
      textBlock(`Các khung giờ còn trống ngày ${tomorrow}:`),
      slotsBlock(slots),
    ],
  }
}

export function handleProducts(text, sessionId) {
  const db = getDb()
  const words = ['thức ăn', 'hạt', 'cát', 'pate', 'đồ chơi', 'phụ kiện', 'sản phẩm']
  const keyword = words.find((w) => text.includes(w))
  let products = db.products.filter((p) => p.isActive && p.stock > 0)
  if (keyword) {
    const category = db.categories.find((c) => c.name.toLowerCase().includes(keyword))
    if (category) products = products.filter((p) => p.categoryId === category.id)
  }
  products = products.slice(0, 3)
  return {
    sessionId,
    blocks: [
      textBlock('Mình gợi ý cho bạn một vài sản phẩm bán chạy tại PawCare:'),
      { type: 'products', items: products.map(productBlock) },
    ],
  }
}

function openSlots(date, capacity) {
  const db = getDb()
  const settings = db.settings
  const step = Number(settings.slotStep) || 30
  const start = dayjs.tz(`${date} ${settings.openTime}`, TZ)
  const end = dayjs.tz(`${date} ${settings.closeTime}`, TZ)
  const slots = []
  let cursor = start
  while (cursor.isBefore(end)) {
    const time = cursor.format('HH:mm')
    const count = db.appointments.filter((a) => {
      if (a.status === 'cancelled') return false
      if (a.startTime.slice(0, 10) !== date) return false
      return dayjs(a.startTime).tz(TZ).format('HH:mm') === time
    }).length
    if (count < capacity && cursor.isAfter(dayjs().tz(TZ))) {
      slots.push({ time, available: true })
    }
    cursor = cursor.add(step, 'minute')
  }
  return slots
}

export { has, textBlock }
