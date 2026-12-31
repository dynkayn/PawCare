import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

const TZ = 'Asia/Ho_Chi_Minh'
const MINUTE = 60000

function minutesOf(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number)
  return h * 60 + (m || 0)
}

function formatMinutes(total) {
  const h = String(Math.floor(total / 60)).padStart(2, '0')
  const m = String(total % 60).padStart(2, '0')
  return `${h}:${m}`
}

function toMs(date, time) {
  return dayjs.tz(`${date} ${time}`, TZ).valueOf()
}

export function isBoardingService(service) {
  return service?.type === 'boarding'
}

// So lich dong thoi lon nhat trong [start, end), xet tung buoc `step` phut.
// Mot lich chiem cho suot thoi luong dich vu, khong chi o khung bat dau.
export function peakConcurrency(appointments, startMs, endMs, step) {
  let peak = 0
  for (let t = startMs; t < endMs; t += step * MINUTE) {
    const subEnd = t + step * MINUTE
    const count = appointments.filter(
      (a) => new Date(a.startTime).getTime() < subEnd && new Date(a.endTime).getTime() > t
    ).length
    peak = Math.max(peak, count)
  }
  return peak
}

// Lich (chua huy, khong phai luu tru) co the tranh cho voi dich vu thuong
function blockingAppointments(appointments, services) {
  const boardingIds = new Set(services.filter(isBoardingService).map((s) => s.id))
  return appointments.filter((a) => a.status !== 'cancelled' && !boardingIds.has(a.serviceId))
}

// Thuat toan gio trong (giong server/src/services/appointment.service.js):
// - khung chay tu openTime theo slotStep, dich vu phai ket thuc truoc hoac dung closeTime
// - khung da qua hoac da du `capacity` lich dong thoi thi available = false
// - luu tru: moi khung trong gio mo cua deu nhan, khong tinh capacity
export function computeAvailability({ date, settings, appointments = [], services = [], serviceId, now = Date.now() }) {
  const step = Number(settings.slotStep) || 30
  const capacity = Number(settings.capacity) || 1
  const openMin = minutesOf(settings.openTime)
  const closeMin = minutesOf(settings.closeTime)
  const service = services.find((s) => s.id === serviceId)
  const duration = Number(service?.duration) || step
  const slots = []

  if (isBoardingService(service)) {
    for (let m = openMin; m < closeMin; m += step) {
      const time = formatMinutes(m)
      slots.push({ time, available: toMs(date, time) > now })
    }
    return slots
  }

  const others = blockingAppointments(appointments, services)
  for (let m = openMin; m + duration <= closeMin; m += step) {
    const time = formatMinutes(m)
    const start = toMs(date, time)
    const full = peakConcurrency(others, start, start + duration * MINUTE, step) >= capacity
    slots.push({ time, available: start > now && !full })
  }
  return slots
}

// Tong quan 30 ngay toi (giong getAvailabilityDays o server)
export function computeAvailabilityDays({ now = Date.now(), days = 30, ...rest }) {
  const first = dayjs(now).tz(TZ).startOf('day')
  return Array.from({ length: days }, (_, i) => {
    const date = first.add(i, 'day').format('YYYY-MM-DD')
    const slots = computeAvailability({ ...rest, date, now })
    const open = slots.filter((s) => s.available).length
    const status = open === 0 ? 'full' : open <= Math.ceil(slots.length / 4) ? 'few' : 'open'
    return { date, open, total: slots.length, status }
  })
}

// Khung bat dau `startIso` voi dich vu `service` da kin cho chua
export function isSlotFull({ startIso, service, settings, appointments = [], services = [], excludeId }) {
  if (isBoardingService(service)) return false
  const step = Number(settings.slotStep) || 30
  const capacity = Number(settings.capacity) || 1
  const start = new Date(startIso).getTime()
  const end = start + (Number(service?.duration) || step) * MINUTE
  const others = blockingAppointments(appointments, services).filter((a) => a.id !== excludeId)
  return peakConcurrency(others, start, end, step) >= capacity
}
