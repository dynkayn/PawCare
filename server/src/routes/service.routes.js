import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth, requireAdmin } from '../middlewares/auth.js'
import { serviceSchema, settingsSchema } from '../schemas/index.js'
import {
  listServices,
  getService,
  createService,
  updateService,
  toggleService,
} from '../services/service.service.js'
import { getSettings, updateSettings } from '../services/settings.service.js'

export const serviceRouter = Router()

serviceRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await listServices(req.query))
  })
)

serviceRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await getService(req.params.id))
  })
)

serviceRouter.post(
  '/',
  requireAuth,
  requireAdmin,
  validate(serviceSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await createService(req.body))
  })
)

serviceRouter.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validate(serviceSchema.partial()),
  asyncHandler(async (req, res) => {
    res.json(await updateService(req.params.id, req.body))
  })
)

serviceRouter.patch(
  '/:id/toggle',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await toggleService(req.params.id))
  })
)

export const settingsRouter = Router()

settingsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await getSettings())
  })
)

settingsRouter.put(
  '/',
  requireAuth,
  requireAdmin,
  validate(settingsSchema.partial()),
  asyncHandler(async (req, res) => {
    res.json(await updateSettings(req.body))
  })
)
