// Loi nghiep vu co kem HTTP status, dung thay cho throw new Error
export class ApiError extends Error {
  constructor(message, statusCode = 500) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
  }

  static badRequest(message) {
    return new ApiError(message, 400)
  }

  static unauthorized(message = 'Bạn cần đăng nhập để tiếp tục') {
    return new ApiError(message, 401)
  }

  static forbidden(message = 'Bạn không có quyền thực hiện thao tác này') {
    return new ApiError(message, 403)
  }

  static notFound(message = 'Không tìm thấy dữ liệu') {
    return new ApiError(message, 404)
  }

  static conflict(message) {
    return new ApiError(message, 409)
  }
}
