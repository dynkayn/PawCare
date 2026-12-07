import { getDb, saveDb, resetDb, getSession, setSession } from './db'
import { delay, fail, uid } from './helpers'

function stripPassword(user) {
  const { password: _password, ...rest } = user
  return rest
}

export async function mockRegister(payload) {
  await delay()
  const db = getDb()
  const exists = db.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())
  if (exists) fail('Email này đã được sử dụng', 409)
  const user = {
    id: uid('usr'),
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    password: payload.password,
    role: 'customer',
    createdAt: new Date().toISOString(),
  }
  db.users.push(user)
  saveDb()
  const session = { token: `mock-token-${user.id}`, userId: user.id }
  setSession(session)
  return { token: session.token, user: stripPassword(user) }
}

export async function mockLogin(payload) {
  await delay()
  const db = getDb()
  const user = db.users.find((u) => u.email.toLowerCase() === payload.email.toLowerCase())
  if (!user) fail('Không tìm thấy tài khoản với email này', 401)
  if (user.password !== payload.password) fail('Mật khẩu không đúng', 401)
  const session = { token: `mock-token-${user.id}`, userId: user.id }
  setSession(session)
  return { token: session.token, user: stripPassword(user) }
}

export async function mockGetMe() {
  await delay(200, 400)
  const session = getSession()
  if (!session) fail('Phiên đăng nhập đã hết hạn', 401)
  const db = getDb()
  const user = db.users.find((u) => u.id === session.userId)
  if (!user) fail('Không tìm thấy người dùng', 401)
  return stripPassword(user)
}

export async function mockUpdateProfile(payload) {
  await delay()
  const session = getSession()
  if (!session) fail('Phiên đăng nhập đã hết hạn', 401)
  const db = getDb()
  const user = db.users.find((u) => u.id === session.userId)
  if (!user) fail('Không tìm thấy người dùng', 404)
  Object.assign(user, { name: payload.name, phone: payload.phone })
  saveDb()
  return stripPassword(user)
}

export async function mockChangePassword(payload) {
  await delay()
  const session = getSession()
  if (!session) fail('Phiên đăng nhập đã hết hạn', 401)
  const db = getDb()
  const user = db.users.find((u) => u.id === session.userId)
  if (!user) fail('Không tìm thấy người dùng', 404)
  if (user.password !== payload.currentPassword) fail('Mật khẩu hiện tại không đúng', 400)
  user.password = payload.newPassword
  saveDb()
  return { message: 'Đổi mật khẩu thành công' }
}

export async function mockResetData() {
  await delay(200, 400)
  resetDb()
  return { message: 'Đã đặt lại dữ liệu mẫu' }
}