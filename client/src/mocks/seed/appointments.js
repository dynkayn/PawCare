// Sinh 60 lich hen mau, tu 75 ngay truoc den khoang 2 tuan toi.
// Moi lich khop voi du lieu that: thu cung thuoc dung khach, gia theo bac can nang,
// thoi luong theo dich vu. Giong het server/src/seed/data.js.
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { SEED_PETS } from './pets'
import { SEED_SERVICES } from './services'

dayjs.extend(utc)
dayjs.extend(timezone)

const TZ = 'Asia/Ho_Chi_Minh'

const SERVICES = ['srv-1', 'srv-2', 'srv-3', 'srv-4', 'srv-5', 'srv-6', 'srv-7', 'srv-8', 'srv-9']
const COUNT = 60
const PAST_DAYS = 75

function tierPrice(service, weight) {
  const tiers = service.priceTiers || []
  const found = tiers.find((t) => weight >= t.minKg && (t.maxKg == null || weight <= t.maxKg))
  return (found || tiers[tiers.length - 1] || { price: 0 }).price
}

// Lich da qua: phan lon hoan thanh, mot phan bi huy.
// Lich sap toi: cho xac nhan / da xac nhan, thinh thoang bi huy.
function seedStatus(i, isPast) {
  if (i % 4 === 3) return 'cancelled'
  if (isPast) return 'completed'
  return i % 2 === 0 ? 'pending' : 'confirmed'
}

export function buildAppointments() {
  const now = dayjs().tz(TZ)
  const items = []
  for (let i = 0; i < COUNT; i += 1) {
    const dayOffset = Math.floor((i * 90) / COUNT) - PAST_DAYS
    const slot = 9 + ((i * 3) % 9)
    const start = now
      .add(dayOffset, 'day')
      .hour(slot)
      .minute(i % 2 === 0 ? 0 : 30)
      .second(0)
      .millisecond(0)
    const pet = SEED_PETS[i % SEED_PETS.length]
    const service = SEED_SERVICES.find((s) => s.id === SERVICES[i % SERVICES.length])
    const end = start.add(service.duration, 'minute')
    const status = seedStatus(i, end.valueOf() < Date.now())
    items.push({
      id: `apt-${i + 1}`,
      userId: pet.ownerId,
      petId: pet.id,
      serviceId: service.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      status,
      note: i % 5 === 0 ? 'Vui lòng gọi trước khi đến.' : '',
      totalPrice: tierPrice(service, pet.weight),
      paymentStatus: status === 'completed' ? 'paid' : 'unpaid',
      paidAt: status === 'completed' ? end.toISOString() : null,
    })
  }
  return items
}
