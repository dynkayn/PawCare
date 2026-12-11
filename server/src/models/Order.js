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
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    createdAt: { type: Date, default: Date.now },
  },
  schemaOptions
)

export const Order = mongoose.model('Order', orderSchema)
