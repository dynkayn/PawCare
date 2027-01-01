import { Service } from '../models/Service.js'
import { Product } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { News } from '../models/News.js'
import { Pet } from '../models/Pet.js'
import { plan, planAction, planDate, rankByWords } from '../chat/careBrain.js'
import { composeReply } from '../chat/careReply.js'
import { askAi } from './aiChat.service.js'
import { env } from '../config/env.js'
import { idOf } from '../utils/ids.js'
import { ApiError } from '../utils/ApiError.js'
import { getSettings } from './settings.service.js'
import { getAvailability, getAvailabilityDays, createAppointment, listMyAppointments, priceForWeight } from './appointment.service.js'
import { listMyOrders } from './order.service.js'
import { toLocal, fromLocal } from '../utils/datetime.js'

// So ngay hien de khach chon khi dat lich qua chat
const CHAT_BOOKING_DAYS = 7
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

const textBlock = (text) => ({ type: 'text', text })
const linkBlock = (label, to) => ({ type: 'link', label, to })

// Khoi chip bam duoc. Khi bam, client gui action { name: action, payload: { ...payload, value } }
function optionsBlock({ label, action, payload = {}, items }) {
  return { type: 'slots', label, action, payload, items }
}

function tierLabel(tier) {
  if (tier.maxKg == null) return `Từ ${tier.minKg} kg`
  if (tier.minKg === tier.maxKg) return `${tier.minKg} kg`
  return `${tier.minKg} - ${tier.maxKg} kg`
}

function serviceBlock(service) {
  return {
    type: 'service',
    serviceType: service.type,
    id: idOf(service),
    name: service.name,
    duration: service.duration,
    description: service.description,
    image: service.image,
    priceTiers: (service.priceTiers || []).map((t) => ({
      minKg: t.minKg,
      maxKg: t.maxKg ?? null,
      price: t.price,
      label: tierLabel(t),
    })),
    action: { name: 'book_service', payload: { serviceId: idOf(service) } },
  }
}

function productBlock(product) {
  return {
    id: idOf(product),
    name: product.name,
    slug: product.slug,
    price: product.salePrice != null ? product.salePrice : product.price,
    image: product.images?.[0]?.url || '',
  }
}

// 'YYYY-MM-DD' -> 'T2 16/12'
function dateLabel(dateKey, index) {
  if (index === 0) return 'Hôm nay'
  if (index === 1) return 'Ngày mai'
  const [y, m, d] = dateKey.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
  return `${weekday} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`
}

function displayDate(dateKey) {
  const [y, m, d] = String(dateKey).split('-')
  return `${d}/${m}/${y}`
}

function upcomingDays() {
  return Array.from({ length: CHAT_BOOKING_DAYS }, (_, i) => {
    const value = toLocal(new Date(Date.now() + i * 86400000)).dateKey
    return { value, label: dateLabel(value, i) }
  })
}

const reply = (sessionId, blocks) => ({ sessionId, blocks })

// ---------------------------------------------------------------------------
// Luong dat lich qua chat: dich vu -> thu cung -> ngay -> gio -> xac nhan -> tao lich that.
// Trang thai di kem trong payload cua tung action nen server khong can luu phien.
// ---------------------------------------------------------------------------

function loginRequired(sessionId) {
  return reply(sessionId, [
    textBlock('Bạn cần đăng nhập để đặt lịch qua chat. Sau khi đăng nhập, hãy nhắn "Đặt lịch" lần nữa nhé.'),
    linkBlock('Đăng nhập', '/dang-nhap'),
  ])
}

async function askService(sessionId) {
  const services = await Service.find({ isActive: true }).sort({ type: 1, name: 1 })
  return reply(sessionId, [
    textBlock('Mình giúp bạn đặt lịch nhé! Bạn muốn dùng dịch vụ nào?'),
    optionsBlock({
      label: 'Chọn dịch vụ:',
      action: 'select_service',
      items: services.map((s) => ({ value: idOf(s), label: s.name, disabled: false })),
    }),
  ])
}

