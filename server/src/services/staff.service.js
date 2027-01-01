import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { publicUser } from './user.service.js'
import { PERMISSIONS, STAFF_PERMISSIONS } from '../config/permissions.js'

// Danh sach nhan vien kem cac quyen hien tai cua vai tro staff
export async function listStaff() {
  const users = await User.find({ role: 'staff' }).sort({ createdAt: -1 })
  return {
    items: users.map(publicUser),
    total: users.length,
    permissions: STAFF_PERMISSIONS.map((key) => ({ key, label: PERMISSIONS[key] })),
  }
}

export async function createStaff({ name, email, phone, password }) {
  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) throw ApiError.conflict('Email này đã được sử dụng')
  const user = await User.create({ name, email, phone, password, role: 'staff' })
  return publicUser(user)
}

async function findStaff(id) {
  const user = await User.findOne({ _id: id, role: 'staff' })
  if (!user) throw ApiError.notFound('Không tìm thấy nhân viên')
  return user
}

export async function resetStaffPassword(id, { newPassword }) {
  const user = await findStaff(id)
  user.password = newPassword
  await user.save()
  return { message: 'Đã đặt mật khẩu mới cho nhân viên' }
}

// Xoa tai khoan: token cu cua nhan vien het hieu luc ngay vi requireAuth tim lai user trong CSDL
export async function deleteStaff(id) {
  const user = await findStaff(id)
  await user.deleteOne()
  return { message: 'Đã xóa tài khoản nhân viên' }
}
