import { Router } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { listNews, getNews } from '../services/news.service.js'

export const newsRouter = Router()

newsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await listNews(req.query))
  })
)

newsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await getNews(req.params.id))
  })
)