// `chosen` = { date, time } khi khach da bam san mot gio trong
async function askPet(sessionId, user, serviceId, chosen = {}) {
  const service = await Service.findOne({ _id: serviceId, isActive: true })
  if (!service) return askService(sessionId)
  const pets = await Pet.find({ ownerId: String(user._id) }).sort({ name: 1 })
  if (pets.length === 0) {
    return reply(sessionId, [
      textBlock('Bạn chưa có hồ sơ thú cưng nào. Hãy thêm bé trước rồi quay lại đặt lịch nhé.'),
      linkBlock('Thêm thú cưng', '/tai-khoan/thu-cung'),
    ])
  }
  if (chosen.time && pets.length === 1) {
    return askConfirm(sessionId, user, { serviceId, petId: idOf(pets[0]), date: chosen.date, value: chosen.time })
  }
  return reply(sessionId, [
    textBlock(`Dịch vụ: ${service.name}. Lịch hẹn này dành cho bé nào?`),
    optionsBlock({
      label: 'Chọn thú cưng:',
      action: 'select_pet',
      payload: { serviceId, ...chosen },
      items: pets.map((p) => ({ value: idOf(p), label: `${p.name} (${p.weight} kg)`, disabled: false })),
    }),
  ])
}

async function askDate(sessionId, { serviceId, petId }, intro = 'Bạn muốn đặt vào ngày nào?') {
  const full = new Set((await getAvailabilityDays({ serviceId })).filter((d) => d.status === 'full').map((d) => d.date))
  return reply(sessionId, [
    textBlock(intro),
    optionsBlock({
      label: 'Chọn ngày:',
      action: 'select_date',
      payload: { serviceId, petId },
      items: upcomingDays().map((d) => ({ ...d, disabled: full.has(d.value) })),
    }),
  ])
}

async function askSlot(sessionId, { serviceId, petId, date }) {
  const slots = await getAvailability({ date, serviceId })
  if (!slots.some((s) => s.available)) {
    return askDate(
      sessionId,
      { serviceId, petId },
      `Ngày ${displayDate(date)} đã hết khung giờ trống. Bạn chọn ngày khác nhé:`
    )
  }
  return reply(sessionId, [
    textBlock(`Các khung giờ ngày ${displayDate(date)}:`),
    optionsBlock({
      label: 'Chọn khung giờ còn trống:',
      action: 'select_slot',
      payload: { serviceId, petId, date },
      items: slots.map((s) => ({ value: s.time, label: s.time, disabled: !s.available })),
    }),
  ])
}

// Lay dich vu + thu cung (cua dung khach) de dung cho buoc xac nhan
async function loadBooking(user, { serviceId, petId }) {
  const [service, pet] = await Promise.all([
    Service.findOne({ _id: serviceId, isActive: true }),
    Pet.findOne({ _id: petId, ownerId: String(user._id) }),
  ])
  return { service, pet }
}

async function askConfirm(sessionId, user, { serviceId, petId, date, value: time }) {
  const { service, pet } = await loadBooking(user, { serviceId, petId })
  if (!service || !pet) return askService(sessionId)
  const price = priceForWeight(service, pet.weight).price || 0
  return reply(sessionId, [
    textBlock('Bạn kiểm tra lại thông tin rồi bấm Xác nhận nhé.'),
    {
      type: 'confirm',
      title: 'Xác nhận lịch hẹn',
      summary: {
        serviceId,
        petId,
        date,
        time,
        dateLabel: displayDate(date),
        serviceName: service.name,
        petName: pet.name,
        price,
      },
      actions: [
        { name: 'confirm_appointment', label: 'Xác nhận' },
        { name: 'cancel_appointment', label: 'Hủy' },
      ],
    },
  ])
}

