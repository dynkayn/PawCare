import dotenv from 'dotenv'

dotenv.config()

function required(name, fallback) {
  const value = process.env[name] ?? fallback
  if (value === undefined || value === '') {
    throw new Error(`Thiếu biến môi trường bắt buộc: ${name}`)
  }
  return value
}

export const env = {
  port: Number(required('PORT', '5000')),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/pawcare'),
  jwtSecret: required('JWT_SECRET', 'pawcare_dev_secret'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
}

export const isDev = env.nodeEnv !== 'production'
export const TIMEZONE = 'Asia/Ho_Chi_Minh'
