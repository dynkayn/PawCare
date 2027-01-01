import { ApiError } from '../utils/ApiError.js'

// Zod 4 van dien gia tri mac dinh cho truong khong gui len, ke ca voi schema.partial().
// Khi cap nhat mot phan phai bo cac truong do, neu khong se ghi de mat du lieu cu.
function onlySent(data, input) {
  return Object.fromEntries(Object.entries(data).filter(([key]) => Object.hasOwn(input ?? {}, key)))
}

// validate(schema, 'body' | 'query' | 'params')
export function validate(schema, source = 'body', { partial = false } = {}) {
  return function validateMiddleware(req, _res, next) {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      const issue = result.error.issues[0]
      const message = issue?.message || 'Dữ liệu không hợp lệ'
      return next(ApiError.badRequest(message))
    }
    req[source] = partial ? onlySent(result.data, req[source]) : result.data
    return next()
  }
}

export const validatePartial = (schema) => validate(schema.partial(), 'body', { partial: true })
