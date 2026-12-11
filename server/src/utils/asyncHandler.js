// Boc handler bat dong bo de loi tu dong roi vao errorHandler
export function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}
