import mongoose from 'mongoose'
import { ApiError } from '../utils/ApiError.js'
import { isDev } from '../config/env.js'

// Middleware loi tap trung: moi loi deu tra ve { message, code }
export function errorHandler(err, _req, res, _next) {
  let status = 500
  let message = 'Đã có lỗi xảy ra, vui lòng thử lại'

  if (err instanceof ApiError) {
    status = err.statusCode
    message = err.message
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400
    message = Object.values(err.errors)[0]?.message || 'Dữ liệu không hợp lệ'
  } else if (err instanceof mongoose.Error.CastError) {
    status = 404
    message = 'Không tìm thấy dữ liệu'
  } else if (err?.code === 11000) {
    status = 409
    const field = Object.keys(err.keyPattern || {})[0]
    message =
      field === 'email'
        ? 'Email này đã được sử dụng'
        : field === 'slug'
          ? 'Tên này đã tồn tại, vui lòng chọn tên khác'
          : 'Dữ liệu đã tồn tại'
  } else if (err?.type === 'entity.parse.failed') {
    status = 400
    message = 'Dữ liệu gửi lên không đúng định dạng JSON'
  } else if (err?.message) {
    message = err.message
    status = err.statusCode || err.status || 500
  }

  if (isDev && status >= 500) {
    // eslint-disable-next-line no-console
    console.error(err)
  }

  res.status(status).json({ message, code: status })
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}`,
    code: 404,
  })
}
