import { getDb, saveDb, isAdminSession } from './db'
import { delay, fail, paginate, uid } from './helpers'
import { slugify } from '../utils/format'

function effectivePrice(product) {
  return product.salePrice != null ? product.salePrice : product.price
}

export async function mockGetProducts(params = {}) {
  await delay()
  const db = getDb()
  const showHidden = params.includeHidden && isAdminSession()
  let items = db.products.filter((p) => showHidden || p.isActive)
  if (params.category) {
    const category = db.categories.find((c) => c.slug === params.category || c.id === params.category)
    if (category) items = items.filter((p) => p.categoryId === category.id)
  }
  if (params.subcategory) items = items.filter(p => p.subcategory === params.subcategory)
  if (params.petType && params.petType !== 'all') {
    items = items.filter((p) => p.petType === params.petType || (p.petType === 'both' && ['dog', 'cat'].includes(params.petType)))
  }
  if (params.minPrice) items = items.filter((p) => effectivePrice(p) >= Number(params.minPrice))
  if (params.maxPrice) items = items.filter((p) => effectivePrice(p) <= Number(params.maxPrice))
  if (params.featured) items = items.filter((p) => p.isFeatured)
  if (params.search) {
    const q = params.search.toLowerCase()
    items = items.filter(
      (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    )
  }
  const sort = params.sort || 'newest'
  items = [...items]
  if (sort === 'price-asc') items.sort((a, b) => effectivePrice(a) - effectivePrice(b))
  else if (sort === 'price-desc') items.sort((a, b) => effectivePrice(b) - effectivePrice(a))
  else if (sort === 'name-asc') items.sort((a, b) => a.name.localeCompare(b.name, 'vi'))
  else items.sort((a, b) => b.id.localeCompare(a.id))
  return paginate(items, params.page || 1, params.pageSize || 12)
}

export async function mockGetProduct(slug) {
  await delay()
  const db = getDb()
  const product = db.products.find((p) => p.slug === slug || p.id === slug)
  if (!product || (!product.isActive && !isAdminSession())) fail('Không tìm thấy sản phẩm', 404)
  return product
}

export async function mockCreateProduct(payload) {
  await delay()
  const db = getDb()
  const product = {
    id: uid('prd'),
    name: payload.name,
    slug: slugify(payload.name),
    description: payload.description,
    categoryId: payload.categoryId,
    subcategory: payload.categoryId === 'cat-4' ? payload.subcategory : '',
    petType: payload.petType,
    brand: payload.brand,
    price: Number(payload.price),
    salePrice: payload.salePrice ? Number(payload.salePrice) : null,
    stock: Number(payload.stock),
    images: payload.images || [],
    isActive: payload.isActive !== false,
    isFeatured: Boolean(payload.isFeatured),
  }
  db.products.push(product)
  saveDb()
  return product
}

export async function mockUpdateProduct(id, payload) {
  await delay()
  const db = getDb()
  const product = db.products.find((p) => p.id === id)
  if (!product) fail('Không tìm thấy sản phẩm', 404)
  if (payload.name) product.slug = slugify(payload.name)
  Object.assign(product, payload)
  if (product.categoryId !== 'cat-4') product.subcategory = ''
  product.price = Number(payload.price ?? product.price)
  product.stock = Number(payload.stock ?? product.stock)
  if (payload.salePrice !== undefined) {
    product.salePrice = payload.salePrice ? Number(payload.salePrice) : null
  }
  saveDb()
  return product
}

export async function mockDeleteProduct(id) {
  await delay()
  const db = getDb()
  const product = db.products.find((p) => p.id === id)
  if (!product) fail('Không tìm thấy sản phẩm', 404)
  product.isActive = false
  saveDb()
  return { message: 'Đã ẩn sản phẩm' }
}

export async function mockToggleProduct(id, payload) {
  await delay(200, 400)
  const db = getDb()
  const product = db.products.find((p) => p.id === id)
  if (!product) fail('Không tìm thấy sản phẩm', 404)
  if (payload.isActive !== undefined) product.isActive = Boolean(payload.isActive)
  if (payload.isFeatured !== undefined) product.isFeatured = Boolean(payload.isFeatured)
  saveDb()
  return product
}
