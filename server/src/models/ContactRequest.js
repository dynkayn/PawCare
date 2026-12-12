import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

// Yeu cau tu van tu form "Lien he nhanh" tren trang chu va trang Lien he.
// Khong gan userId: khach vang lai cung gui duoc.
const contactRequestSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `ct-${Math.random().toString(16).slice(2, 10)}` },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    // new: chua xu ly | done: da lien he xong
    status: { type: String, enum: ['new', 'done'], default: 'new' },
    // Luu lai dia chi IP / user-agent de chan spam ve sau neu can
    source: { type: String, default: 'website' },
    note: { type: String, default: '' },
    handledAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  schemaOptions
)

contactRequestSchema.index({ status: 1, createdAt: -1 })

export const ContactRequest = mongoose.model('ContactRequest', contactRequestSchema)
