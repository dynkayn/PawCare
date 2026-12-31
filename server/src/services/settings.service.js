import { env } from '../config/env.js'
import { Settings } from '../models/Settings.js'
import { ApiError } from '../utils/ApiError.js'

export const DEFAULT_SETTINGS = {
  storeName: 'PawCare',
  address: '123 Nguyễn Văn Linh, Phường 7, Quận 5, TP. Hồ Chí Minh',
  phone: '0909 123 456',
  email: 'contact@pawcare.vn',
  openTime: '08:00',
  closeTime: '20:00',
  capacity: 3,
  slotStep: 30,
  // Tai khoan nhan chuyen khoan (de trong so tai khoan thi tat cach thanh toan nay)
  bankBin: env.bank.bin,
  bankAccount: env.bank.account,
  bankHolder: env.bank.holder,
}

function serialize(doc) {
  const s = doc ? (typeof doc.toObject === 'function' ? doc.toObject() : doc) : {}
  return {
    storeName: s.storeName ?? DEFAULT_SETTINGS.storeName,
    address: s.address ?? DEFAULT_SETTINGS.address,
    phone: s.phone ?? DEFAULT_SETTINGS.phone,
    email: s.email ?? DEFAULT_SETTINGS.email,
    openTime: s.openTime ?? DEFAULT_SETTINGS.openTime,
    closeTime: s.closeTime ?? DEFAULT_SETTINGS.closeTime,
    capacity: s.capacity ?? DEFAULT_SETTINGS.capacity,
    slotStep: s.slotStep ?? DEFAULT_SETTINGS.slotStep,
    bankBin: s.bankBin ?? DEFAULT_SETTINGS.bankBin,
    bankAccount: s.bankAccount ?? DEFAULT_SETTINGS.bankAccount,
    bankHolder: s.bankHolder ?? DEFAULT_SETTINGS.bankHolder,
  }
}

// Luon tra ve day du cac truong, ke ca khi collection rong
export async function getSettings() {
  const doc = await Settings.findById('settings')
  return serialize(doc)
}

export async function updateSettings(payload) {
  const current = await getSettings()
  const next = { ...current, ...payload }
  if (next.openTime >= next.closeTime) {
    throw ApiError.badRequest('Giờ mở cửa phải trước giờ đóng cửa')
  }
  if (next.bankAccount && !next.bankHolder) {
    throw ApiError.badRequest('Vui lòng nhập tên chủ tài khoản')
  }
  const doc = await Settings.findByIdAndUpdate(
    'settings',
    { $set: next },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  )
  return serialize(doc)
}
