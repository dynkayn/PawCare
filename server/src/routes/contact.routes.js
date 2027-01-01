import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth, requireAdmin, requirePermission } from '../middlewares/auth.js'
import { contactRequestSchema, contactStatusSchema, newsletterSchema } from '../schemas/index.js'
import { publicFormLimiter } from '../middlewares/rateLimit.js'
import {
  createContactRequest,
  listContactRequests,
  updateContactStatus,
  deleteContactRequest,
  subscribeNewsletter,
  listSubscribers,
  unsubscribeNewsletter,
} from '../services/contact.service.js'

// ---------------------------------------------------------------------------
// Public: khach vang lai gui lien he / dang ky nhan tin
// ---------------------------------------------------------------------------
export const contactRouter = Router()

contactRouter.post(
  '/',
  publicFormLimiter,
  validate(contactRequestSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await createContactRequest(req.body, { source: 'website' }))
  })
)

export const newsletterRouter = Router()

newsletterRouter.post(
  '/',
  publicFormLimiter,
  validate(newsletterSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await subscribeNewsletter(req.body))
  })
)

// ---------------------------------------------------------------------------
// Admin: quan ly yeu cau tu van + danh sach dang ky
// ---------------------------------------------------------------------------
export const adminContactRouter = Router()

adminContactRouter.get(
  '/',
  requireAuth,
  requirePermission('contacts'),
  asyncHandler(async (req, res) => {
    res.json(await listContactRequests(req.query))
  })
)

adminContactRouter.put(
  '/:id',
  requireAuth,
  requirePermission('contacts'),
  validate(contactStatusSchema),
  asyncHandler(async (req, res) => {
    res.json(await updateContactStatus(req.params.id, req.body))
  })
)

adminContactRouter.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await deleteContactRequest(req.params.id))
  })
)

export const adminNewsletterRouter = Router()

adminNewsletterRouter.get(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await listSubscribers(req.query))
  })
)

adminNewsletterRouter.put(
  '/:id/unsubscribe',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await unsubscribeNewsletter(req.params.id))
  })
)
