import mongoose from 'mongoose'

// Moi tai khoan mot danh sach yeu thich, _id chinh la id nguoi dung
const favoriteSchema = new mongoose.Schema(
  {
    _id: { type: String, ref: 'User' },
    productIds: { type: [String], default: [] },
  },
  { timestamps: true }
)

export const Favorite = mongoose.model('Favorite', favoriteSchema)
