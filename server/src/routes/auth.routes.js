import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth } from '../middlewares/auth.js'
import { authLimiter } from '../middlewares/rateLimit.js'
import { registerSchema, loginSchema } from '../schemas/index.js'
import { publicUser } from '../services/user.service.js'
import { register, login } from '../services/auth.service.js'

export const authRouter = Router()

authRouter.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await register(req.body))
  })
)

authRouter.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    res.json(await login(req.body))
  })
)

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(publicUser(req.user))
  })
)
