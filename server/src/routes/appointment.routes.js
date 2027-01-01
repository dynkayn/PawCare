import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth, requirePermission } from '../middlewares/auth.js'
import {
  appointmentSchema,
  rescheduleSchema,
  appointmentStatusSchema,
} from '../schemas/index.js'
import {
  getAvailability,
  getAvailabilityDays,
  createAppointment,
  listMyAppointments,
  cancelAppointment,
  rescheduleAppointment,
  listAppointments,
  updateAppointmentStatus,
} from '../services/appointment.service.js'

export const appointmentRouter = Router()

appointmentRouter.get(
  '/availability',
  asyncHandler(async (req, res) => {
    res.json(await getAvailability(req.query))
  })
)

// Cong khai: khach chua dang nhap cung xem duoc ngay nao con cho
appointmentRouter.get(
  '/availability/days',
  asyncHandler(async (req, res) => {
    res.json(await getAvailabilityDays(req.query))
  })
)

appointmentRouter.post(
  '/',
  requireAuth,
  validate(appointmentSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await createAppointment(req.user.id, req.body))
  })
)

appointmentRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await listMyAppointments(req.user.id, req.query))
  })
)

appointmentRouter.put(
  '/:id/cancel',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await cancelAppointment(req.user.id, req.params.id))
  })
)

appointmentRouter.put(
  '/:id/reschedule',
  requireAuth,
  validate(rescheduleSchema),
  asyncHandler(async (req, res) => {
    res.json(await rescheduleAppointment(req.user.id, req.params.id, req.body))
  })
)

// Admin
appointmentRouter.get(
  '/',
  requireAuth,
  requirePermission('appointments'),
  asyncHandler(async (req, res) => {
    res.json(await listAppointments(req.query))
  })
)

appointmentRouter.put(
  '/:id/status',
  requireAuth,
  requirePermission('appointments'),
  validate(appointmentStatusSchema),
  asyncHandler(async (req, res) => {
    res.json(await updateAppointmentStatus(req.params.id, req.body))
  })
)
