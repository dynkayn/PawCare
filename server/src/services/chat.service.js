import { Service } from '../models/Service.js'
import { Product } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { Pet } from '../models/Pet.js'
import { idOf } from '../utils/ids.js'
import { ApiError } from '../utils/ApiError.js'
import { getSettings } from './settings.service.js'
import { getAvailability, createAppointment, priceForWeight } from './appointment.service.js'
import { toLocal, fromLocal } from '../utils/datetime.js'

const SUGGESTIONS = ['Bảng giá dịch vụ', 'Giờ mở cửa', 'Đặt lịch', 'Gợi ý sản phẩm']
// So ngay hien de khach chon khi dat lich qua chat
const CHAT_BOOKING_DAYS = 7
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export function getSuggestions() {
  return SUGGESTIONS
}

const textBlock = (text) => ({ type: 'text', text })
const linkBlock = (label, to) => ({ type: 'link', label, to })

// Khoi chip bam duoc. Khi bam, client gui action { name: action, payload: { ...payload, value } }
function optionsBlock({ label, action, payload = {}, items }) {
  return { type: 'slots', label, action, payload, items }
}

const has = (text, words) => words.some((w) => text.includes(w))

function tierLabel(tier) {
  if (tier.maxKg == null) return `Từ ${tier.minKg} kg`
  if (tier.minKg === tier.maxKg) return `${tier.minKg} kg`
  return `${tier.minKg} - ${tier.maxKg} kg`
}

function serviceBlock(service) {
  return {
    type: 'service',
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

async function askPet(sessionId, user, serviceId) {
  const service = await Service.findOne({ _id: serviceId, isActive: true })
  if (!service) return askService(sessionId)
  const pets = await Pet.find({ ownerId: String(user._id) }).sort({ name: 1 })
  if (pets.length === 0) {
    return reply(sessionId, [
      textBlock('Bạn chưa có hồ sơ thú cưng nào. Hãy thêm bé trước rồi quay lại đặt lịch nhé.'),
      linkBlock('Thêm thú cưng', '/tai-khoan/thu-cung'),
    ])
  }
  return reply(sessionId, [
    textBlock(`Dịch vụ: ${service.name}. Lịch hẹn này dành cho bé nào?`),
    optionsBlock({
      label: 'Chọn thú cưng:',
      action: 'select_pet',
      payload: { serviceId },
      items: pets.map((p) => ({ value: idOf(p), label: `${p.name} (${p.weight} kg)`, disabled: false })),
    }),
  ])
}

function askDate(sessionId, { serviceId, petId }, intro = 'Bạn muốn đặt vào ngày nào?') {
  return reply(sessionId, [
    textBlock(intro),
    optionsBlock({
      label: 'Chọn ngày:',
      action: 'select_date',
      payload: { serviceId, petId },
      items: upcomingDays().map((d) => ({ ...d, disabled: false })),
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
  if (!user) return loginRequired(sessionId)

  switch (action.name) {
    case 'book_service':
    case 'select_service':
      return askPet(sessionId, user, p.serviceId || p.value)
    case 'select_pet':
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
]

export async function sendMessage(payload = {}, user = null) {
  const message = String(payload.message || '').trim()
  const action = payload.action
  const sessionId = payload.sessionId || `sess-${Date.now()}`
  const text = message.toLowerCase()

  if (action?.name === 'cancel_appointment') {
    return reply(sessionId, [textBlock('Đã hủy yêu cầu đặt lịch. Bạn có thể đặt lại bất cứ lúc nào.')])
  }

  if (action && BOOKING_ACTIONS.includes(action.name)) {
    return handleBookingAction(sessionId, user, action)
  }

  if (!message) {
    return reply(sessionId, [textBlock('Bạn muốn hỏi về dịch vụ, giá cả hay đặt lịch PawCare ạ?')])
  }

  if (has(text, ['bệnh', 'ốm', 'sốt', 'tiêu chảy', 'không ăn', 'thú y', 'bác sĩ'])) {
    return reply(sessionId, [
      textBlock(
        'Nếu thú cưng đang có triệu chứng bệnh, bạn nên đưa bé đến bác sĩ thú y để được thăm khám và chẩn đoán chính xác nhất. PawCare không thay thế việc chẩn đoán y tế.'
      ),
      textBlock('Bạn vẫn có thể đặt lịch dịch vụ khám sức khỏe tổng quát tại PawCare nhé.'),
    ])
  }

  if (has(text, ['giờ mở cửa', 'mở cửa', 'giờ làm việc', 'mấy giờ'])) {
    const s = await getSettings()
    return reply(sessionId, [
      textBlock(
        `Giờ mở cửa của PawCare: ${s.openTime} - ${s.closeTime} tất cả các ngày trong tuần. Địa chỉ: ${s.address}.`
      ),
    ])
  }

  if (has(text, ['đặt lịch', 'dat lich', 'hẹn', 'hen'])) {
    if (!user) return loginRequired(sessionId)
    return askService(sessionId)
  }

  if (has(text, ['thức ăn', 'hạt', 'cát', 'pate', 'đồ chơi', 'phụ kiện', 'sản phẩm', 'mua'])) {
    const words = ['thức ăn', 'hạt', 'cát', 'pate', 'đồ chơi', 'phụ kiện', 'sản phẩm']
    const keyword = words.find((w) => text.includes(w))
    const filter = { isActive: true, stock: { $gt: 0 } }
    if (keyword) {
      const category = await Category.findOne({ name: new RegExp(keyword, 'i') })
      if (category) filter.categoryId = idOf(category)
    }
    const products = await Product.find(filter).sort({ isFeatured: -1 }).limit(3)
    return reply(sessionId, [
      textBlock('Mình gợi ý cho bạn một vài sản phẩm bán chạy tại PawCare:'),
      { type: 'products', items: products.map(productBlock) },
    ])
  }

  if (has(text, ['giá', 'bảng giá', 'bao nhiêu', 'chi phí', 'phí'])) {
    const service = await Service.findOne({ type: 'grooming', isActive: true }).sort({ name: 1 })
    return reply(sessionId, [
      textBlock('Đây là bảng giá dịch vụ Spa & Grooming cơ bản của PawCare:'),
      serviceBlock(service),
      textBlock('Giá sẽ thay đổi theo giống và cân nặng thú cưng của bạn nhé.'),
    ])
  }

  return reply(sessionId, [
    textBlock(
      'Xin chào! Mình là trợ lý ảo của PawCare. Mình có thể hỗ trợ về bảng giá dịch vụ, giờ mở cửa, đặt lịch và gợi ý sản phẩm cho thú cưng của bạn.'
    ),
  ])
}
