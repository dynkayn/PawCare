import { HomeContent } from '../models/HomeContent.js'
import { DEFAULT_HOME } from '../seed/defaultHome.js'
import { makeId } from '../utils/ids.js'

const TITLE_FIELDS = [
  'featuredServicesTitle',
  'featuredServicesSubtitle',
  'featuredProductsTitle',
  'featuredProductsSubtitle',
  'galleryTitle',
  'gallerySubtitle',
  'promoTitle',
  'contactTitle',
  'contactSubtitle',
]

function serialize(doc) {
  const h = doc ? (typeof doc.toObject === 'function' ? doc.toObject() : doc) : {}
  return {
    banners: (h.banners || []).map((b) => ({
      id: b.id,
      title: b.title || '',
      subtitle: b.subtitle || '',
      image: b.image || '',
      buttonText: b.buttonText || '',
      buttonLink: b.buttonLink || '',
      secondaryText: b.secondaryText || '',
      secondaryLink: b.secondaryLink || '',
      showText: b.showText === true,
      isActive: b.isActive !== false,
    })),
    galleryImages: h.galleryImages || [],
    intro: { title: h.intro?.title || '', description: h.intro?.description || '' },
    ...TITLE_FIELDS.reduce((acc, field) => {
      acc[field] = h[field] || ''
      return acc
    }, {}),
  }
}

// Luon tra ve day du, collection rong thi dung mac dinh
export async function getHomeContent() {
  const doc = await HomeContent.findById('home')
  if (!doc) return serialize(DEFAULT_HOME)
  return serialize(doc)
}

// Cap nhat mot phan (partial update)
export async function updateHomeContent(payload = {}) {
  const current = await getHomeContent()
  const next = { ...current }

  if (payload.banners !== undefined) {
    next.banners = (payload.banners || []).map((b) => ({
      id: b.id || makeId('banner'),
      title: b.title || '',
      subtitle: b.subtitle || '',
      image: b.image || '',
      buttonText: b.buttonText || '',
      buttonLink: b.buttonLink || '',
      secondaryText: b.secondaryText || '',
      secondaryLink: b.secondaryLink || '',
      showText: b.showText === true,
      isActive: b.isActive !== false,
    }))
  }

  if (payload.galleryImages !== undefined) {
    next.galleryImages = (payload.galleryImages || [])
      .filter((url) => typeof url === 'string' && url.trim() !== '')
      .slice(0, 12)
  }

  if (payload.intro !== undefined) {
    next.intro = {
      title: payload.intro?.title || '',
      description: payload.intro?.description || '',
    }
  }

  TITLE_FIELDS.forEach((field) => {
    if (payload[field] !== undefined) next[field] = payload[field]
  })

  const doc = await HomeContent.findByIdAndUpdate(
    'home',
    { $set: next },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  )
  return serialize(doc)
}
