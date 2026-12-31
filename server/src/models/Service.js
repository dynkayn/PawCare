import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const priceTierSchema = new mongoose.Schema(
  {
    minKg: { type: Number, required: true, min: 0 },
    maxKg: { type: Number, default: null },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const serviceSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `srv-${Math.random().toString(16).slice(2, 10)}` },
    name: { type: String, required: [true, 'Tên dịch vụ phải có ít nhất 2 ký tự'], trim: true },
    type: {
      type: String,
      enum: {
        values: ['grooming', 'checkup', 'vaccine', 'boarding'],
        message: 'Vui lòng chọn loại dịch vụ',
      },
      required: [true, 'Vui lòng chọn loại dịch vụ'],
    },
    description: {
      type: String,
      required: [true, 'Mô tả phải có ít nhất 10 ký tự'],
    },
    duration: {
      type: Number,
      required: true,
      min: [1, 'Thời lượng phải lớn hơn 0'],
    },
    image: {
      type: String,
      default: 'https://placehold.co/600x400/orange/white?text=Dich+vu',
    },
    // Anh phu hien o trang chi tiet
    gallery: { type: [String], default: [] },
    // Thong tin ro rang cho khach: phu hop voi ai, gom gi, quy trinh, luu y
    suitableFor: { type: String, default: '' },
    includes: { type: [String], default: [] },
    steps: { type: [String], default: [] },
    notes: { type: [String], default: [] },
    priceTiers: {
      type: [priceTierSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'Cần ít nhất một khoảng cân nặng',
      },
    },
    isActive: { type: Boolean, default: true },
  },
  schemaOptions
)

export const Service = mongoose.model('Service', serviceSchema)
