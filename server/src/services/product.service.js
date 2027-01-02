import { Product } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import { slugify } from '../utils/slugify.js'
import { vnRegex } from '../utils/vnSearch.js'
import { toPage, toPageSize } from '../utils/paginate.js'

// Gia hieu dung: salePrice ?? price
export function effectivePrice(product) {
  return product.salePrice ?? product.price
}

export function serializeProduct(product) {
  const p = typeof product.toObject === 'function' ? product.toObject() : product
  return {
    id: idOf(p),
    name: p.name,
    slug: p.slug,
    description: p.description,
    categoryId: String(p.categoryId),
    subcategory: p.subcategory || '',
    petType: p.petType,
    brand: p.brand,
    price: p.price,
    salePrice: p.salePrice ?? null,
    stock: p.stock,
    images: p.images || [],
    isActive: p.isActive,
    isFeatured: p.isFeatured,
  }
}

// Loc/sap xep dung hop dong voi frontend
export async function listProducts(query = {}) {
  const {
    category,
    petType,
    minPrice,
    maxPrice,
    featured,
    search,
    sort = 'newest',
    page = 1,
    pageSize = 12,
    includeHidden,
  } = query

  const match = {}
  if (!includeHidden) match.isActive = true

  if (category && category !== 'all') {
    let categoryId = category
    // Nhan ca slug hoac id
    const bySlug = await Category.findOne({ slug: String(category).toLowerCase() }).lean()
    if (bySlug) categoryId = idOf(bySlug)
    match.categoryId = String(categoryId)
  }

  if (query.subcategory) match.subcategory = String(query.subcategory)
  if (petType && petType !== 'all') match.petType = ['dog', 'cat'].includes(petType) ? { $in: [petType, 'both'] } : petType
  if (featured === 'true' || featured === true) match.isFeatured = true
  if (search) {
    const rx = vnRegex(search)
    match.$or = [{ name: rx }, { brand: rx }]
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    // Loc theo gia hieu dung: salePrice ?? price
    match.$expr = {
      $and: [
        ...(minPrice !== undefined && minPrice !== ''
          ? [{ $gte: [{ $ifNull: ['$salePrice', '$price'] }, Number(minPrice)] }]
          : []),
        ...(maxPrice !== undefined && maxPrice !== ''
          ? [{ $lte: [{ $ifNull: ['$salePrice', '$price'] }, Number(maxPrice)] }]
          : []),
      ],
    }
  }

  const sortMap = {
    newest: { _id: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    'name-asc': { name: 1 },
  }

  const p = toPage(page)
  const size = toPageSize(pageSize, 12)

  if (sort === 'price-asc' || sort === 'price-desc') {
    // Sap xep theo gia hieu dung bang aggregate
    const pipeline = [
      { $match: match },
      { $addFields: { effectivePrice: { $ifNull: ['$salePrice', '$price'] } } },
      { $sort: { effectivePrice: sort === 'price-asc' ? 1 : -1 } },
      { $skip: (p - 1) * size },
      { $limit: size },
    ]
    const [items, total] = await Promise.all([
      Product.aggregate(pipeline),
      Product.countDocuments(match),
    ])
    return { items: items.map(serializeProduct), total, page: p, pageSize: size }
  }

  const [items, total] = await Promise.all([
    Product.find(match)
      .sort(sortMap[sort] || sortMap.newest)
      .skip((p - 1) * size)
      .limit(size),
    Product.countDocuments(match),
  ])
  return { items: items.map(serializeProduct), total, page: p, pageSize: size }
}

export async function getProductBySlug(slug, { includeHidden = false } = {}) {
  const product = await Product.findOne({ slug: String(slug).toLowerCase() })
  if (!product || (!product.isActive && !includeHidden)) throw ApiError.notFound('Không tìm thấy sản phẩm')
  return serializeProduct(product)
}

function validateSalePrice(price, salePrice) {
  if (salePrice !== null && salePrice !== undefined && Number(salePrice) >= Number(price)) {
    throw ApiError.badRequest('Giá khuyến mại phải nhỏ hơn giá gốc')
  }
}

export async function createProduct(payload) {
  const category = await Category.findById(payload.categoryId)
  if (!category) throw ApiError.badRequest('Vui lòng chọn danh mục')
  validateSalePrice(payload.price, payload.salePrice)

  const slug = slugify(payload.name)
  if (await Product.findOne({ slug })) {
    throw ApiError.conflict('Tên sản phẩm này đã tồn tại, vui lòng chọn tên khác')
  }

  const created = await Product.create({
    name: payload.name,
    slug,
    description: payload.description,
    categoryId: idOf(category),
    subcategory: idOf(category) === 'cat-4' ? payload.subcategory : '',
    petType: payload.petType,
    brand: payload.brand,
    price: payload.price,
    salePrice: payload.salePrice ?? null,
    stock: payload.stock,
    images: payload.images || [],
    isActive: payload.isActive ?? true,
    isFeatured: payload.isFeatured ?? false,
  })
  return serializeProduct(created)
}

export async function updateProduct(id, payload) {
  const product = await Product.findById(id)
  if (!product) throw ApiError.notFound('Không tìm thấy sản phẩm')
  if (payload.categoryId) {
    const category = await Category.findById(payload.categoryId)
    if (!category) throw ApiError.badRequest('Vui lòng chọn danh mục')
  }
  validateSalePrice(payload.price ?? product.price, payload.salePrice)

  if (payload.name && payload.name !== product.name) {
    const slug = slugify(payload.name)
    const dup = await Product.findOne({ slug, _id: { $ne: id } })
    if (dup) throw ApiError.conflict('Tên sản phẩm này đã tồn tại, vui lòng chọn tên khác')
    product.slug = slug
  }

  const fields = [
    'name',
    'description',
    'categoryId',
    'subcategory',
    'petType',
    'brand',
    'price',
    'salePrice',
    'stock',
    'images',
    'isActive',
    'isFeatured',
  ]
  fields.forEach((field) => {
    if (payload[field] !== undefined) product[field] = payload[field]
  })
  if (product.categoryId !== 'cat-4') product.subcategory = ''
  await product.save()
  return serializeProduct(product)
}

export async function hideProduct(id) {
  const product = await Product.findById(id)
  if (!product) throw ApiError.notFound('Không tìm thấy sản phẩm')
  product.isActive = false
  await product.save()
  return { message: 'Đã ẩn sản phẩm' }
}

export async function toggleProduct(id, payload = {}) {
  const product = await Product.findById(id)
  if (!product) throw ApiError.notFound('Không tìm thấy sản phẩm')
  if (payload.isActive !== undefined) product.isActive = Boolean(payload.isActive)
  // Chi dao an/hien khi khong gui truong nao; danh dau noi bat thi khong duoc dong toi an/hien
  else if (payload.isFeatured === undefined) product.isActive = !product.isActive
  if (payload.isFeatured !== undefined) product.isFeatured = Boolean(payload.isFeatured)
  await product.save()
  return serializeProduct(product)
}
