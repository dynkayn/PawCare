// Phan quyen theo vai tro, giong server/src/config/permissions.js.
// Giao dien chi an/hien menu va trang; backend moi la noi chan that su.
//
//   admin    : toan quyen
//   staff    : nhan vien cua hang, chi lam cac phan trong STAFF_PERMISSIONS
//   customer : khach hang, khong vao duoc trang quan tri

export const ROLE_LABELS = {
  admin: 'Quản trị viên',
  staff: 'Nhân viên',
  customer: 'Khách hàng',
}

export const PERMISSIONS = {
  appointments: 'Xem và cập nhật lịch hẹn',
  orders: 'Xem và cập nhật đơn hàng',
  customers: 'Xem thông tin khách hàng',
  contacts: 'Xem và xử lý yêu cầu tư vấn',
}

export const STAFF_PERMISSIONS = ['appointments', 'orders', 'customers', 'contacts']

// Vao duoc khu quan tri (admin hoac nhan vien)
export function isBackoffice(user) {
  return user?.role === 'admin' || user?.role === 'staff'
}

// permission = 'admin' nghia la chi quan tri vien
export function hasPermission(user, permission) {
  if (!user) return false
  if (user.role === 'admin') return true
  if (user.role === 'staff') return permission !== 'admin' && STAFF_PERMISSIONS.includes(permission)
  return false
}
