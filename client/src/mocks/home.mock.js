import { getDb, saveDb } from './db'
import { delay, uid } from './helpers'

export async function mockGetHomeContent() {
  await delay(200, 400)
  const db = getDb()
  return db.home
}

export async function mockUpdateHomeContent(payload) {
  await delay()
  const db = getDb()
  const next = { ...db.home }

  if (payload.intro) next.intro = { ...next.intro, ...payload.intro }
  const scalars = [
    'contactTitle',
    'contactSubtitle',
    'galleryTitle',
    'gallerySubtitle',
    'featuredServicesTitle',
    'featuredServicesSubtitle',
    'featuredProductsTitle',
    'featuredProductsSubtitle',
    'promoTitle',
  ]
  scalars.forEach((key) => {
    if (typeof payload[key] === 'string') next[key] = payload[key]
  })

  if (Array.isArray(payload.banners)) {
    next.banners = payload.banners.map((b) => ({
      id: b.id || uid('bnr'),
      title: b.title || '',
      subtitle: b.subtitle || '',
      image: b.image || '',
      buttonText: b.buttonText || 'Đặt lịch ngay',
      buttonLink: b.buttonLink || '/dat-lich',
      secondaryText: b.secondaryText || 'Xem sản phẩm',
      secondaryLink: b.secondaryLink || '/san-pham',
      showText: b.showText === true,
      isActive: b.isActive !== false,
    }))
  }

  if (Array.isArray(payload.galleryImages)) {
    next.galleryImages = payload.galleryImages.filter(Boolean).slice(0, 12)
  }

  db.home = next
  saveDb()
  return next
}
