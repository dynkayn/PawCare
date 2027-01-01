import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate, validatePartial } from '../middlewares/validate.js'
import { requireAuth, requireAdmin, optionalAuth, isAdmin } from '../middlewares/auth.js'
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
  optionalAuth,
  asyncHandler(async (req, res) => {
    const includeHidden = isAdmin(req) && req.query.includeHidden === 'true'
    res.json(await listServices({ ...req.query, includeHidden }))
  })
)

serviceRouter.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req, res) => {
    res.json(await getService(req.params.id, { includeHidden: isAdmin(req) }))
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
  validatePartial(serviceSchema),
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
  validatePartial(settingsSchema),
  asyncHandler(async (req, res) => {
    res.json(await updateSettings(req.body))
  })
)
