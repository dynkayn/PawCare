import { User } from '../models/User.js'
import { Pet } from '../models/Pet.js'
import { Appointment } from '../models/Appointment.js'
import { Order } from '../models/Order.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'

// Chi tra ve cac truong an toan cua user (khong bao gio co password)
export function publicUser(user) {
  return {
    id: idOf(user),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  }
}

// Kiem tra quyen so huu: admin duoc xem tat ca
export function assertOwnership(doc, userId) {
  if (String(doc.userId || doc.ownerId) !== String(userId)) {
    throw ApiError.notFound('Không tìm thấy dữ liệu')
  }
}

export async function customerCounts(userIds) {
  const ids = userIds.map(String)
  const [petCounts, appointmentCounts, orderCounts] = await Promise.all([
    Pet.aggregate([{ $match: { ownerId: { $in: ids } } }, { $group: { _id: '$ownerId', n: { $sum: 1 } } }]),
    Appointment.aggregate([
      { $match: { userId: { $in: ids } } },
      { $group: { _id: '$userId', n: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { userId: { $in: ids } } },
      { $group: { _id: '$userId', n: { $sum: 1 } } },
    ]),
  ])
  const toMap = (rows) => new Map(rows.map((r) => [String(r._id), r.n]))
  return {
    pets: toMap(petCounts),
    appointments: toMap(appointmentCounts),
    orders: toMap(orderCounts),
  }
}

export { User }