async function confirmBooking(sessionId, user, { serviceId, petId, date, time }) {
  if (!serviceId || !petId || !date || !time) {
    return reply(sessionId, [
      textBlock('Thông tin đặt lịch chưa đầy đủ, mình bắt đầu lại nhé.'),
      ...(await askService(sessionId)).blocks,
    ])
  }
  try {
    const appointment = await createAppointment(String(user._id), {
      serviceId,
      petId,
      startTime: fromLocal(date, time).toISOString(),
      note: 'Đặt qua chatbot',
    })
    const { service, pet } = await loadBooking(user, { serviceId, petId })
    return reply(sessionId, [
      {
        type: 'appointment',
        title: 'Đặt lịch thành công',
        details: {
          id: appointment.id,
          date: displayDate(date),
          time,
          serviceName: service?.name || '',
          petName: pet?.name || '',
          price: appointment.totalPrice,
        },
      },
      textBlock('PawCare sẽ xác nhận lịch sớm và gửi email cho bạn. Hẹn gặp bé nhé!'),
    ])
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    // Loi nghiep vu (het cho, trung lich...): bao ro ly do va cho chon lai ngay
    return askDate(sessionId, { serviceId, petId }, `Chưa đặt được lịch: ${error.message}. Bạn chọn lại ngày nhé:`)
  }
}

async function handleBookingAction(sessionId, user, action) {
  const p = action.payload || {}
  if (!user && action.name === 'book_slot') {
    const query = new URLSearchParams({ serviceId: p.serviceId, date: p.date, time: p.value })
    return reply(sessionId, [
      textBlock(`Bạn chọn ${p.value} ngày ${displayDate(p.date)}. Đăng nhập để hoàn tất, mình giữ sẵn dịch vụ và giờ bạn vừa chọn.`),
      linkBlock('Tiếp tục đặt lịch', `/dat-lich?${query}`),
    ])
  }
  if (!user) return loginRequired(sessionId)

  switch (action.name) {
    case 'book_service':
    case 'select_service':
      return askPet(sessionId, user, p.serviceId || p.value)
    case 'book_slot':
      return askPet(sessionId, user, p.serviceId, { date: p.date, time: p.value })
    case 'select_pet':
      if (p.date && p.time) return askConfirm(sessionId, user, { serviceId: p.serviceId, petId: p.value, date: p.date, value: p.time })
      return askDate(sessionId, { serviceId: p.serviceId, petId: p.value })
    case 'select_date':
      return askSlot(sessionId, { serviceId: p.serviceId, petId: p.petId, date: p.value })
    case 'select_slot':
      return askConfirm(sessionId, user, p)
    case 'confirm_appointment':
      return confirmBooking(sessionId, user, p)
    default:
      return null
  }
}

const BOOKING_ACTIONS = [
  'book_service',
  'select_service',
  'select_pet',
  'select_date',
  'select_slot',
  'confirm_appointment',
  'book_slot',
]

// Cac ham lay du lieu cho phan soan cau tra loi (src/chat/careReply.js)
function shopData(user) {
  const userId = user ? String(user._id) : ''
  const article = (n) => ({ id: idOf(n), title: n.title, image: n.image })
  return {
    loggedIn: Boolean(user),
    settings: getSettings,
    async services(type) {
      const match = { isActive: true, ...(type ? { type } : {}) }
      return (await Service.find(match).sort({ name: 1 })).map(serviceBlock)
    },
    async products({ category, species, message, limit }) {
      const match = { isActive: true, stock: { $gt: 0 } }
      if (species) match.petType = species
      if (category) {
        const found = await Category.findOne({ name: new RegExp(category, 'i') })
        if (found) match.categoryId = idOf(found)
      }
      const all = await Product.find(match).sort({ isFeatured: -1, _id: 1 })
      // San pham co ten / thuong hieu trung voi cau hoi len truoc
      const ranked = rankByWords(message, all, (p) => `${p.name} ${p.brand}`)
      return [...new Set([...ranked, ...all])].slice(0, limit).map(productBlock)
    },
    async articles(ids) {
      const found = await News.find({ _id: { $in: ids } }).select('-content')
      return ids.map((id) => found.find((n) => idOf(n) === id)).filter(Boolean).map(article)
    },
    async allArticles() {
      return (await News.find().select('title image').sort({ publishedAt: -1 })).map(article)
    },
    async promotions() {
      const found = await News.find({ type: 'promotion' }).select('title image').sort({ publishedAt: -1 }).limit(3)
      return found.map(article)
    },
    openDays: (serviceId) => getAvailabilityDays({ serviceId }),
    slots: (serviceId, date) => getAvailability({ serviceId, date }),
    orders: async () => (await listMyOrders(userId, { pageSize: 3 })).items,
    async appointments() {
      const { items } = await listMyAppointments(userId, { pageSize: 100 })
      return items
        .filter((a) => ['pending', 'confirmed'].includes(a.status) && new Date(a.startTime) > new Date())
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
    },
  }
}

