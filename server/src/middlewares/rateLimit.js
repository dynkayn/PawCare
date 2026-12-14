import { rateLimit } from 'express-rate-limit'

// Gioi han so lan goi API theo IP.
// Dung chung mot kho dem trong RAM: du cho 1 instance, neu scale ngang thi
// can doi sang store Redis.

// 1) Gioi han chung cho toan bo /api - chan scraping / DoS nhe
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút.',
    code: 429,
  },
})

// 2) Chat luong cho dang nhap / dang ky - chan brute-force mat khau
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  // Dang nhap thanh cong / that bai deu tinh, nhung chi dem khi goi that bai
  // de khong phat nham nguoi dung binh thuong.
  skipSuccessfulRequests: true,
  message: {
    message: 'Bạn đã thử quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.',
    code: 429,
  },
})

// 3) Chat hon cho cac form cong khai (lien he, newsletter) - chan spam
export const publicFormLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau 1 giờ.',
    code: 429,
  },
})
