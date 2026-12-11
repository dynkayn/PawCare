// Chuan hoa ket qua danh sach: { items, total, page, pageSize }
export function paginate(array, page = 1, pageSize = 20) {
  const p = Math.max(1, Number(page) || 1)
  const size = Math.max(1, Number(pageSize) || 20)
  const total = array.length
  const start = (p - 1) * size
  return {
    items: array.slice(start, start + size),
    total,
    page: p,
    pageSize: size,
  }
}

export function parsePagination(query = {}, defaultPageSize = 20) {
  return {
    page: Math.max(1, Number(query.page) || 1),
    pageSize: Math.max(1, Number(query.pageSize) || defaultPageSize),
  }
}
