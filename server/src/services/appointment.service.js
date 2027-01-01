import { toPage, toPageSize } from '../utils/paginate.js'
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
  isDateKey,
} from '../utils/datetime.js'
import { vnIncludes } from '../utils/vnSearch.js'
import { withBookingLock } from '../utils/bookingLock.js'

export const CANCEL_WINDOW_HOURS = 2
// So ngay toi da duoc dat truoc (khop voi lich 30 ngay o giao dien)
export const MAX_BOOKING_DAYS = 30

const STATUS_FLOW = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

const STATUS_LABELS = {
  pending: 'Chờ xử lý',
  confirmed: 'Đã xác nhận',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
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

const MINUTE = 60000

// Lay cac lich (chua huy) giao voi khoang [from, to)
function findOverlapping(from, to, extra = {}) {
  return Appointment.find({
    status: { $ne: 'cancelled' },
    startTime: { $lt: to },
    endTime: { $gt: from },
    ...extra,
  })
}

// So lich dong thoi lon nhat trong [start, end), xet tung buoc slotStep.
// Mot lich chiem cho suot thoi luong dich vu, khong chi khung bat dau.
function peakConcurrency(appointments, start, end, step) {
  let peak = 0
  for (let t = start.getTime(); t < end.getTime(); t += step * MINUTE) {
    const subEnd = t + step * MINUTE
    const count = appointments.filter(
      (a) => new Date(a.startTime).getTime() < subEnd && new Date(a.endTime).getTime() > t
    ).length
    peak = Math.max(peak, count)
  }
  return peak
}

// Dich vu luu tru: khach chi can gui be trong gio mo cua, be o lai qua gio dong cua.
// Luu tru khong dung nhan vien spa/kham nen khong tinh vao capacity.
export function isBoarding(service) {
  return service?.type === 'boarding'
}

async function boardingServiceIds() {
  const list = await Service.find({ type: 'boarding' }, { _id: 1 }).lean()
  return list.map((s) => String(s._id))
}

// Dieu kien loc cac lich cung "nhom" voi dich vu dang dat:
// luu tru chi so voi luu tru, dich vu thuong chi so voi dich vu thuong.
async function sameTrackFilter(boarding) {
  const ids = await boardingServiceIds()
  return { serviceId: boarding ? { $in: ids } : { $nin: ids } }
}

// Kiem tra mot gio hen co hop le khong; nem ApiError neu sai.
// Dung chung cho dat lich moi va doi lich.
async function assertBookable({ start, service, petId, excludeId }) {
  if (Number.isNaN(start.getTime())) throw ApiError.badRequest('Giờ hẹn không hợp lệ')
  const durationMin = Number(service?.duration) || 60
  const boarding = isBoarding(service)

  const now = Date.now()
  if (start.getTime() <= now) {
    throw ApiError.badRequest('Không thể đặt lịch vào thời điểm đã qua')
  }
  const maxDate = startOfLocalDay(toLocal(new Date()).dateKey).getTime() + MAX_BOOKING_DAYS * 86400000
  if (start.getTime() >= maxDate) {
    throw ApiError.badRequest(`Chỉ được đặt lịch trước tối đa ${MAX_BOOKING_DAYS} ngày`)
  }

  const settings = await getSettings()
  const step = Number(settings.slotStep) || 30
  const capacity = Number(settings.capacity) || 1
  const openMin = minutesOf(settings.openTime)
  const closeMin = minutesOf(settings.closeTime)
  const local = toLocal(start)
  const startMin = local.hour * 60 + local.minute

  if (start.getUTCSeconds() !== 0 || start.getUTCMilliseconds() !== 0 || (startMin - openMin) % step !== 0) {
    throw ApiError.badRequest('Giờ hẹn phải đúng theo các khung giờ của cửa hàng')
  }
  if (boarding) {
    // Chi can gio gui be nam trong gio mo cua
    if (startMin < openMin || startMin >= closeMin) {
      throw ApiError.badRequest(
        `Giờ gửi bé phải nằm trong giờ mở cửa (${settings.openTime} - ${settings.closeTime})`
      )
    }
  } else if (startMin < openMin || startMin + durationMin > closeMin) {
    throw ApiError.badRequest(
      `Giờ hẹn phải nằm trong giờ mở cửa (${settings.openTime} - ${settings.closeTime}) và kết thúc trước giờ đóng cửa`
    )
  }

  const end = new Date(start.getTime() + durationMin * MINUTE)
  const exclude = excludeId ? { _id: { $ne: excludeId } } : {}
  const track = await sameTrackFilter(boarding)

  const samePet = await findOverlapping(start, end, { petId: String(petId), ...exclude, ...track })
  if (samePet.length > 0) {
    throw ApiError.conflict('Thú cưng này đã có lịch hẹn khác trùng khung giờ')
  }

  if (!boarding) {
    const others = await findOverlapping(start, end, { ...exclude, ...track })
    if (peakConcurrency(others, start, end, step) >= capacity) {
      throw ApiError.conflict('Khung giờ này đã kín, vui lòng chọn giờ khác')
    }
  }
  return end
}

// Doc cai dat va dich vu mot lan, dung cho ca mot ngay lan nhieu ngay
async function availabilityContext(serviceId) {
  const settings = await getSettings()
  const step = Number(settings.slotStep) || 30
  const ctx = { settings, step, capacity: Number(settings.capacity) || 1, duration: step, boarding: false }
  if (serviceId) {
    const service = await Service.findById(serviceId)
    if (!service) throw ApiError.notFound('Không tìm thấy dịch vụ')
    ctx.duration = Number(service.duration) || step
    ctx.boarding = isBoarding(service)
  }
  return ctx
}

// Cac khung gio cua mot ngay. `appointments` la lich (khong tinh luu tru) giao voi ngay do.
function slotsOfDay(date, { settings, step, capacity, duration, boarding }, appointments) {
  const openMin = minutesOf(settings.openTime)
  const closeMin = minutesOf(settings.closeTime)
  const now = Date.now()
  const slots = []
  // Luu tru: moi khung trong gio mo cua deu nhan gui be (khong gioi han capacity).
  // Dich vu khac: chi hien khung ma dich vu ket thuc truoc hoac dung gio dong cua.
  const fits = (m) => (boarding ? m < closeMin : m + duration <= closeMin)
  for (let m = openMin; fits(m); m += step) {
    const time = formatMinutes(m)
    const start = fromLocal(date, time)
    const end = new Date(start.getTime() + duration * MINUTE)
    const full = !boarding && peakConcurrency(appointments, start, end, step) >= capacity
    slots.push({ time, available: start.getTime() > now && !full })
  }
  return slots
}

// 6.1: thuat toan gio trong
export async function getAvailability({ date, serviceId }) {
  if (!date) throw ApiError.badRequest('Vui lòng chọn ngày')
  if (!isDateKey(date)) throw ApiError.badRequest('Ngày không hợp lệ')
  const ctx = await availabilityContext(serviceId)
  const appointments = ctx.boarding
    ? []
    : await findOverlapping(startOfLocalDay(date), endOfLocalDay(date), await sameTrackFilter(false))
  return slotsOfDay(date, ctx, appointments)
}

// Con it hon hoac bang 1/4 so khung thi bao "sap kin"
function dayStatus(open, total) {
  if (open === 0) return 'full'
  return open <= Math.ceil(total / 4) ? 'few' : 'open'
}

// Tong quan ca 30 ngay dat duoc: moi ngay con bao nhieu khung trong (chi dem, khong lo thong tin khach)
export async function getAvailabilityDays({ serviceId }) {
  if (!serviceId) throw ApiError.badRequest('Vui lòng chọn dịch vụ')
  const ctx = await availabilityContext(serviceId)
  const first = startOfLocalDay(toLocal(new Date()).dateKey).getTime()
  const DAY = 86400000
  const all = ctx.boarding
    ? []
    : await findOverlapping(new Date(first), new Date(first + MAX_BOOKING_DAYS * DAY), await sameTrackFilter(false)).lean()
  return Array.from({ length: MAX_BOOKING_DAYS }, (_, i) => {
    const from = first + i * DAY
    const date = toLocal(new Date(from)).dateKey
    const ofDay = all.filter((a) => a.startTime.getTime() < from + DAY && a.endTime.getTime() > from)
    const slots = slotsOfDay(date, ctx, ofDay)
    const open = slots.filter((s) => s.available).length
    return { date, open, total: slots.length, status: dayStatus(open, slots.length) }
  })
}

// Kiem tra cho trong va luu lich phai chay lien mach, neu khong cac yeu cau cung luc se cung thay con cho
export function createAppointment(userId, payload) {
  return withBookingLock(() => bookAppointment(userId, payload))
}

async function bookAppointment(userId, { serviceId, petId, startTime, note }) {
  const service = await Service.findById(serviceId)
  if (!service || service.isActive === false) throw ApiError.notFound('Không tìm thấy dịch vụ')

  const pet = await Pet.findOne({ _id: petId, ownerId: String(userId) })
  if (!pet) throw ApiError.notFound('Không tìm thấy thú cưng')

  const start = new Date(startTime)
  const endTime = await assertBookable({ start, service, petId: idOf(pet) })

  const tier = priceForWeight(service, pet.weight)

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
  const p = toPage(page)
  const size = toPageSize(pageSize, 20)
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
  if (appointment.status === 'completed') {
    throw ApiError.badRequest('Không thể hủy lịch hẹn đã hoàn thành')
  }
  const hoursLeft = (new Date(appointment.startTime).getTime() - Date.now()) / 3600000
  if (hoursLeft < CANCEL_WINDOW_HOURS) {
    throw ApiError.badRequest('Chỉ hủy được khi còn trên 2 giờ trước giờ hẹn')
  }
  appointment.status = 'cancelled'
  await appointment.save()
  return serialize(appointment)
}

export function rescheduleAppointment(userId, id, payload) {
  return withBookingLock(() => moveAppointment(userId, id, payload))
}

async function moveAppointment(userId, id, { startTime }) {
  const appointment = await Appointment.findById(id)
  if (!appointment) throw ApiError.notFound('Không tìm thấy lịch hẹn')
  if (String(appointment.userId) !== String(userId)) {
    throw ApiError.notFound('Không tìm thấy lịch hẹn')
  }
  // Chi doi duoc lich dang cho xac nhan / da xac nhan
  if (!['pending', 'confirmed'].includes(appointment.status)) {
    throw ApiError.badRequest('Chỉ đổi được lịch hẹn đang chờ xác nhận hoặc đã xác nhận')
  }
  const hoursLeft = (new Date(appointment.startTime).getTime() - Date.now()) / 3600000
  if (hoursLeft < CANCEL_WINDOW_HOURS) {
    throw ApiError.badRequest('Chỉ đổi được lịch khi còn trên 2 giờ trước giờ hẹn')
  }

  const service = await Service.findById(appointment.serviceId)
  const start = new Date(startTime)
  const endTime = await assertBookable({
    start,
    service,
    petId: appointment.petId,
    excludeId: appointment._id,
  })

  appointment.startTime = start
  appointment.endTime = endTime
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
      customerPhone: user?.phone || '',
      customerEmail: user?.email || '',
      petName: pet?.name || '',
      petSpecies: pet?.species || '',
      petBreed: pet?.breed || '',
      petWeight: pet?.weight ?? null,
      serviceName: service?.name || '',
      serviceType: service?.type || '',
      serviceDuration: service?.duration ?? null,
    })
  })

  const keyword = String(search || '').trim()
  if (keyword) {
    const digits = keyword.replace(/\D/g, '')
    enriched = enriched.filter(
      (a) =>
        vnIncludes(a.customerName, keyword) ||
        vnIncludes(a.petName, keyword) ||
        vnIncludes(a.id, keyword) ||
        // So dien thoai: bo khoang trang / dau cham khi so khop
        (digits.length >= 3 && a.customerPhone.replace(/\D/g, '').includes(digits))
    )
  }

  const p = toPage(page)
  const size = toPageSize(pageSize, 10)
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
    const from = STATUS_LABELS[appointment.status] || appointment.status
    const to = STATUS_LABELS[status] || status
    throw ApiError.badRequest(`Không thể chuyển trạng thái lịch hẹn từ "${from}" sang "${to}"`)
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
