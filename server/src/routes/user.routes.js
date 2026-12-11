import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth } from '../middlewares/auth.js'
import { updateProfileSchema, changePasswordSchema } from '../schemas/index.js'
import { changePassword, updateProfile } from '../services/auth.service.js'

export const userRouter = Router()

userRouter.put(
  '/me',
  requireAuth,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    res.json(await updateProfile(req.user.id, req.body))
  })
)

userRouter.put(
  '/me/password',
  requireAuth,
  validate(changePasswordSchema),
  asyncHandler(async (req, res) => {
    res.json(await changePassword(req.user.id, req.body))
  })
)
