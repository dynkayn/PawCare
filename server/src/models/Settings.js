import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const settingsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'settings' },
    storeName: { type: String, default: 'PawCare' },
    address: {
      type: String,
      default: '123 Nguyễn Văn Linh, Phường 7, Quận 5, TP. Hồ Chí Minh',
    },
    phone: { type: String, default: '0909 123 456' },
    email: { type: String, default: 'contact@pawcare.vn' },
    openTime: { type: String, default: '08:00' },
    closeTime: { type: String, default: '20:00' },
    capacity: { type: Number, default: 3, min: [1, 'Số chỗ làm việc tối thiểu là 1'] },
    bankBin: { type: String },
    bankAccount: { type: String },
    bankHolder: { type: String },
    slotStep: { type: Number, default: 30, min: [15, 'Độ dài khung giờ tối thiểu 15 phút'] },
  },
  schemaOptions
)

export const Settings = mongoose.model('Settings', settingsSchema)
