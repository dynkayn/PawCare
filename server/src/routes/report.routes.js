import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { requireAuth, requireAdmin } from '../middlewares/auth.js'
import {
  getSummary,
  getRevenue,
  getByService,
  getTopProducts,
  getPeakHours,
  getLowStock,
  getTransactions,
} from '../services/report.service.js'

export const reportRouter = Router()

reportRouter.use(requireAuth, requireAdmin)

reportRouter.get(
  '/summary',
  asyncHandler(async (req, res) => {
    res.json(await getSummary(req.query))
  })
)

reportRouter.get(
  '/revenue',
  asyncHandler(async (req, res) => {
    res.json(await getRevenue(req.query))
  })
)


reportRouter.get(
  '/by-service',
  asyncHandler(async (req, res) => {
    res.json(await getByService(req.query))
  })
)

reportRouter.get(
  '/top-products',
  asyncHandler(async (req, res) => {
    res.json(await getTopProducts(req.query))
  })
)

reportRouter.get(
  '/peak-hours',
  asyncHandler(async (req, res) => {
    res.json(await getPeakHours(req.query))
  })
)

reportRouter.get(
  '/low-stock',
  asyncHandler(async (req, res) => {
    res.json(await getLowStock(req.query))
  })
)

reportRouter.get(
  '/transactions',
  asyncHandler(async (req, res) => {
    res.json(await getTransactions(req.query))
  })
)
