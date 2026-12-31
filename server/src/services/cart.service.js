import { Cart } from '../models/Cart.js'
import { Product } from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import { serializeProduct } from './product.service.js'

const MAX_LINES = 100
const MAX_RETRY = 5

// Doi chieu gio voi san pham hien tai: bo hang da an / het hang, giam so luong vuot ton kho.
// `notices` la loi nhan cho khach biet vi sao gio thay doi.
async function matchWithStock(items) {
  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } })
  const byId = new Map(products.map((p) => [idOf(p), p]))
  const lines = []
  const notices = []
  for (const { productId, qty } of items) {
    const product = byId.get(productId)
    if (!product || product.isActive === false) {
      notices.push(`${product ? `"${product.name}"` : 'Một sản phẩm'} đã ngừng bán nên được bỏ khỏi giỏ hàng`)
    } else if (product.stock <= 0) {
      notices.push(`"${product.name}" đã hết hàng nên được bỏ khỏi giỏ hàng`)
    } else {
      if (qty > product.stock) {
        notices.push(`"${product.name}" chỉ còn ${product.stock} sản phẩm, giỏ hàng đã được cập nhật`)
      }
      lines.push({ product: serializeProduct(product), qty: Math.min(qty, product.stock) })
    }
  }
  return { items: lines, notices }
}

const signature = (items) => items.map((i) => `${i.productId}:${i.qty}`).join('|')

// Doc gio, ap dung thay doi, luu lai. Neu gio vua bi thiet bi khac sua thi doc lai va lam lai.
async function changeCart(userId, change = (items) => items) {
  const id = String(userId)
  for (let attempt = 0; attempt < MAX_RETRY; attempt += 1) {
    /* eslint-disable no-await-in-loop */
    const cart = (await Cart.findById(id)) || new Cart({ _id: id })
    const before = cart.items.map((i) => ({ productId: i.productId, qty: i.qty }))
    const wanted = change(before.map((i) => ({ ...i })), cart)
    if (wanted.length > MAX_LINES) {
      throw ApiError.badRequest(`Giỏ hàng chỉ chứa tối đa ${MAX_LINES} loại sản phẩm`)
    }
    const result = await matchWithStock(wanted)
    const after = result.items.map((i) => ({ productId: i.product.id, qty: i.qty }))
    if (signature(before) === signature(after)) return result
    cart.items = after
    try {
      await cart.save()
      return result
    } catch (error) {
      // 11000: hai yeu cau dau tien cung tao gio
      if (error.name !== 'VersionError' && error.code !== 11000) throw error
    }
    /* eslint-enable no-await-in-loop */
  }
  throw ApiError.conflict('Giỏ hàng đang được cập nhật ở nơi khác, vui lòng thử lại')
}

function addQty(items, productId, qty) {
  const line = items.find((i) => i.productId === productId)
  if (line) line.qty += qty
  else items.push({ productId, qty })
}

async function assertAvailable(productId) {
  const product = await Product.findById(productId)
  if (!product || product.isActive === false) {
    throw ApiError.notFound('Sản phẩm không tồn tại hoặc đã ngừng bán')
  }
  if (product.stock <= 0) throw ApiError.conflict(`Sản phẩm "${product.name}" đã hết hàng`)
}

export function getCart(userId) {
  return changeCart(userId)
}

export async function addCartItem(userId, { productId, qty }) {
  await assertAvailable(productId)
  return changeCart(userId, (items) => {
    addQty(items, productId, qty)
    return items
  })
}

// Dat so luong; san pham chua co thi chen vao vi tri `index` (dung cho nut Hoan tac)
export async function setCartItem(userId, productId, { qty, index }) {
  await assertAvailable(productId)
  return changeCart(userId, (items) => {
    const line = items.find((i) => i.productId === productId)
    if (line) line.qty = qty
    else items.splice(index ?? items.length, 0, { productId, qty })
    return items
  })
}

export function removeCartItems(userId, productIds) {
  const ids = new Set(productIds.map(String))
  return changeCart(userId, (items) => items.filter((i) => !ids.has(i.productId)))
}

export function clearCart(userId) {
  return changeCart(userId, () => [])
}

// Gop gio khach chon luc chua dang nhap vao gio cua tai khoan
// (tai lai trang giua chung thi trinh duyet gui lai cung mergeId, chi gop mot lan)
export function mergeCart(userId, { items: guestItems, mergeId }) {
  return changeCart(userId, (items, cart) => {
    if (mergeId && cart.lastMergeId === mergeId) return items
    if (mergeId) cart.lastMergeId = mergeId
    guestItems.forEach((i) => addQty(items, i.productId, i.qty))
    return items
  })
}
