// Phan quyen theo vai tro. Sua danh sach STAFF_PERMISSIONS de doi viec nhan vien duoc lam.
// Giu giong client/src/utils/permissions.js de giao dien an/hien dung menu.
//
//   admin    : toan quyen
//   staff    : nhan vien cua hang, chi lam cac phan trong STAFF_PERMISSIONS
//   customer : khach hang, khong vao duoc trang quan tri

export const ROLES = ['admin', 'staff', 'customer']

export const PERMISSIONS = {
  appointments: 'Xem và cập nhật lịch hẹn',
  orders: 'Xem và cập nhật đơn hàng',
  customers: 'Xem thông tin khách hàng',
  contacts: 'Xem và xử lý yêu cầu tư vấn',
}

export const STAFF_PERMISSIONS = ['appointments', 'orders', 'customers', 'contacts']

export function hasPermission(user, permission) {
  if (!user) return false
  if (user.role === 'admin') return true
  if (user.role === 'staff') return STAFF_PERMISSIONS.includes(permission)
  return false
}
