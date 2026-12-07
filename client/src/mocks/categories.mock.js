import { getDb, saveDb } from './db'
import { delay, fail, uid } from './helpers'
import { slugify } from '../utils/format'

export async function mockGetCategories() {
  await delay()
  const db = getDb()
  return db.categories.map((c) => ({
    ...c,
    productCount: db.products.filter((p) => p.categoryId === c.id && p.isActive).length,
  }))
}

export async function mockCreateCategory(payload) {
  await delay()
  const db = getDb()
  const exists = db.categories.some((c) => c.slug === slugify(payload.name))
  if (exists) fail('Danh mục này đã tồn tại', 409)
  const category = { id: uid('cat'), name: payload.name, slug: slugify(payload.name) }
  db.categories.push(category)
  saveDb()
  return category
}

export async function mockUpdateCategory(id, payload) {
  await delay()
  const db = getDb()
  const category = db.categories.find((c) => c.id === id)
  if (!category) fail('Không tìm thấy danh mục', 404)
  category.name = payload.name
  category.slug = slugify(payload.name)
  saveDb()
  return category
}

export async function mockDeleteCategory(id) {
  await delay()
  const db = getDb()
  const hasProducts = db.products.some((p) => p.categoryId === id)
  if (hasProducts) fail('Không thể xóa danh mục đang có sản phẩm', 400)
  const index = db.categories.findIndex((c) => c.id === id)
  if (index === -1) fail('Không tìm thấy danh mục', 404)
  db.categories.splice(index, 1)
  saveDb()
  return { message: 'Đã xóa danh mục' }
}
