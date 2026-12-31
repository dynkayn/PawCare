import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, ref: 'Product' },
    name: String,
    price: Number,
    qty: Number,
  },
  { _id: false }
)

const orderSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `ord-${Math.random().toString(16).slice(2, 10)}` },
    userId: { type: String, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], default: [] },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'shipping', 'completed', 'cancelled'],
      default: 'pending',
    },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    name: { type: String, required: true },
    note: { type: String, default: '' },
    paymentMethod: { type: String, enum: ['cod', 'bank_transfer'], default: 'cod' },
    // Khach bam "Toi da chuyen khoan"; tien chi tinh la da nhan khi admin xac nhan
    transferReportedAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    createdAt: { type: Date, default: Date.now },
  },
  schemaOptions
)

export const Order = mongoose.model('Order', orderSchema)
