import { ApiError } from '../utils/ApiError.js'

// validate(schema, 'body' | 'query' | 'params')
export function validate(schema, source = 'body') {
  return function validateMiddleware(req, _res, next) {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      const issue = result.error.issues[0]
      const message = issue?.message || 'Dữ liệu không hợp lệ'
      return next(ApiError.badRequest(message))
    }
    req[source] = result.data
    return next()
  }
}
