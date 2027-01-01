import { getDb, saveDb } from './db'
import { delay, fail, uid } from './helpers'
import { PERMISSIONS, STAFF_PERMISSIONS } from '../utils/permissions'

function publicUser({ password: _password, ...rest }) {
  return rest
}

function findStaff(db, id) {
  const user = db.users.find((u) => u.id === id && u.role === 'staff')
  if (!user) fail('Không tìm thấy nhân viên', 404)
  return user
}

export async function mockGetStaff() {
  await delay()
  const items = getDb()
    .users.filter((u) => u.role === 'staff')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(publicUser)
  return {
    items,
    total: items.length,
    permissions: STAFF_PERMISSIONS.map((key) => ({ key, label: PERMISSIONS[key] })),
  }
}

export async function mockCreateStaff({ name, email, phone, password }) {
  await delay()
  const db = getDb()
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    fail('Email này đã được sử dụng', 409)
  }
  const user = {
    id: uid('usr'),
    name,
    email: email.toLowerCase(),
    phone,
    password,
    role: 'staff',
    createdAt: new Date().toISOString(),
  }
  db.users.push(user)
  saveDb()
  return publicUser(user)
}

export async function mockResetStaffPassword(id, newPassword) {
  await delay()
  const db = getDb()
  findStaff(db, id).password = newPassword
  saveDb()
  return { message: 'Đã đặt mật khẩu mới cho nhân viên' }
}

export async function mockDeleteStaff(id) {
  await delay()
  const db = getDb()
  findStaff(db, id)
  db.users = db.users.filter((u) => u.id !== id)
  saveDb()
  return { message: 'Đã xóa tài khoản nhân viên' }
}
