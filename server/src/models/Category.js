import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const categorySchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `cat-${Math.random().toString(16).slice(2, 10)}` },
    name: { type: String, required: [true, 'Tên danh mục phải có ít nhất 2 ký tự'], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
  },
  schemaOptions
)

export const Category = mongoose.model('Category', categorySchema)
