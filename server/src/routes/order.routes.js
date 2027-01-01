import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth, requirePermission } from '../middlewares/auth.js'
import { hasPermission } from '../config/permissions.js'
import { orderSchema, orderStatusSchema } from '../schemas/index.js'
import {
  createOrder,
  listMyOrders,
  cancelOrder,
  reportTransfer,
  confirmPayment,
  listOrders,
  updateOrderStatus,
  getOrderDetail,
} from '../services/order.service.js'

export const orderRouter = Router()

orderRouter.post(
  '/',
  requireAuth,
  validate(orderSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await createOrder(req.user.id, req.body))
  })
)

orderRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await listMyOrders(req.user.id, req.query))
  })
)

orderRouter.put(
  '/:id/cancel',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await cancelOrder(req.user.id, req.params.id))
  })
)

orderRouter.put(
  '/:id/report-transfer',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await reportTransfer(req.user.id, req.params.id))
  })
)

orderRouter.put(
  '/:id/confirm-payment',
  requireAuth,
  requirePermission('orders'),
  asyncHandler(async (req, res) => {
    res.json(await confirmPayment(req.params.id))
  })
)

orderRouter.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await getOrderDetail(req.params.id, req.user.id, hasPermission(req.user, 'orders')))
  })
)

// Admin
orderRouter.get(
  '/',
  requireAuth,
  requirePermission('orders'),
  asyncHandler(async (req, res) => {
    res.json(await listOrders(req.query))
  })
)

orderRouter.put(
  '/:id/status',
  requireAuth,
  requirePermission('orders'),
  validate(orderStatusSchema),
  asyncHandler(async (req, res) => {
    res.json(await updateOrderStatus(req.params.id, req.body))
  })
)
