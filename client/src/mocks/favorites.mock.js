import { getDb, getSession, saveDb } from './db'
import { delay, fail } from './helpers'

// Danh sach ma san pham cua nguoi dang dang nhap
function ownList() {
  const session = getSession()
  if (!session) fail('Phiên đăng nhập đã hết hạn', 401)
  const db = getDb()
  db.favorites = db.favorites || {}
  db.favorites[session.userId] = db.favorites[session.userId] || []
  return { db, list: db.favorites[session.userId], userId: session.userId }
}

function result({ db, userId }) {
  const products = [...db.favorites[userId]]
    .reverse()
    .map((id) => db.products.find((p) => p.id === id && p.isActive !== false))
  return { items: products.filter(Boolean) }
}

export async function mockGetFavorites() {
  await delay(100, 300)
  return result(ownList())
}

export async function mockAddFavorite(productId) {
  await delay(100, 300)
  const own = ownList()
  if (!own.db.products.some((p) => p.id === productId && p.isActive !== false)) {
    fail('Sản phẩm không tồn tại hoặc đã ngừng bán', 404)
  }
  if (!own.list.includes(productId)) own.list.push(productId)
  saveDb()
  return result(own)
}

export async function mockRemoveFavorite(productId) {
  await delay(100, 300)
  const own = ownList()
  own.db.favorites[own.userId] = own.list.filter((id) => id !== productId)
  saveDb()
  return result(own)
}
