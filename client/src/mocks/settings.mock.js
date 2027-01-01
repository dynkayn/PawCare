import { getDb, saveDb } from './db'
import { delay, fail } from './helpers'

export async function mockGetSettings() {
  await delay(200, 400)
  const db = getDb()
  return { ...db.settings }
}

export async function mockUpdateSettings(payload) {
  await delay()
  const db = getDb()
  const next = { ...db.settings }
  if (payload.storeName) next.storeName = payload.storeName
  if (payload.address) next.address = payload.address
  if (payload.phone) next.phone = payload.phone
  if (payload.email) next.email = payload.email
  if (payload.openTime) next.openTime = payload.openTime
  if (payload.closeTime) next.closeTime = payload.closeTime
  if (payload.capacity) next.capacity = Number(payload.capacity)
  if (payload.slotStep) next.slotStep = Number(payload.slotStep)
  // Cho phep xoa trong so tai khoan de tat chuyen khoan
  for (const key of ['bankBin', 'bankAccount', 'bankHolder']) {
    if (payload[key] !== undefined) next[key] = payload[key]
  }
  if (next.bankAccount && !next.bankHolder) fail('Vui lòng nhập tên chủ tài khoản', 400)
  if (next.openTime >= next.closeTime) fail('Giờ mở cửa phải trước giờ đóng cửa', 400)
  db.settings = next
  saveDb()
  return { ...next }
}

export async function mockGetUsers(params = {}) {
  await delay()
  const db = getDb()
  let items = db.users.filter((u) => u.role === 'customer')
  if (params.search) {
    const q = params.search.toLowerCase()
    items = items.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    )
  }
  const total = items.length
  const page = Number(params.page) || 1
  const pageSize = Number(params.pageSize) || 10
  const start = (page - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize).map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      createdAt: u.createdAt,
      petCount: db.pets.filter((p) => p.ownerId === u.id).length,
      appointmentCount: db.appointments.filter((a) => a.userId === u.id).length,
      orderCount: db.orders.filter((o) => o.userId === u.id).length,
    })),
    total,
    page,
    pageSize,
  }
}

export async function mockGetUserDetail(id) {
  await delay()
  const db = getDb()
  const user = db.users.find((u) => u.id === id)
  if (!user) fail('Không tìm thấy khách hàng', 404)
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    createdAt: user.createdAt,
    pets: db.pets.filter((p) => p.ownerId === id),
    appointments: db.appointments.filter((a) => a.userId === id),
    orders: db.orders.filter((o) => o.userId === id),
  }
}

export async function mockResetCustomerPassword(id, newPassword) {
  await delay()
  const db = getDb()
  const user = db.users.find((u) => u.id === id && u.role === 'customer')
  if (!user) fail('Không tìm thấy khách hàng', 404)
  user.password = newPassword
  saveDb()
  return { message: 'Đã đặt mật khẩu mới cho khách' }
}
