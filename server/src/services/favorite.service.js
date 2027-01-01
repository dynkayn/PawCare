import { Favorite } from '../models/Favorite.js'
import { Product } from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import { serializeProduct } from './product.service.js'

const MAX_FAVORITES = 200

// San pham da an khong hien, nhung van giu trong danh sach de khi ban lai thi xuat hien
export async function listFavorites(userId) {
  const favorite = await Favorite.findById(String(userId))
  const ids = favorite?.productIds || []
  const products = await Product.find({ _id: { $in: ids }, isActive: { $ne: false } })
  const byId = new Map(products.map((p) => [idOf(p), p]))
  // Moi them nam truoc
  return { items: [...ids].reverse().filter((id) => byId.has(id)).map((id) => serializeProduct(byId.get(id))) }
}

export async function addFavorite(userId, productId) {
  const product = await Product.findById(productId)
  if (!product || product.isActive === false) {
    throw ApiError.notFound('Sản phẩm không tồn tại hoặc đã ngừng bán')
  }
  const favorite = await Favorite.findById(String(userId))
  if (favorite && !favorite.productIds.includes(productId) && favorite.productIds.length >= MAX_FAVORITES) {
    throw ApiError.badRequest(`Chỉ lưu tối đa ${MAX_FAVORITES} sản phẩm yêu thích`)
  }
  await Favorite.updateOne({ _id: String(userId) }, { $addToSet: { productIds: productId } }, { upsert: true })
  return listFavorites(userId)
}

export async function removeFavorite(userId, productId) {
  await Favorite.updateOne({ _id: String(userId) }, { $pull: { productIds: productId } })
  return listFavorites(userId)
}
