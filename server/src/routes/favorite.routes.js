import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { requireAuth } from '../middlewares/auth.js'
import { addFavorite, listFavorites, removeFavorite } from '../services/favorite.service.js'

export const favoriteRouter = Router()

// Luon thao tac tren danh sach cua chinh nguoi dang dang nhap
favoriteRouter.use(requireAuth)

favoriteRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await listFavorites(req.user.id))
  })
)

favoriteRouter.put(
  '/:productId',
  asyncHandler(async (req, res) => {
    res.json(await addFavorite(req.user.id, req.params.productId))
  })
)

favoriteRouter.delete(
  '/:productId',
  asyncHandler(async (req, res) => {
    res.json(await removeFavorite(req.user.id, req.params.productId))
  })
)
