import { getDb, getSession } from './db'
import { delay } from './helpers'
import { textBlock } from './chatbot.helpers'
import { serviceBlock, productBlock, confirmBlock, appointmentBlock } from './chatbot.blocks'
import { handleBooking } from './chatbot.handlers'
import { mockGetAvailability, mockGetAvailabilityDays } from './appointments.mock'
import { plan, planAction, planDate, rankByWords } from './chat/careBrain'
import { composeReply } from './chat/careReply'

// Cac ham lay du lieu tu DB gia, giong shopData() trong server/src/services/chat.service.js
function shopData(userId) {
  const db = getDb()
  const newest = [...db.news].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
  return {
    loggedIn: Boolean(userId),
    settings: async () => db.settings,
    services: async (type) =>
      db.services.filter((s) => s.isActive !== false && (!type || s.type === type)).map(serviceBlock),
    async products({ category, species, message, limit }) {
      const found =
        category && db.categories.find((c) => c.name.toLowerCase().includes(category.toLowerCase()))
      const all = db.products
        .filter((p) => p.isActive && p.stock > 0)
        .filter((p) => !species || p.petType === species)
        .filter((p) => !found || p.categoryId === found.id)
        .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
      const ranked = rankByWords(message, all, (p) => `${p.name} ${p.brand}`)
      return [...new Set([...ranked, ...all])].slice(0, limit).map(productBlock)
    },
    articles: async (ids) => ids.map((id) => db.news.find((n) => n.id === id)).filter(Boolean),
    allArticles: async () => newest,
    promotions: async () => newest.filter((n) => n.type === 'promotion').slice(0, 3),
    openDays: mockGetAvailabilityDays,
    slots: (serviceId, date) => mockGetAvailability(date, serviceId),
    orders: async () =>
      db.orders
        .filter((o) => o.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    appointments: async () =>
      db.appointments
        .filter((a) => a.userId === userId && ['pending', 'confirmed'].includes(a.status))
        .filter((a) => new Date(a.startTime) > new Date())
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
        .map((a) => ({
          ...a,
          serviceName: db.services.find((s) => s.id === a.serviceId)?.name || '',
          petName: db.pets.find((p) => p.id === a.petId)?.name || '',
        })),
  }
}

export async function mockSendMessage(payload) {
  await delay(400, 800)
  const db = getDb()
  const message = String(payload.message || '').trim()
  const action = payload.action
  const sessionId = payload.sessionId || `sess-${Date.now()}`
  const reply = (blocks, context = null) => ({ sessionId, blocks, context })

  if (action?.name === 'select_slot') {
    const { date, value: time } = action.payload || {}
    return reply([
      textBlock(`Bạn đã chọn khung giờ ${time} ngày ${date}. Vui lòng xác nhận thông tin.`),
      confirmBlock({ date, time }),
    ])
  }
  if (action?.name === 'confirm_appointment') {
    return reply([appointmentBlock({ date: action.payload?.date, time: action.payload?.time })])
  }
  if (action?.name === 'book_slot') {
    const { serviceId, date, value: time } = action.payload || {}
    return reply([
      textBlock(`Bạn chọn ${time} ngày ${String(date).split('-').reverse().join('/')}. Bấm để chọn bé và xác nhận nhé.`),
      { type: 'link', label: 'Tiếp tục đặt lịch', to: `/dat-lich?${new URLSearchParams({ serviceId, date, time })}` },
    ])
  }
  if (action?.name === 'cancel_appointment') {
    return reply([textBlock('Đã hủy yêu cầu đặt lịch. Bạn có thể đặt lại bất cứ lúc nào.')])
  }

  const userId = getSession()?.userId
  const pets = userId ? db.pets.filter((p) => p.ownerId === userId) : []
  let result
  if (['care_pet', 'care_food'].includes(action?.name)) {
    const pet = pets.find((p) => p.id === action.payload?.value)
    if (!pet) return reply([textBlock('Mình không tìm thấy hồ sơ của bé này. Bạn thử lại nhé.')])
    result = planAction(action.name, pet)
  } else if (action?.name === 'check_date') {
    result = planDate(action.payload)
  } else if (!message) {
    return reply([textBlock('Bạn muốn hỏi về chăm sóc thú cưng, dịch vụ hay đặt lịch ạ?')])
  } else {
    result = plan({ message, pets, context: payload.context })
  }
  if (result.intent === 'booking') return handleBooking(sessionId)
  return reply(await composeReply(result, shopData(userId), message), result.context)
}
