import { Appointment } from '../models/Appointment.js'
import { Pet } from '../models/Pet.js'
import { Service } from '../models/Service.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import { getSettings } from './settings.service.js'
import {
  sendMail,
  buildAppointmentMail,
  buildAppointmentStatusMail,
} from './mail.service.js'
import {
  fromLocal,
  minutesOf,
  formatMinutes,
  toLocal,
  startOfLocalDay,
  endOfLocalDay,
} from '../utils/datetime.js'

export const CANCEL_WINDOW_HOURS = 2

const STATUS_FLOW = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

// Tim tier gia theo can nang, khong khop thi lay tier cuoi
export function priceForWeight(service, weight) {
  const tiers = service.priceTiers || []
  const found = tiers.find(
    (t) => weight >= t.minKg && (t.maxKg == null || weight <= t.maxKg)
  )
  return found || tiers[tiers.length - 1] || { price: 0 }
}

function serialize(appointment, extra = {}) {
  const a =
    typeof appointment.toObject === 'function' ? appointment.toObject() : appointment
  return {
    id: idOf(a),
    userId: String(a.userId),
    petId: String(a.petId),
    serviceId: String(a.serviceId),
    startTime: new Date(a.startTime).toISOString(),
    endTime: new Date(a.endTime).toISOString(),
    status: a.status,
    note: a.note || '',
    totalPrice: a.totalPrice,
    paymentStatus: a.paymentStatus,
    paidAt: a.paidAt ? new Date(a.paidAt).toISOString() : null,
    ...extra,
  }
}

// Dem so lich trong 1 khung gio (khong tinh da huy)
async function countAtSlot(startOfSlot, endOfSlot) {
  return Appointment.countDocuments({
    status: { $ne: 'cancelled' },
    startTime: { $gte: startOfSlot, $lt: endOfSlot },
  })
}

// 6.1: thuật toan gio trong
export async function getAvailability({ date, serviceId }) {
  if (!date) throw ApiError.badRequest('Vui lòng chọn ngày')
  const settings = await getSettings()
  const step = Number(settings.slotStep) || 30
  const capacity = Number(settings.capacity) || 1
  const startMin = minutesOf(settings.openTime)
  const endMin = minutesOf(settings.closeTime)

  const slots = []
  const now = new Date()
  for (let m = startMin; m <= endMin; m += step) {
    const time = formatMinutes(m)
    const slotStart = fromLocal(date, time)
    const slotEnd = new Date(slotStart.getTime() + step * 60000)
    // eslint-disable-next-line no-await-in-loop
    const count = await countAtSlot(slotStart, slotEnd)
    const inPast = slotStart.getTime() < now.getTime()
    slots.push({ time, available: !inPast && count < capacity })
  }

  if (serviceId) {
    const service = await Service.findById(serviceId)
    if (!service) throw ApiError.notFound('Không tìm thấy dịch vụ')
  }
  return slots
}

export async function createAppointment(userId, { serviceId, petId, startTime, note }) {
  const service = await Service.findById(serviceId)
  if (!service) throw ApiError.notFound('Không tìm thấy dịch vụ')

  const pet = await Pet.findOne({ _id: petId, ownerId: String(userId) })
  if (!pet) throw ApiError.notFound('Không tìm thấy thú cưng')

  const start = new Date(startTime)
  if (Number.isNaN(start.getTime())) throw ApiError.badRequest('Giờ hẹn không hợp lệ')

  const settings = await getSettings()
  const capacity = Number(settings.capacity) || 1
  const step = Number(settings.slotStep) || 30
  const slotEnd = new Date(start.getTime() + step * 60000)
  const occupied = await countAtSlot(start, slotEnd)
  if (occupied >= capacity) {
    throw ApiError.conflict('Khung giờ này đã kín, vui lòng chọn giờ khác')
  }

  const tier = priceForWeight(service, pet.weight)
  const endTime = new Date(start.getTime() + service.duration * 60000)

  const created = await Appointment.create({
    userId: String(userId),
    petId: idOf(pet),
    serviceId: idOf(service),
    startTime: start,
    endTime,
    status: 'pending',
    note: note || '',
    totalPrice: tier.price || 0,
    paymentStatus: 'unpaid',
    paidAt: null,
  })

  // Gui email xac nhan - khong await de khong lam cham / hong response.
  // sendMail tu nuot loi ben trong nen khong the crash process.
  void notifyAppointmentCreated({
    userId,
    petName: pet.name,
    serviceName: service.name,
    startTime: start,
    totalPrice: tier.price || 0,
    appointmentId: idOf(created),
  })

  return serialize(created)
}

