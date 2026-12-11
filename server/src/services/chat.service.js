import { Service } from '../models/Service.js'
import { Product } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { idOf } from '../utils/ids.js'
import { getSettings } from './settings.service.js'
import { getAvailability } from './appointment.service.js'
import { toLocal } from '../utils/datetime.js'

const SUGGESTIONS = ['Bảng giá dịch vụ', 'Giờ mở cửa', 'Đặt lịch', 'Gợi ý sản phẩm']

export function getSuggestions() {
  return SUGGESTIONS
}

const textBlock = (text) => ({ type: 'text', text })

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

function slotsBlock(slots) {
  return {
    type: 'slots',
    label: 'Chọn khung giờ còn trống:',
    items: slots.map((s) => ({ value: s.time, label: s.time, disabled: !s.available })),
  }
}

function confirmBlock(summary) {
  return {
    type: 'confirm',
    title: 'Xác nhận lịch hẹn',
    summary,
    actions: [
      { name: 'confirm_appointment', label: 'Xác nhận' },
      { name: 'cancel_appointment', label: 'Hủy' },
    ],
  }
}

function appointmentBlock(details) {
  return { type: 'appointment', title: 'Đặt lịch thành công', details }
}

// Ngay mai theo gio VN
function tomorrowKey() {
  return toLocal(new Date(Date.now() + 86400000)).dateKey
}

export async function sendMessage(payload = {}) {
  const message = String(payload.message || '').trim()
  const action = payload.action
  const sessionId = payload.sessionId || `sess-${Date.now()}`
  const text = message.toLowerCase()

  if (action?.name === 'select_slot') {
    const date = action.payload?.date
    const time = action.payload?.value
    return {
      sessionId,
      blocks: [
        textBlock(`Bạn đã chọn khung giờ ${time} ngày ${date}. Vui lòng xác nhận thông tin.`),
        confirmBlock({ date, time }),
      ],
    }
  }

  if (action?.name === 'confirm_appointment') {
    return {
      sessionId,
      blocks: [appointmentBlock({ date: action.payload?.date, time: action.payload?.time })],
    }
  }

  if (action?.name === 'cancel_appointment') {
    return {
      sessionId,
      blocks: [textBlock('Đã hủy yêu cầu đặt lịch. Bạn có thể đặt lại bất cứ lúc nào.')],
    }
  }

  if (!message) {
    return {
      sessionId,
      blocks: [textBlock('Bạn muốn hỏi về dịch vụ, giá cả hay đặt lịch PawCare ạ?')],
    }
  }

  if (has(text, ['bệnh', 'ốm', 'sốt', 'tiêu chảy', 'không ăn', 'thú y', 'bác sĩ'])) {
    return {
      sessionId,
      blocks: [
        textBlock(
          'Nếu thú cưng đang có triệu chứng bệnh, bạn nên đưa bé đến bác sĩ thú y để được thăm khám và chẩn đoán chính xác nhất. PawCare không thay thế việc chẩn đoán y tế.'
        ),
        textBlock('Bạn vẫn có thể đặt lịch dịch vụ khám sức khỏe tổng quát tại PawCare nhé.'),
      ],
    }
  }

  if (has(text, ['giờ mở cửa', 'mở cửa', 'giờ làm việc', 'mấy giờ'])) {
    const s = await getSettings()
    return {
      sessionId,
      blocks: [
        textBlock(
          `Giờ mở cửa của PawCare: ${s.openTime} - ${s.closeTime} tất cả các ngày trong tuần. Địa chỉ: ${s.address}.`
        ),
      ],
    }
  }

  if (has(text, ['đặt lịch', 'dat lich', 'hẹn', 'hen'])) {
    const service = await Service.findOne({ type: 'grooming', isActive: true }).sort({ name: 1 })
    const date = tomorrowKey()
    const slots = await getAvailability({ date })
    return {
      sessionId,
      blocks: [
        textBlock('Mình giúp bạn đặt lịch nhé! Trước tiên là dịch vụ bạn muốn sử dụng:'),
        serviceBlock(service),
        textBlock(`Các khung giờ còn trống ngày ${date}:`),
        slotsBlock(slots),
      ],
    }
  }

  if (
    has(text, ['thức ăn', 'hạt', 'cát', 'pate', 'đồ chơi', 'phụ kiện', 'sản phẩm', 'mua'])
  ) {
    const words = ['thức ăn', 'hạt', 'cát', 'pate', 'đồ chơi', 'phụ kiện', 'sản phẩm']
    const keyword = words.find((w) => text.includes(w))
    const filter = { isActive: true, stock: { $gt: 0 } }
    if (keyword) {
      const category = await Category.findOne({
        name: new RegExp(keyword, 'i'),
      })
      if (category) filter.categoryId = idOf(category)
    }
    const products = await Product.find(filter).sort({ isFeatured: -1 }).limit(3)
    return {
      sessionId,
      blocks: [
        textBlock('Mình gợi ý cho bạn một vài sản phẩm bán chạy tại PawCare:'),
        { type: 'products', items: products.map(productBlock) },
      ],
    }
  }

  if (has(text, ['giá', 'bảng giá', 'bao nhiêu', 'chi phí', 'phí'])) {
    const service = await Service.findOne({ type: 'grooming', isActive: true }).sort({ name: 1 })
    return {
      sessionId,
      blocks: [
        textBlock('Đây là bảng giá dịch vụ Spa & Grooming cơ bản của PawCare:'),        serviceBlock(service),
        textBlock('Giá sẽ thay đổi theo giống và cân nặng thú cưng của bạn nhé.'),
      ],
    }
  }

  return {
    sessionId,
    blocks: [
      textBlock(
        'Xin chào! Mình là trợ lý ảo của PawCare. Mình có thể hỗ trợ về bảng giá dịch vụ, giờ mở cửa, đặt lịch và gợi ý sản phẩm cho thú cưng của bạn.'
      ),
    ],
  }
}
