import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const newsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `news-${Math.random().toString(16).slice(2, 10)}` },
    title: { type: String, required: true },
    excerpt: { type: String, default: '' },
    image: { type: String, default: '' },
    // Noi dung bai viet, moi dong la mot khoi (## tieu de, - gach dau dong, !/anh, |bang|)
    content: { type: String, default: '' },
    type: {
      type: String,
      enum: ['promotion', 'tip', 'service', 'company'],
      default: 'tip',
    },
    publishedAt: { type: Date, default: Date.now },
  },
  schemaOptions
)

export const News = mongoose.model('News', newsSchema)
