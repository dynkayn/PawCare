import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate, validatePartial } from '../middlewares/validate.js'
import { requireAuth, requireAdmin } from '../middlewares/auth.js'
import { petSchema } from '../schemas/index.js'
import {
  listPets,
  createPet,
  updatePet,
  deletePet,
} from '../services/pet.service.js'

export const petRouter = Router()

petRouter.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await listPets(req.user.id))
  })
)

petRouter.post(
  '/',
  requireAuth,
  validate(petSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await createPet(req.user.id, req.body))
  })
)

petRouter.put(
  '/:id',
  requireAuth,
  validatePartial(petSchema),
  asyncHandler(async (req, res) => {
    res.json(await updatePet(req.user.id, req.params.id, req.body))
  })
)

petRouter.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await deletePet(req.user.id, req.params.id))
  })
)
