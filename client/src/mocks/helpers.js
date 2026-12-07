// Lop gia lap API: co do tre ngau nhien de thay trang thai dang tai
export function delay(min = 300, max = 700) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function ok(data) {
  return { data, message: 'Thành công', code: 200 }
}

export function fail(message, code = 400) {
  const error = new Error(message)
  error.code = code
  error.response = { data: { message, code } }
  throw error
}

export function paginate(items, page = 1, pageSize = 12) {
  const safePage = Math.max(1, Number(page) || 1)
  const safeSize = Math.max(1, Number(pageSize) || 12)
  const start = (safePage - 1) * safeSize
  return {
    items: items.slice(start, start + safeSize),
    total: items.length,
    page: safePage,
    pageSize: safeSize,
  }
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
