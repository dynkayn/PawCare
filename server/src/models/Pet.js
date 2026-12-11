import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const petSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `pet-${Math.random().toString(16).slice(2, 10)}` },
    ownerId: { type: String, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Vui lòng nhập tên thú cưng'], trim: true },
    species: {
      type: String,
      enum: {
        values: ['dog', 'cat', 'other'],
        message: 'Vui lòng chọn loài thú cưng',
      },
      required: [true, 'Vui lòng chọn loài thú cưng'],
    },
    breed: { type: String, required: [true, 'Vui lòng nhập giống'], trim: true },
    birthDate: { type: String, required: [true, 'Vui lòng chọn ngày sinh'] },
    weight: {
      type: Number,
      required: true,
      min: [0.1, 'Cân nặng phải lớn hơn 0'],
      max: [100, 'Cân nặng tối đa 100 kg'],
    },
    note: { type: String, default: '' },
  },
  schemaOptions
)

export const Pet = mongoose.model('Pet', petSchema)
