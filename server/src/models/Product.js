import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const imageSchema = new mongoose.Schema({ url: String }, { _id: false })

const productSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `prd-${Math.random().toString(16).slice(2, 10)}` },
    name: { type: String, required: [true, 'Tên sản phẩm phải có ít nhất 2 ký tự'], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    categoryId: { type: String, ref: 'Category', required: true, index: true },
    subcategory: { type: String, default: '' },
    petType: { type: String, enum: ['dog', 'cat', 'other', 'both'], default: 'other' },
    brand: { type: String, default: '' },
    price: { type: Number, required: true, min: [0, 'Giá phải lớn hơn 0'] },
    salePrice: { type: Number, default: null },
    stock: { type: Number, default: 0, min: [0, 'Tồn kho không được âm'] },
    images: { type: [imageSchema], default: [] },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  schemaOptions
)

export const Product = mongoose.model('Product', productSchema)
