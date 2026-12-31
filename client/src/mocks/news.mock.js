import { getDb } from './db'
import { delay, fail, paginate } from './helpers'

const NEWS_TYPES = ['promotion', 'tip', 'service', 'company']

export async function mockGetNews(params = {}) {
  await delay()
  const { type, page = 1, pageSize = 12 } = params
  let items = [...getDb().news]
  if (NEWS_TYPES.includes(type)) items = items.filter((n) => n.type === type)
  items.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
  return paginate(items, page, pageSize)
}

export async function mockGetNewsItem(id) {
  await delay()
  const item = getDb().news.find((n) => n.id === id)
  if (!item) fail('Không tìm thấy bài viết', 404)
  // Noi dung bai viet kha dai nen chi tai khi can
  const { NEWS_CONTENT } = await import('./seed/newsContent')
  return { ...item, content: NEWS_CONTENT[id] || '' }
}
