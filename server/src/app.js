import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { env, isDev } from './config/env.js'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'
import { apiRouter } from './routes/index.js'

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  )

  app.use(express.json({ limit: '10mb' }))
  app.use(express.urlencoded({ extended: true }))
  if (isDev) app.use(morgan('dev'))

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', name: 'PawCare API', time: new Date().toISOString() })
  })

  app.use('/api', apiRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
