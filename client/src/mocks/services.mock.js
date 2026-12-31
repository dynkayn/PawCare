import { getDb, saveDb, isAdminSession } from './db'
import { delay, fail, paginate, uid } from './helpers'

export async function mockGetServices(params = {}) {
  await delay()
  const db = getDb()
  const showHidden = params.includeHidden && isAdminSession()
  let items = db.services.filter((s) => showHidden || s.isActive)
  if (params.type && params.type !== 'all') {
    items = items.filter((s) => s.type === params.type)
  }
  if (params.search) {
    const q = params.search.toLowerCase()
    items = items.filter((s) => s.name.toLowerCase().includes(q))
  }
  return paginate(items, params.page || 1, params.pageSize || 50)
}

export async function mockGetService(id) {
  await delay()
  const db = getDb()
  const service = db.services.find((s) => s.id === id)
  if (!service || (!service.isActive && !isAdminSession())) fail('Không tìm thấy dịch vụ', 404)
  return service
}

export async function mockCreateService(payload) {
  await delay()
  const db = getDb()
  const service = {
    id: uid('srv'),
    ...payload,
    duration: Number(payload.duration),
    priceTiers: payload.priceTiers.map((t) => ({
      minKg: Number(t.minKg),
      maxKg: Number(t.maxKg),
      price: Number(t.price),
    })),
    image: payload.image || 'https://placehold.co/600x400/orange/white?text=Dich+vu',
    isActive: payload.isActive !== false,
  }
  db.services.push(service)
  saveDb()
  return service
}

export async function mockUpdateService(id, payload) {
  await delay()
  const db = getDb()
  const service = db.services.find((s) => s.id === id)
  if (!service) fail('Không tìm thấy dịch vụ', 404)
  Object.assign(service, payload)
  if (payload.priceTiers) {
    service.priceTiers = payload.priceTiers.map((t) => ({
      minKg: Number(t.minKg),
      maxKg: Number(t.maxKg),
      price: Number(t.price),
    }))
  }
  saveDb()
  return service
}

export async function mockToggleService(id) {
  await delay(200, 400)
  const db = getDb()
  const service = db.services.find((s) => s.id === id)
  if (!service) fail('Không tìm thấy dịch vụ', 404)
  service.isActive = !service.isActive
  saveDb()
  return service
}
