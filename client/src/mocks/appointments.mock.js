import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { getDb, saveDb } from './db'
import { delay, fail, paginate, uid } from './helpers'
import { computeAvailability, computeAvailabilityDays, isSlotFull } from './availability'
import { APPOINTMENT_STATUS, CANCEL_WINDOW_HOURS } from '../utils/constants'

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

// Khung gio trong: xem computeAvailability trong ./availability.js
export async function mockGetAvailability(date, serviceId) {
  await delay()
  const db = getDb()
  return computeAvailability({
    date,
    serviceId,
    settings: db.settings,
    appointments: db.appointments,
    services: db.services,
  })
}

export async function mockGetAvailabilityDays(serviceId) {
  await delay()
  const db = getDb()
  return computeAvailabilityDays({
    serviceId,
    settings: db.settings,
    appointments: db.appointments,
    services: db.services,
  })
}

export async function mockCreateAppointment(payload) {
  await delay()
  const db = getDb()
  const service = db.services.find((s) => s.id === payload.serviceId)
  if (!service) fail('Không tìm thấy dịch vụ', 404)
  const pet = db.pets.find((p) => p.id === payload.petId)
  if (!pet) fail('Không tìm thấy thú cưng', 404)
  const start = dayjs(payload.startTime).tz(TZ)
  const full = isSlotFull({
    startIso: start.toISOString(),
    service,
    settings: db.settings,
    appointments: db.appointments,
    services: db.services,
  })
  if (full) {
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
  const hoursLeft = dayjs(appointment.startTime).diff(dayjs(), 'hour', true)
  if (hoursLeft < CANCEL_WINDOW_HOURS) fail('Chỉ hủy được khi còn trên 2 giờ trước giờ hẹn', 400)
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

// Kem thong tin khach / thu cung / dich vu, cung hinh dang voi API that
function withDetails(a, db) {
  const user = db.users.find((u) => u.id === a.userId)
  const pet = db.pets.find((p) => p.id === a.petId)
  const service = db.services.find((s) => s.id === a.serviceId)
  return {
    ...a,
    customerName: user ? user.name : 'Khách lạ',
    customerPhone: user?.phone || '',
    customerEmail: user?.email || '',
    petName: pet?.name || '',
    petSpecies: pet?.species || '',
    petBreed: pet?.breed || '',
    petWeight: pet?.weight ?? null,
    serviceName: service?.name || '',
    serviceType: service?.type || '',
    serviceDuration: service?.duration ?? null,
  }
}

const normalize = (value) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()

export async function mockGetAppointments(params = {}) {
  await delay()
  const db = getDb()
  let items = db.appointments.map((a) => withDetails(a, db))
  if (params.status && params.status !== 'all') {
    items = items.filter((a) => a.status === params.status)
  }
  if (params.serviceId && params.serviceId !== 'all') {
    items = items.filter((a) => a.serviceId === params.serviceId)
  }
  // Ngay loc theo gio Viet Nam, giong backend
  const startMs = (key) => dayjs.tz(String(key).slice(0, 10), TZ).startOf('day').valueOf()
  const endMs = (key) => dayjs.tz(String(key).slice(0, 10), TZ).endOf('day').valueOf()
  const at = (a) => new Date(a.startTime).getTime()
  if (params.date) {
    items = items.filter((a) => at(a) >= startMs(params.date) && at(a) <= endMs(params.date))
  } else {
    if (params.from) items = items.filter((a) => at(a) >= startMs(params.from))
    if (params.to) items = items.filter((a) => at(a) <= endMs(params.to))
  }
  if (params.search) {
    const q = normalize(params.search.trim())
    items = items.filter((a) =>
      [a.customerName, a.customerPhone, a.petName, a.id].some((v) => normalize(v).includes(q))
    )
  }
  items.sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
  const pageSize = Number(params.pageSize) || 10
  const page = Number(params.page) || 1
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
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
    const label = (k) => APPOINTMENT_STATUS[k]?.label || k
    fail(`Không thể chuyển trạng thái lịch hẹn từ "${label(appointment.status)}" sang "${label(next)}"`, 400)
  }
  appointment.status = next
  if (next === 'completed') {
    appointment.paymentStatus = 'paid'
    appointment.paidAt = new Date().toISOString()
  }
  saveDb()
  return withDetails(appointment, db)
}
