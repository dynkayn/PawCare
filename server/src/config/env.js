import dotenv from 'dotenv'

dotenv.config()

function required(name, fallback) {
  const value = process.env[name] ?? fallback
  if (value === undefined || value === '') {
    throw new Error(`Thiếu biến môi trường bắt buộc: ${name}`)
  }
  return value
}

// Khong khai bao NODE_ENV thi coi nhu chay that, de khong vo tinh mo cac tinh nang danh cho phat trien
const nodeEnv = process.env.NODE_ENV || 'production'
export const isDev = nodeEnv === 'development' || nodeEnv === 'test'

const DEV_SECRET = 'pawcare_dev_secret'
const PUBLIC_SECRETS = [DEV_SECRET, 'thay_bang_chuoi_bi_mat_khong_bao_lo']

function jwtSecret() {
  if (isDev) return required('JWT_SECRET', DEV_SECRET)
  const value = required('JWT_SECRET')
  if (PUBLIC_SECRETS.includes(value) || value.length < 32) {
    throw new Error('JWT_SECRET khi chạy thật phải là chuỗi bí mật riêng, dài ít nhất 32 ký tự')
  }
  return value
}

export const env = {
  port: Number(required('PORT', '5000')),
  nodeEnv,
  mongoUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/pawcare'),
  jwtSecret: jwtSecret(),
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

  // Tro ly AI (NVIDIA). De trong NVIDIA_API_KEY thi chatbot chi tra loi theo luat
  ai: {
    apiKey: (process.env.NVIDIA_API_KEY || '').trim(),
    model: process.env.NVIDIA_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b',
    fallbackModel: process.env.NVIDIA_FALLBACK_MODEL || 'qwen/qwen4-35b-a3b',
  },

  // Dia chi frontend de tao link trong email
  clientUrl: process.env.CLIENT_URL || process.env.CORS_ORIGIN || 'http://localhost:5173',
}

export const TIMEZONE = 'Asia/Ho_Chi_Minh'
