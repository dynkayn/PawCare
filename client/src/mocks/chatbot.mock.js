import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { getDb } from './db'
import { delay } from './helpers'
import { has, textBlock } from './chatbot.helpers'
import { serviceBlock, confirmBlock, appointmentBlock } from './chatbot.blocks'
import { handleBooking, handleProducts } from './chatbot.handlers'

dayjs.extend(utc)
dayjs.extend(timezone)

const SUGGESTIONS = ['Bảng giá dịch vụ', 'Giờ mở cửa', 'Đặt lịch', 'Gợi ý sản phẩm']

export function getSuggestions() {
  return SUGGESTIONS
}

export async function mockSendMessage(payload) {
  await delay(400, 800)
  const db = getDb()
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
    const s = db.settings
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
    return handleBooking(text, sessionId)
  }

  if (
    has(text, [
      'thức ăn',
      'hạt',
      'cát',
      'pate',
      'đồ chơi',
      'phụ kiện',
      'sản phẩm',
      'mua',
    ])
  ) {
    return handleProducts(text, sessionId)
  }

  if (has(text, ['giá', 'bảng giá', 'bao nhiêu', 'chi phí', 'phí'])) {
    const service = db.services.find((s) => s.type === 'grooming')
    return {
      sessionId,
      blocks: [
        textBlock('Đây là bảng giá dịch vụ Spa & Grooming cơ bản của PawCare:'),
        serviceBlock(service),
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