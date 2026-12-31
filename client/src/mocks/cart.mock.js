import { getDb, getSession, saveDb } from './db'
import { delay, fail } from './helpers'

// Lam theo dung quy tac cua server/src/services/cart.service.js
async function changeCart(change = (items) => items) {
  await delay(80, 200)
  const userId = getSession()?.userId
  if (!userId) fail('Bạn cần đăng nhập để tiếp tục', 401)
  const db = getDb()
  db.carts = db.carts || {}
  const notices = []
  const items = []
  change((db.carts[userId] || []).map((i) => ({ ...i }))).forEach(({ productId, qty }) => {
    const product = db.products.find((p) => p.id === productId)
    if (!product || product.isActive === false) {
      notices.push(`${product ? `"${product.name}"` : 'Một sản phẩm'} đã ngừng bán nên được bỏ khỏi giỏ hàng`)
    } else if (product.stock <= 0) {
      notices.push(`"${product.name}" đã hết hàng nên được bỏ khỏi giỏ hàng`)
    } else {
      if (qty > product.stock) {
        notices.push(`"${product.name}" chỉ còn ${product.stock} sản phẩm, giỏ hàng đã được cập nhật`)
      }
      items.push({ product: { ...product }, qty: Math.min(qty, product.stock) })
    }
  })
  db.carts[userId] = items.map((i) => ({ productId: i.product.id, qty: i.qty }))
  saveDb()
  return { items, notices }
}

function addQty(items, productId, qty) {
  const line = items.find((i) => i.productId === productId)
  if (line) line.qty += qty
  else items.push({ productId, qty })
}

function assertAvailable(productId) {
  const product = getDb().products.find((p) => p.id === productId)
  if (!product || product.isActive === false) fail('Sản phẩm không tồn tại hoặc đã ngừng bán', 404)
  if (product.stock <= 0) fail(`Sản phẩm "${product.name}" đã hết hàng`, 409)
}

export const mockGetCart = () => changeCart()
export const mockClearCart = () => changeCart(() => [])
export const mockRemoveCartItem = (productId) =>
  changeCart((items) => items.filter((i) => i.productId !== productId))

export function mockAddCartItem(productId, qty) {
  return changeCart((items) => {
    assertAvailable(productId)
    addQty(items, productId, qty)
    return items
  })
}

export function mockSetCartItem(productId, qty, index) {
  return changeCart((items) => {
    assertAvailable(productId)
    const line = items.find((i) => i.productId === productId)
    if (line) line.qty = qty
    else items.splice(index ?? items.length, 0, { productId, qty })
    return items
  })
}

export function mockMergeCart(guestItems) {
  return changeCart((items) => {
    guestItems.forEach((i) => addQty(items, i.productId, i.qty))
    return items
  })
}
