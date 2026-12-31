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

  // Email (SMTP). Mac dinh la che do "json transport": khong gui that,
  // chi log ra console de dev xem truoc noi dung mail.
  mail: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'PawCare <no-reply@pawcare.vn>',
    // Ghi de email nguoi nhan khi test - tranh gui nham cho khach that
    overrideTo: process.env.MAIL_OVERRIDE_TO || '',
    // 'log' = chi log, 'smtp' = gui that qua SMTP
    driver: process.env.MAIL_DRIVER || (process.env.SMTP_HOST ? 'smtp' : 'log'),
  },

  // Tai khoan nhan chuyen khoan mac dinh. Admin doi duoc o trang Cai dat; de trong thi chi nhan COD
  bank: {
    bin: process.env.BANK_BIN || '970407',
    account: process.env.BANK_ACCOUNT || '',
    holder: process.env.BANK_HOLDER || '',
  },

  // Dia chi frontend de tao link trong email
  clientUrl: process.env.CLIENT_URL || process.env.CORS_ORIGIN || 'http://localhost:5173',
}

export const isDev = env.nodeEnv !== 'production'
export const TIMEZONE = 'Asia/Ho_Chi_Minh'
