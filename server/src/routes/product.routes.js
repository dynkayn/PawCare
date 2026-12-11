import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { requireAuth, requireAdmin } from '../middlewares/auth.js'
import { productSchema, categorySchema } from '../schemas/index.js'
import {
  listProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  hideProduct,
  toggleProduct,
} from '../services/product.service.js'
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../services/category.service.js'

export const productRouter = Router()

productRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await listProducts(req.query))
  })
)

productRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    res.json(await getProductBySlug(req.params.slug))
  })
)

productRouter.post(
  '/',
  requireAuth,
  requireAdmin,
  validate(productSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await createProduct(req.body))
  })
)

productRouter.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validate(productSchema.partial()),
  asyncHandler(async (req, res) => {
    res.json(await updateProduct(req.params.id, req.body))
  })
)

productRouter.patch(
  '/:id/toggle',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await toggleProduct(req.params.id, req.body))
  })
)

productRouter.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await hideProduct(req.params.id))
  })
)

export const categoryRouter = Router()

categoryRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await listCategories())
  })
)

categoryRouter.post(
  '/',
  requireAuth,
  requireAdmin,
  validate(categorySchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await createCategory(req.body))
  })
)

categoryRouter.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validate(categorySchema),
  asyncHandler(async (req, res) => {
    res.json(await updateCategory(req.params.id, req.body))
  })
)

categoryRouter.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await deleteCategory(req.params.id))
  })
)
