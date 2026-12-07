import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { getDb, saveDb } from './db'
import { delay, fail, paginate, uid } from './helpers'

dayjs.extend(utc)
dayjs.extend(timezone)

const TZ = 'Asia/Ho_Chi_Minh'

function sessionUserId() {
  try {
    const raw = window.localStorage.getItem('pawcare.session.v1')
    return raw ? JSON.parse(raw).userId : null
  } catch {
    return null
  }
}

// Khung gio trong: lay openTime -> closeTime theo slotStep, dem lich trung gio chua huy
export async function mockGetAvailability(date, _serviceId) {
  await delay()
  const db = getDb()
  const settings = db.settings
  const step = Number(settings.slotStep) || 30
  const capacity = Number(settings.capacity) || 1
  const start = dayjs.tz(`${date} ${settings.openTime}`, TZ)
  const end = dayjs.tz(`${date} ${settings.closeTime}`, TZ)
  const slots = []
  let cursor = start
  while (cursor.isBefore(end) || cursor.isSame(end, 'minute')) {
    const time = cursor.format('HH:mm')
    const count = db.appointments.filter((a) => {
      if (a.status === 'cancelled') return false
      if (a.startTime.slice(0, 10) !== date) return false
      return dayjs(a.startTime).tz(TZ).format('HH:mm') === time
    }).length
    const inPast = cursor.isBefore(dayjs().tz(TZ))
    slots.push({ time, available: !inPast && count < capacity })
    cursor = cursor.add(step, 'minute')
  }
  return slots
}

export async function mockCreateAppointment(payload) {
  await delay()
  const db = getDb()
  const service = db.services.find((s) => s.id === payload.serviceId)
  if (!service) fail('Không tìm thấy dịch vụ', 404)
  const pet = db.pets.find((p) => p.id === payload.petId)
  if (!pet) fail('Không tìm thấy thú cưng', 404)
  const start = dayjs(payload.startTime).tz(TZ)
  const settings = db.settings
  const occupied = db.appointments.filter((a) => {
    if (a.status === 'cancelled') return false
    if (a.startTime.slice(0, 10) !== start.format('YYYY-MM-DD')) return false
    return dayjs(a.startTime).tz(TZ).format('HH:mm') === start.format('HH:mm')
  }).length
  if (occupied >= (Number(settings.capacity) || 1)) {
    fail('Khung giờ này đã kín, vui lòng chọn giờ khác', 409)
  }
  const tier = service.priceTiers.find(
    (t) => pet.weight >= t.minKg && (t.maxKg == null || pet.weight <= t.maxKg)
  )
  const appointment = {
    id: uid('apt'),
    userId: sessionUserId(),
    petId: payload.petId,
    serviceId: payload.serviceId,
    startTime: start.toISOString(),
    endTime: start.add(service.duration, 'minute').toISOString(),
    status: 'pending',
    note: payload.note || '',
    totalPrice: tier ? tier.price : 0,
    paymentStatus: 'unpaid',
    paidAt: null,
  }
  db.appointments.push(appointment)
  saveDb()
  return appointment
}

export async function mockGetMyAppointments(params = {}) {
  await delay()
  const db = getDb()
  const userId = sessionUserId()
  let items = db.appointments.filter((a) => a.userId === userId)
  if (params.status && params.status !== 'all') {
    items = items.filter((a) => a.status === params.status)
  }
  items.sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
  return paginate(items, params.page || 1, params.pageSize || 50)
}

export async function mockCancelAppointment(id) {
  await delay()
  const db = getDb()
  const appointment = db.appointments.find((a) => a.id === id)
  if (!appointment) fail('Không tìm thấy lịch hẹn', 404)
  if (appointment.status === 'cancelled') fail('Lịch hẹn đã bị hủy', 400)
  const hoursLeft = dayjs().tz(TZ).diff(dayjs(appointment.startTime).tz(TZ), 'hour', true)
  if (hoursLeft < 2) fail('Chỉ hủy được khi còn trên 2 giờ trước giờ hẹn', 400)
  appointment.status = 'cancelled'
  saveDb()
  return appointment
}

export async function mockRescheduleAppointment(id, payload) {
  await delay()
  const db = getDb()
  const appointment = db.appointments.find((a) => a.id === id)
  if (!appointment) fail('Không tìm thấy lịch hẹn', 404)
  const service = db.services.find((s) => s.id === appointment.serviceId)
  const start = dayjs(payload.startTime).tz(TZ)
  appointment.startTime = start.toISOString()
  appointment.endTime = start.add(service ? service.duration : 60, 'minute').toISOString()
  appointment.status = 'pending'
  saveDb()
  return appointment
}

export async function mockGetAppointments(params = {}) {
  await delay()
  const db = getDb()
  let items = [...db.appointments]
  if (params.status && params.status !== 'all') {
    items = items.filter((a) => a.status === params.status)
  }
  if (params.serviceId) items = items.filter((a) => a.serviceId === params.serviceId)
  if (params.date) items = items.filter((a) => a.startTime.slice(0, 10) === params.date)
  if (params.from) items = items.filter((a) => a.startTime >= params.from)
  if (params.to) items = items.filter((a) => a.startTime <= params.to)
  if (params.search) {
    const q = params.search.toLowerCase()
    items = items.filter((a) => {
      const user = db.users.find((u) => u.id === a.userId)
      const pet = db.pets.find((p) => p.id === a.petId)
      return (
        (user && user.name.toLowerCase().includes(q)) ||
        (pet && pet.name.toLowerCase().includes(q)) ||
        a.id.toLowerCase().includes(q)
      )
    })
  }
  items.sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
  const pageSize = params.pageSize || 10
  const page = params.page || 1
  const enriched = items.map((a) => {
    const user = db.users.find((u) => u.id === a.userId)
    const pet = db.pets.find((p) => p.id === a.petId)
    const service = db.services.find((s) => s.id === a.serviceId)
    return {
      ...a,
      customerName: user ? user.name : 'Khách lạ',
      customerPhone: user ? user.phone : '',
      petName: pet ? pet.name : '',
      serviceName: service ? service.name : '',
    }
  })
  return {
    items: enriched.slice((page - 1) * pageSize, page * pageSize),
    total: enriched.length,
    page,
    pageSize,
  }
}

export async function mockUpdateAppointmentStatus(id, payload) {
  await delay()
  const db = getDb()
  const appointment = db.appointments.find((a) => a.id === id)
  if (!appointment) fail('Không tìm thấy lịch hẹn', 404)
  const flow = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
  }
  const next = payload.status
  if (!flow[appointment.status].includes(next)) {
    fail(`Không thể chuyển trạng thái từ "${appointment.status}" sang "${next}"`, 400)
  }
  appointment.status = next
  if (next === 'completed') {
    appointment.paymentStatus = 'paid'
    appointment.paidAt = new Date().toISOString()
  }
  saveDb()
  return appointment
}
