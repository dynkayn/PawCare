import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { schemaOptions } from '../utils/ids.js'

const userSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `usr-${Math.random().toString(16).slice(2, 10)}` },
    name: { type: String, required: [true, 'Họ tên phải có ít nhất 2 ký tự'], trim: true },
    email: {
      type: String,
      required: [true, 'Email không hợp lệ'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: [true, 'Số điện thoại không hợp lệ'], trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'staff', 'customer'], default: 'customer' },
    createdAt: { type: Date, default: Date.now },
  },
  schemaOptions
)

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 10)
  return next()
})

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password)
}

export const User = mongoose.model('User', userSchema)
