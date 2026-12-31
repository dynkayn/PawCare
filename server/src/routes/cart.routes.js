import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth } from '../middlewares/auth.js'
import { cartItemSchema, cartMergeSchema, cartQtySchema } from '../schemas/index.js'
import {
  addCartItem,
  clearCart,
  getCart,
  mergeCart,
  removeCartItems,
  setCartItem,
} from '../services/cart.service.js'

export const cartRouter = Router()

// Luon thao tac tren gio cua chinh nguoi dang dang nhap
cartRouter.use(requireAuth)

cartRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await getCart(req.user.id))
  })
)

cartRouter.post(
  '/items',
  validate(cartItemSchema),
  asyncHandler(async (req, res) => {
    res.json(await addCartItem(req.user.id, req.body))
  })
)

cartRouter.post(
  '/merge',
  validate(cartMergeSchema),
  asyncHandler(async (req, res) => {
    res.json(await mergeCart(req.user.id, req.body))
  })
)

cartRouter.put(
  '/items/:productId',
  validate(cartQtySchema),
  asyncHandler(async (req, res) => {
    res.json(await setCartItem(req.user.id, req.params.productId, req.body))
  })
)

cartRouter.delete(
  '/items/:productId',
  asyncHandler(async (req, res) => {
    res.json(await removeCartItems(req.user.id, [req.params.productId]))
  })
)

cartRouter.delete(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await clearCart(req.user.id))
  })
)
