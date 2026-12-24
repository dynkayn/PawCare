import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import helmet from 'helmet'
import { env, isDev } from './config/env.js'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'
import { apiLimiter } from './middlewares/rateLimit.js'
import { apiRouter } from './routes/index.js'

export function createApp() {
  const app = express()

  // Bao mat header. CSP tat vi API chi tra JSON (khong render HTML),
  // va frontend chay o origin khac.
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  )

  // Can thiet khi chay sau reverse proxy (nginx, Railway, Render...) de
  // express-rate-limit doc dung IP nguoi dung qua X-Forwarded-For.
  app.set('trust proxy', 1)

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
  if (isDev && env.nodeEnv !== 'test') app.use(morgan('dev'))

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', name: 'PawCare API', time: new Date().toISOString() })
  })

  app.use('/api', apiLimiter, apiRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
