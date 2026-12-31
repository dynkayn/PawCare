import { Service } from '../models/Service.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import { vnRegex } from '../utils/vnSearch.js'
import { toPage, toPageSize } from '../utils/paginate.js'

// Kiem tra cac khoang can nang khong chong lan (duoc phep cham nhau, vd. 0-5 va 5-10)
export function assertNoTierOverlap(tiers = []) {
  const sorted = [...tiers].sort((a, b) => Number(a.minKg) - Number(b.minKg))
  for (let i = 1; i < sorted.length; i += 1) {
    const prevMax = sorted[i - 1].maxKg
    // maxKg null = khong gioi han -> moi tier sau deu chong lan
    if (prevMax === null || prevMax === undefined || Number(sorted[i].minKg) < Number(prevMax)) {
      throw ApiError.badRequest('Các khoảng cân nặng không được chồng lấn nhau')
    }
  }
}

function serialize(service) {
  const s = typeof service.toObject === 'function' ? service.toObject() : service
  return {
    id: idOf(s),
    name: s.name,
    type: s.type,
    description: s.description,
    duration: s.duration,
    image: s.image,
    gallery: s.gallery || [],
    suitableFor: s.suitableFor || '',
    includes: s.includes || [],
    steps: s.steps || [],
    notes: s.notes || [],
    priceTiers: (s.priceTiers || []).map((t) => ({
      minKg: t.minKg,
      maxKg: t.maxKg ?? null,
      price: t.price,
    })),
    isActive: s.isActive,
  }
}

export async function listServices(query = {}) {
  const { type, search, page = 1, pageSize = 20, includeHidden } = query
  const match = {}
  if (!includeHidden) match.isActive = true
  if (type && type !== 'all') match.type = type
  if (search) {
    const rx = vnRegex(search)
    match.name = rx
  }
  const p = toPage(page)
  const size = toPageSize(pageSize, 20)
  const [items, total] = await Promise.all([
    Service.find(match).sort({ name: 1 }).skip((p - 1) * size).limit(size),
    Service.countDocuments(match),
  ])
  return { items: items.map(serialize), total, page: p, pageSize: size }
}

export async function getService(id, { includeHidden = false } = {}) {
  const service = await Service.findById(id)
  if (!service || (!service.isActive && !includeHidden)) throw ApiError.notFound('Không tìm thấy dịch vụ')
  return serialize(service)
}

export async function createService(payload) {
  assertNoTierOverlap(payload.priceTiers)
  const created = await Service.create({
    ...payload,
    image: payload.image || 'https://placehold.co/600x400/orange/white?text=Dich+vu',
  })
  return serialize(created)
}

export async function updateService(id, payload) {
  const service = await Service.findById(id)
  if (!service) throw ApiError.notFound('Không tìm thấy dịch vụ')
  if (payload.priceTiers) assertNoTierOverlap(payload.priceTiers)
  const fields = [
    'name', 'type', 'description', 'duration', 'image', 'priceTiers',
    'gallery', 'suitableFor', 'includes', 'steps', 'notes',
  ]
  fields.forEach((field) => {
    if (payload[field] !== undefined) service[field] = payload[field]
  })
  await service.save()
  return serialize(service)
}

export async function toggleService(id) {
  const service = await Service.findById(id)
  if (!service) throw ApiError.notFound('Không tìm thấy dịch vụ')
  service.isActive = !service.isActive
  await service.save()
  return serialize(service)
}