// Gui mail xac nhan dat lich (fire-and-forget)
async function notifyAppointmentCreated(payload) {
  try {
    const user = await User.findById(payload.userId)
    if (!user?.email) return
    const mail = buildAppointmentMail({
      customerName: user.name,
      petName: payload.petName,
      serviceName: payload.serviceName,
      startTime: payload.startTime,
      totalPrice: payload.totalPrice,
      appointmentId: payload.appointmentId,
    })
    await sendMail({ to: user.email, ...mail })
  } catch (error) {
    console.error('[mail] Không gửi được mail xác nhận lịch hẹn:', error.message)
  }
}

// Gui mail khi trang thai lich hen doi (fire-and-forget)
async function notifyAppointmentStatus(appointment, status) {
  try {
    const [user, pet, service] = await Promise.all([
      User.findById(appointment.userId),
      Pet.findById(appointment.petId),
      Service.findById(appointment.serviceId),
    ])
    if (!user?.email) return
    const mail = buildAppointmentStatusMail({
      customerName: user.name,
      petName: pet?.name || 'bé cưng',
      serviceName: service?.name || 'Dịch vụ',
      startTime: appointment.startTime,
      status,
    })
    await sendMail({ to: user.email, ...mail })
  } catch (error) {
    console.error('[mail] Không gửi được mail cập nhật lịch hẹn:', error.message)
  }
}

export async function listMyAppointments(userId, { status, page = 1, pageSize = 20 }) {
  const match = { userId: String(userId) }
  if (status && status !== 'all') match.status = status
  const p = Math.max(1, Number(page) || 1)
  const size = Math.max(1, Number(pageSize) || 20)
  const [items, total] = await Promise.all([
    Appointment.find(match).sort({ startTime: -1 }).skip((p - 1) * size).limit(size),
    Appointment.countDocuments(match),
  ])

  const petIds = [...new Set(items.map((a) => String(a.petId)))]
  const serviceIds = [...new Set(items.map((a) => String(a.serviceId)))]
  const [pets, services] = await Promise.all([
    Pet.find({ _id: { $in: petIds } }),
    Service.find({ _id: { $in: serviceIds } }),
  ])
  const petMap = new Map(pets.map((p2) => [idOf(p2), p2.name]))
  const serviceMap = new Map(services.map((s) => [idOf(s), s.name]))

  return {
    items: items.map((a) =>
      serialize(a, {
        petName: petMap.get(String(a.petId)) || '',
        serviceName: serviceMap.get(String(a.serviceId)) || '',
      })
    ),
    total,
    page: p,
    pageSize: size,
  }
}

export async function cancelAppointment(userId, id) {
  const appointment = await Appointment.findById(id)
  if (!appointment) throw ApiError.notFound('Không tìm thấy lịch hẹn')
  if (String(appointment.userId) !== String(userId)) {
    throw ApiError.notFound('Không tìm thấy lịch hẹn')
  }
  if (appointment.status === 'cancelled') {
    throw ApiError.badRequest('Lịch hẹn đã bị hủy')
  }
  const hoursLeft = (new Date(appointment.startTime).getTime() - Date.now()) / 3600000
  if (hoursLeft < CANCEL_WINDOW_HOURS) {
    throw ApiError.badRequest('Chỉ hủy được khi còn trên 2 giờ trước giờ hẹn')
  }
  appointment.status = 'cancelled'
  await appointment.save()
  return serialize(appointment)
}

