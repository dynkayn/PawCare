import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

// Email dang ky nhan tin khuyen mai o footer.
const newsletterSubscriberSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `nl-${Math.random().toString(16).slice(2, 10)}` },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // active: dang nhan tin | unsubscribed: da huy
    status: { type: String, enum: ['active', 'unsubscribed'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
    unsubscribedAt: { type: Date, default: null },
  },
  schemaOptions
)

export const NewsletterSubscriber = mongoose.model(
  'NewsletterSubscriber',
  newsletterSubscriberSchema
)
