// Gioi han so ban ghi moi trang de khong ai lay ca CSDL trong 1 request
// (giao dien dung toi da 100)
export const MAX_PAGE_SIZE = 100

// Chuan hoa so trang / kich thuoc trang tu query
export function toPage(page) {
  return Math.max(1, Math.floor(Number(page)) || 1)
}

export function toPageSize(pageSize, defaultSize = 20) {
  return Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(Number(pageSize)) || defaultSize))
}

// Chuan hoa ket qua danh sach: { items, total, page, pageSize }
export function paginate(array, page = 1, pageSize = 20) {
  const p = toPage(page)
  const size = toPageSize(pageSize, 20)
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
    page: toPage(query.page),
    pageSize: toPageSize(query.pageSize, defaultPageSize),
  }
}
