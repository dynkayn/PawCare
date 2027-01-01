import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { requireAuth, requireAdmin, requirePermission } from '../middlewares/auth.js'
import { seedAll } from '../seed/index.js'
import { isDev } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'
import { User } from '../models/User.js'
import { Pet } from '../models/Pet.js'
import { Appointment } from '../models/Appointment.js'
import { Order } from '../models/Order.js'
import { idOf } from '../utils/ids.js'
import { validate } from '../middlewares/validate.js'
import { resetPasswordSchema, staffSchema } from '../schemas/index.js'
import { listStaff, createStaff, resetStaffPassword, deleteStaff } from '../services/staff.service.js'
import { resetCustomerPassword } from '../services/auth.service.js'
import { customerCounts } from '../services/user.service.js'
import { serializePet } from '../services/pet.service.js'
import { serializeAppointment } from '../services/appointment.service.js'
import { vnRegex } from '../utils/vnSearch.js'
import { toPage, toPageSize } from '../utils/paginate.js'

export const adminRouter = Router()

adminRouter.post(
  '/reset-sample-data',
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    if (!isDev) {
      throw ApiError.badRequest('Chỉ được đặt lại dữ liệu mẫu trong môi trường phát triển')
    }
    await seedAll()
    res.json({ message: 'Đã đặt lại dữ liệu mẫu' })
  })
)

// Danh sach khach hang (chi role customer)
adminRouter.get(
  '/users',
  requireAuth,
  requirePermission('customers'),
  asyncHandler(async (req, res) => {
    const { search, page = 1, pageSize = 10 } = req.query
    const match = { role: 'customer' }
    if (search) {
      const rx = vnRegex(search)
      match.$or = [{ name: rx }, { email: rx }]
    }
    const p = toPage(page)
    const size = toPageSize(pageSize, 10)

    const [users, total] = await Promise.all([
      User.find(match).sort({ createdAt: -1 }).skip((p - 1) * size).limit(size),
      User.countDocuments(match),
    ])
    const counts = await customerCounts(users.map((u) => idOf(u)))

    return res.json({
      items: users.map((u) => {        const id = idOf(u)
        return {
          id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          createdAt: u.createdAt,
          petCount: counts.pets.get(id) || 0,
          appointmentCount: counts.appointments.get(id) || 0,
          orderCount: counts.orders.get(id) || 0,
        }
      }),
      total,
      page: p,
      pageSize: size,
    })
  })
)

// Chi tiet khach hang kem pets/appointments/orders
adminRouter.get(
  '/users/:id',
  requireAuth,
  requirePermission('customers'),
  asyncHandler(async (req, res) => {
    // Chi mo ho so khach hang, khong lo tai khoan quan tri / nhan vien
    const user = await User.findOne({ _id: req.params.id, role: 'customer' })
    if (!user) throw ApiError.notFound('Không tìm thấy khách hàng')

    const userId = idOf(user)
    const [pets, appointments, orders] = await Promise.all([
      Pet.find({ ownerId: userId }),
      Appointment.find({ userId }).sort({ startTime: -1 }),
      Order.find({ userId }).sort({ createdAt: -1 }),
    ])

    res.json({
      id: userId,
      name: user.name,
      email: user.email,
      phone: user.phone,
      createdAt: user.createdAt,
      pets: pets.map(serializePet),
      appointments: appointments.map((a) => serializeAppointment(a)),
      orders: orders.map((o) => ({
        id: idOf(o),
        totalPrice: o.totalPrice,
        status: o.status,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt,
        items: o.items,
      })),
    })
  })
)

// Khach quen mat khau goi cho shop, admin dat mat khau moi
adminRouter.put(
  '/users/:id/password',
  requireAuth,
  requireAdmin,
  validate(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    res.json(await resetCustomerPassword(req.params.id, req.body))
  })
)

// ---------------------------------------------------------------------------
// Nhan vien cua hang: chi admin tao, doi mat khau, xoa
// ---------------------------------------------------------------------------
adminRouter.get(
  '/staff',
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    res.json(await listStaff())
  })
)

adminRouter.post(
  '/staff',
  requireAuth,
  requireAdmin,
  validate(staffSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await createStaff(req.body))
  })
)

adminRouter.put(
  '/staff/:id/password',
  requireAuth,
  requireAdmin,
  validate(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    res.json(await resetStaffPassword(req.params.id, req.body))
  })
)

adminRouter.delete(
  '/staff/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await deleteStaff(req.params.id))
  })
)
