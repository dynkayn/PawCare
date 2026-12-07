// Sinh 60 lich hen mau trong 90 ngay
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

const TZ = 'Asia/Ho_Chi_Minh'

const USERS = ['usr-cus-1', 'usr-cus-2', 'usr-cus-3']
const PETS = ['pet-1', 'pet-2', 'pet-3', 'pet-4', 'pet-5', 'pet-6', 'pet-7']
const SERVICES = ['srv-1', 'srv-2', 'srv-3', 'srv-4', 'srv-5', 'srv-6', 'srv-7', 'srv-8', 'srv-9']
const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']
const PRICES = [180000, 250000, 320000, 420000, 250000, 350000, 280000, 420000, 300000]

export function buildAppointments() {
  const now = dayjs().tz(TZ)
  const items = []
  for (let i = 0; i < 60; i += 1) {
    const daysAgo = Math.floor((i * 90) / 60)
    const slot = 9 + ((i * 3) % 9)
    const start = now
      .subtract(daysAgo, 'day')
      .hour(slot)
      .minute(i % 2 === 0 ? 0 : 30)
      .second(0)
      .millisecond(0)
    const serviceIndex = i % SERVICES.length
    const status = STATUSES[i % STATUSES.length]
    const duration = [90, 120, 120, 150, 45, 60, 30, 30, 1440][serviceIndex]
    items.push({
      id: `apt-${i + 1}`,
      userId: USERS[i % USERS.length],
      petId: PETS[i % PETS.length],
      serviceId: SERVICES[serviceIndex],
      startTime: start.toISOString(),
      endTime: start.add(duration, 'minute').toISOString(),
      status,
      note: i % 5 === 0 ? 'Vui lòng gọi trước khi đến.' : '',
      totalPrice: PRICES[serviceIndex],
      paymentStatus: status === 'completed' ? 'paid' : 'unpaid',
      paidAt: status === 'completed' ? start.add(duration, 'minute').toISOString() : null,
    })
  }
  return items
}