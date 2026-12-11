import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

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

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') {
    return next(ApiError.forbidden('Chỉ quản trị viên mới được thực hiện thao tác này'))
  }
  return next()
}
