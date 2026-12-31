import mongoose from 'mongoose'

const cartItemSchema = new mongoose.Schema(
  {
    productId: { type: String, ref: 'Product', required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
)

// Moi tai khoan mot gio, _id chinh la id nguoi dung.
// Chi luu ma san pham va so luong; ten, gia, ton kho luon lay moi tu Product.
const cartSchema = new mongoose.Schema(
  {
    _id: { type: String, ref: 'User' },
    items: { type: [cartItemSchema], default: [] },
    // Ma lan gop gio gan nhat, de gui lai cung mot lan gop thi khong bi cong doi
    lastMergeId: { type: String, default: '' },
  },
  // optimisticConcurrency: hai thiet bi sua gio cung luc thi khong ghi de len nhau
  { timestamps: true, optimisticConcurrency: true }
)

export const Cart = mongoose.model('Cart', cartSchema)
