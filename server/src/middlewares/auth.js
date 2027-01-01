import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { hasPermission } from '../config/permissions.js'

export function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  })
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) {
    throw ApiError.unauthorized('Bạn cần đăng nhập để tiếp tục')
  }

  let payload
  try {
    payload = jwt.verify(token, env.jwtSecret)
  } catch {
    throw ApiError.unauthorized('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại')
  }

  const user = await User.findById(payload.sub)
  if (!user) {
    throw ApiError.unauthorized('Tài khoản không tồn tại')
  }
  req.user = user
  next()
})

// Doc token neu co, khong bat buoc dang nhap (vd: chatbot).
// Token sai/het han thi coi nhu khach vang lai, khong bao loi.
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ')
  if (scheme === 'Bearer' && token) {
    try {
      const payload = jwt.verify(token, env.jwtSecret)
      req.user = (await User.findById(payload.sub)) || undefined
    } catch {
      req.user = undefined
    }
  }
  next()
})

// Dung sau optionalAuth: chi quan tri vien duoc xem san pham / dich vu dang an
export const isAdmin = (req) => req.user?.role === 'admin'

// Admin luon qua; nhan vien chi qua neu vai tro co quyen do (xem config/permissions.js)
export function requirePermission(permission) {
  return function checkPermission(req, _res, next) {
    if (!hasPermission(req.user, permission)) {
      return next(ApiError.forbidden('Tài khoản của bạn không có quyền thực hiện thao tác này'))
    }
    return next()
  }
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') {
    return next(ApiError.forbidden('Chỉ quản trị viên mới được thực hiện thao tác này'))
  }
  return next()
}
