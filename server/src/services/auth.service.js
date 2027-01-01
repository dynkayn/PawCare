import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { signToken } from '../middlewares/auth.js'
import { publicUser } from './user.service.js'
import { sendMail, buildWelcomeMail } from './mail.service.js'

export async function register({ name, email, phone, password }) {
  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    throw ApiError.conflict('Email này đã được sử dụng')
  }
  const user = await User.create({ name, email, phone, password, role: 'customer' })

  // Mail chao mung - khong await, khong anh huong ket qua dang ky
  void sendMail({ to: user.email, ...buildWelcomeMail({ customerName: user.name }) })

  return { token: signToken(user), user: publicUser(user) }
}

// Dung chung mot thong bao de nguoi la khong do duoc email nao da dang ky
const LOGIN_FAILED = 'Email hoặc mật khẩu không đúng'

export async function login({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  if (!user) {
    throw ApiError.unauthorized(LOGIN_FAILED)
  }
  const ok = await user.comparePassword(password)
  if (!ok) {
    throw ApiError.unauthorized(LOGIN_FAILED)
  }
  return { token: signToken(user), user: publicUser(user) }
}

export async function updateProfile(userId, { name, phone }) {
  const user = await User.findByIdAndUpdate(userId, { name, phone }, { new: true })
  if (!user) throw ApiError.notFound('Không tìm thấy tài khoản')
  return publicUser(user)
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password')
  if (!user) throw ApiError.notFound('Không tìm thấy tài khoản')
  const ok = await user.comparePassword(currentPassword)
  if (!ok) {
    throw ApiError.badRequest('Mật khẩu hiện tại không đúng')
  }
  user.password = newPassword
  await user.save()
  return { message: 'Đã đổi mật khẩu thành công' }
}

// Admin dat lai mat khau cho khach quen mat khau. Khong ap dung cho tai khoan quan tri.
export async function resetCustomerPassword(userId, { newPassword }) {
  const user = await User.findOne({ _id: userId, role: 'customer' })
  if (!user) throw ApiError.notFound('Không tìm thấy khách hàng')
  user.password = newPassword
  await user.save()
  return { message: 'Đã đặt mật khẩu mới cho khách' }
}