async function myPets(user) {
  if (!user) return []
  const pets = await Pet.find({ ownerId: String(user._id) }).sort({ name: 1 })
  return pets.map((p) => ({
    id: idOf(p),
    name: p.name,
    species: p.species,
    breed: p.breed,
    birthDate: p.birthDate,
    weight: p.weight,
  }))
}

const PET_ACTIONS = ['care_pet', 'care_food']

// The xac nhan cho lich do AI soan; tra ve null neu gio khong con trong hoac thong tin sai
async function draftBooking(sessionId, user, { serviceId, petId, date, time }) {
  const slots = await getAvailability({ serviceId, date })
  if (!slots.some((s) => s.time === time && s.available)) return null
  const { blocks } = await askConfirm(sessionId, user, { serviceId, petId, date, value: time })
  return blocks.find((b) => b.type === 'confirm') || null
}

// Cau go tay duoc chuyen cho AI. Tinh huong khan cap va lenh "dat lich" ngan van theo luat cho nhanh va chac.
function useAi(message, result) {
  if (!env.ai.apiKey) return false
  if (result.context?.kind === 'emergency') return false
  return !(result.intent === 'booking' && message.split(/\s+/).length <= 3)
}

export async function sendMessage(payload = {}, user = null) {
  const message = String(payload.message || '').trim()
  const action = payload.action
  const sessionId = payload.sessionId || `sess-${Date.now()}`

  if (action?.name === 'cancel_appointment') {
    return reply(sessionId, [textBlock('Đã hủy yêu cầu đặt lịch. Bạn có thể đặt lại bất cứ lúc nào.')])
  }

  if (action && BOOKING_ACTIONS.includes(action.name)) {
    return handleBookingAction(sessionId, user, action)
  }

  const pets = await myPets(user)
  let result
  if (action && PET_ACTIONS.includes(action.name)) {
    const pet = pets.find((p) => p.id === action.payload?.value)
    if (!pet) return reply(sessionId, [textBlock('Mình không tìm thấy hồ sơ của bé này. Bạn thử lại nhé.')])
    result = planAction(action.name, pet)
  } else if (action?.name === 'check_date') {
    result = planDate(action.payload)
  } else if (!message) {
    return reply(sessionId, [textBlock('Bạn muốn hỏi về chăm sóc thú cưng, dịch vụ hay đặt lịch ạ?')])
  } else {
    result = plan({ message, pets, context: payload.context })
    if (useAi(message, result)) {
      try {
        const blocks = await askAi({
          message,
          history: payload.history,
          pets,
          data: shopData(user),
          draft: (args) => draftBooking(sessionId, user, args),
        })
        return { ...reply(sessionId, blocks), context: result.context || null }
      } catch (error) {
        // AI loi hoac het luot: tra loi theo luat nhu binh thuong
        console.error(`[chat] Không dùng được AI: ${error.message}`)
      }
    }
  }

  if (result.intent === 'booking') {
    return user ? askService(sessionId) : loginRequired(sessionId)
  }
  // context: client gui lai o tin sau de bot hieu cau hoi noi tiep ("con meo thi sao?")
  return {
    ...reply(sessionId, await composeReply(result, shopData(user), message)),
    context: result.context || null,
  }
}
