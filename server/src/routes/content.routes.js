import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth, requireAdmin, optionalAuth } from '../middlewares/auth.js'
import { chatSchema } from '../schemas/index.js'
import { getHomeContent, updateHomeContent } from '../services/homeContent.service.js'
import { sendMessage } from '../services/chat.service.js'

export const homeContentRouter = Router()

homeContentRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await getHomeContent())
  })
)

homeContentRouter.put(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await updateHomeContent(req.body))
  })
)

export const chatRouter = Router()

chatRouter.post(
  '/',
  optionalAuth,
  validate(chatSchema),
  asyncHandler(async (req, res) => {
    res.json(await sendMessage(req.body, req.user))
  })
)
