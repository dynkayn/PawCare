import { Category } from '../models/Category.js'
import { Product } from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import { slugify } from '../utils/slugify.js'

export async function listCategories() {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$categoryId', n: { $sum: 1 } } },
    ]),
  ])
  const map = new Map(counts.map((c) => [idOf(c), c.n]))
  return categories.map((c) => ({
    id: idOf(c),
    name: c.name,
    slug: c.slug,
    productCount: map.get(idOf(c)) || 0,
  }))
}

// Trung neu slug trung HOAC ten (bo dau, khong phan biet hoa/thuong) trung.
// Can so ca ten vi slug co the da duoc dat tay khac ten (vd "Thức ăn hạt" -> "thuc-an").
async function assertUniqueCategory(name, excludeId) {
  const slug = slugify(name)
  const others = await Category.find(excludeId ? { _id: { $ne: excludeId } } : {}).lean()
  if (others.some((c) => c.slug === slug || slugify(c.name) === slug)) {
    throw ApiError.conflict('Danh mục này đã tồn tại')
  }
  return slug
}

export async function createCategory({ name }) {
  const slug = await assertUniqueCategory(name)
  const created = await Category.create({ name, slug })
  return { id: idOf(created), name: created.name, slug: created.slug, productCount: 0 }
}

export async function updateCategory(id, { name }) {
  const category = await Category.findById(id)
  if (!category) throw ApiError.notFound('Không tìm thấy danh mục')
  const slug = await assertUniqueCategory(name, id)
  category.name = name
  category.slug = slug
  await category.save()
  const productCount = await Product.countDocuments({ categoryId: idOf(category), isActive: true })
  return { id: idOf(category), name: category.name, slug: category.slug, productCount }
}

export async function deleteCategory(id) {
  const category = await Category.findById(id)
  if (!category) throw ApiError.notFound('Không tìm thấy danh mục')
  const remaining = await Product.countDocuments({ categoryId: idOf(category) })
  if (remaining > 0) {
    throw ApiError.badRequest('Không thể xóa danh mục đang có sản phẩm')
  }
  await category.deleteOne()
  return { message: 'Đã xóa danh mục' }
}