export async function rescheduleAppointment(userId, id, { startTime }) {
  const appointment = await Appointment.findById(id)
  if (!appointment) throw ApiError.notFound('Không tìm thấy lịch hẹn')
  if (String(appointment.userId) !== String(userId)) {
    throw ApiError.notFound('Không tìm thấy lịch hẹn')
  }
  const service = await Service.findById(appointment.serviceId)
  const start = new Date(startTime)
  if (Number.isNaN(start.getTime())) throw ApiError.badRequest('Giờ hẹn không hợp lệ')

  appointment.startTime = start
  appointment.endTime = new Date(start.getTime() + (service ? service.duration : 60) * 60000)
  appointment.status = 'pending'
  await appointment.save()
  return serialize(appointment)
}

// Admin: danh sach co loc va kem thong tin khach/thu cung/dich vu
export async function listAppointments(query = {}) {
  const { status, serviceId, date, from, to, search, page = 1, pageSize = 10 } = query
  const match = {}
  if (status && status !== 'all') match.status = status
  if (serviceId && serviceId !== 'all') match.serviceId = String(serviceId)

  if (date) {
    match.startTime = { $gte: startOfLocalDay(date), $lte: endOfLocalDay(date) }
  } else if (from || to) {
    match.startTime = {}
    if (from) match.startTime.$gte = startOfLocalDay(String(from).slice(0, 10))
    if (to) match.startTime.$lte = endOfLocalDay(String(to).slice(0, 10))
  }

  let items = await Appointment.find(match).sort({ startTime: -1 })

  const userIds = [...new Set(items.map((a) => String(a.userId)))]
  const petIds = [...new Set(items.map((a) => String(a.petId)))]
  const serviceIds = [...new Set(items.map((a) => String(a.serviceId)))]
  const [users, pets, services] = await Promise.all([
    User.find({ _id: { $in: userIds } }),
    Pet.find({ _id: { $in: petIds } }),
    Service.find({ _id: { $in: serviceIds } }),
  ])
  const userMap = new Map(users.map((u) => [idOf(u), u]))
  const petMap = new Map(pets.map((p) => [idOf(p), p]))
  const serviceMap = new Map(services.map((s) => [idOf(s), s]))

  let enriched = items.map((a) => {
    const user = userMap.get(String(a.userId))
    const pet = petMap.get(String(a.petId))
    const service = serviceMap.get(String(a.serviceId))
    return serialize(a, {
      customerName: user ? user.name : 'Khách lạ',
      customerPhone: user ? user.phone : '',
      petName: pet ? pet.name : '',
      serviceName: service ? service.name : '',
    })
  })

  if (search) {
    const q = String(search).toLowerCase()
    enriched = enriched.filter(
      (a) =>
        a.customerName.toLowerCase().includes(q) ||
        a.petName.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
    )
  }

  const p = Math.max(1, Number(page) || 1)
  const size = Math.max(1, Number(pageSize) || 10)
  return {
    items: enriched.slice((p - 1) * size, p * size),
    total: enriched.length,
    page: p,
    pageSize: size,
  }
}

export async function updateAppointmentStatus(id, { status }) {
  const appointment = await Appointment.findById(id)
  if (!appointment) throw ApiError.notFound('Không tìm thấy lịch hẹn')
  const allowed = STATUS_FLOW[appointment.status] || []
  if (!allowed.includes(status)) {
    throw ApiError.badRequest(
      `Không thể chuyển trạng thái từ "${appointment.status}" sang "${status}"`
    )
  }
  appointment.status = status
  if (status === 'completed') {
    appointment.paymentStatus = 'paid'
    appointment.paidAt = new Date()
  }
  await appointment.save()

  void notifyAppointmentStatus(appointment, status)

  return serialize(appointment)
}

export { serialize as serializeAppointment, toLocal }
