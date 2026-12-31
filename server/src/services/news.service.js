import { News } from '../models/News.js'
import { ApiError } from '../utils/ApiError.js'
import { parsePagination } from '../utils/paginate.js'

export const NEWS_TYPES = ['promotion', 'tip', 'service', 'company']

// Danh sach tin tuc moi nhat truoc; loc theo `type` neu hop le
export async function listNews(query = {}) {
  const { page, pageSize } = parsePagination(query, 12)
  const filter = NEWS_TYPES.includes(query.type) ? { type: query.type } : {}

  const [docs, total] = await Promise.all([
    News.find(filter)
      .select('-content') // danh sach chi can tieu de, tom tat, anh
      .sort({ publishedAt: -1, _id: 1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize),
    News.countDocuments(filter),
  ])

  return { items: docs.map((d) => d.toJSON()), total, page, pageSize }
}

export async function getNews(id) {
  const doc = await News.findById(id)
  if (!doc) throw ApiError.notFound('Không tìm thấy bài viết')
  return doc.toJSON()
}
