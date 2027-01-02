import { createSeedDb } from './seed'
import { readDb, writeDb, clearDb, getSession, setSession } from './storage'
import { DEFAULT_SETTINGS } from './seed/settings'
import { DEFAULT_HOME } from './seed/home'
import { SEED_NEWS } from './seed/news'
import { SEED_SERVICES } from './seed/services'
import { CATEGORIES } from './seed/categories'
import { buildProducts } from './seed/products'
import { buildOrders } from './seed/orders'

let memoryDb = null
const CATALOG_VERSION = 'pawcare-2026'
const OLD = (name) => `/images/pawcare/${name}`
const OLD_BANNERS = ['hero-1.png', 'hero-2.png', 'gallery-3.png'].map(OLD)
const OLD_GALLERY = ['gallery-1.png', 'gallery-2.jpg', 'gallery-3.png', 'hero-1.png', 'hero-2.png', 'pet-1.png'].map(OLD)
const SERVICES_VERSION = 'pawcare-dichvu-2026'

// Thu muc anh da doi ten: sua duong dan trong du lieu da luu tu truoc
const renameImages = (db) => JSON.parse(JSON.stringify(db).replaceAll('/images/pawie/', '/images/pawcare/'))

// Dam bao cac khoa duoc them moi ton tai trong db da luu tu phien truoc
const previousVetDescriptions = new Set([
  "Thuốc dùng theo chỉ định của bác sĩ thú y cho chó bị ngứa do dị ứng. Hình minh họa nhiều hàm lượng. Không bán trực tuyến.",
  "Thuốc chống ký sinh trùng đường ruột cho mèo. Hỏi bác sĩ thú y để chọn liều theo cân nặng.",
  "Thuốc xịt ngoài da dạng chai 50 ml. Tham khảo bác sĩ thú y trước khi dùng trên vùng da bị viêm.",
  "Men vi sinh dạng gói 20 g hỗ trợ tiêu hóa cho chó và mèo. Đây là sản phẩm bổ sung.",
  "Vắc-xin thú y dành cho chó. Liên hệ cơ sở thú y để được tư vấn lịch tiêm. Không bán trực tuyến."
])

function migrate(db) {
  if (!db.home) {
    db.home = {
      ...DEFAULT_HOME,
      banners: DEFAULT_HOME.banners.map((b) => ({ ...b })),
      intro: { ...DEFAULT_HOME.intro },
      galleryImages: [...(DEFAULT_HOME.galleryImages || [])],
    }
  }
  // Cai dat them sau (tai khoan ngan hang)
  db.settings = { ...DEFAULT_SETTINGS, ...db.settings }
  // Banner va anh khong gian moi: chi thay khi nguoi dung chua tu sua bo anh cu
  if ((db.home.galleryImages || []).join() === OLD_GALLERY.join()) {
    db.home.galleryImages = [...DEFAULT_HOME.galleryImages]
  }
  if (db.home.banners?.map((b) => b.image).join() === OLD_BANNERS.join()) {
    db.home.banners = DEFAULT_HOME.banners.map((b) => ({ ...b }))
  }
  // Danh muc san pham moi (lay tu pawiepethouse.com): db luu tu phien truoc duoc thay ca bo
  if (db.catalogVersion !== CATALOG_VERSION) {
    db.categories = CATEGORIES.map((c) => ({ ...c }))
    db.products = buildProducts()
    db.orders = buildOrders()
    db.catalogVersion = CATALOG_VERSION
  }
  if (!db.expandedCatalogAdded) {
    for (const category of CATEGORIES) {
      if (!db.categories.some(c => c.id === category.id || c.slug === category.slug)) {
        db.categories.push({ ...category })
      }
    }
    for (const product of buildProducts()) {
      if (!/\/sanpham\/(vet|nt)-/.test(product.images[0]?.url)) continue
      const existing = db.products.find(p => p.id === product.id || p.slug === product.slug)
      if (!existing) db.products.push(product)
      else if (existing.slug === product.slug && existing.images?.[0]?.url === product.images[0].url.replace('-pack.jpg', '.jpg')) {
        existing.images = product.images
        if (previousVetDescriptions.has(existing.description)) existing.description = product.description
      }
    }
    db.expandedCatalogAdded = true
  }
  if (!db.healthGroupsAdded) {
    const health = db.categories.find(c => c.id === 'cat-4')
    if (health) health.name = CATEGORIES.find(c => c.id === health.id).name
    const groups = new Map(buildProducts().map(p => [p.id, p.subcategory]))
    for (const product of db.products) {
      if (product.categoryId === 'cat-4') product.subcategory ||= groups.get(product.id) || ''
    }
    db.healthGroupsAdded = true
  }
  // Dich vu moi (ten, anh, quy trinh ro rang); id giu nguyen nen lich hen cu van dung
  if (db.servicesVersion !== SERVICES_VERSION) {
    const custom = (db.services || []).filter((s) => !/^srv-\d+$/.test(s.id))
    db.services = [...SEED_SERVICES.map((s) => ({ ...s, priceTiers: s.priceTiers.map((t) => ({ ...t })) })), ...custom]
    db.servicesVersion = SERVICES_VERSION
  }
  // Tin tuc chi doc (khong co trang quan tri) nen luon lay ban moi nhat tu seed
  db.news = SEED_NEWS.map((n) => ({ ...n }))
  return db
}

export function getDb() {
  if (!memoryDb) {
    memoryDb = migrate(renameImages(readDb() || createSeedDb()))
    writeDb(memoryDb)
  }
  return memoryDb
}

export function saveDb() {
  if (memoryDb) writeDb(memoryDb)
}

export function resetDb() {
  memoryDb = createSeedDb()
  writeDb(memoryDb)
  return memoryDb
}

export function destroyDb() {
  memoryDb = null
  clearDb()
}

// Giong server: chi quan tri vien duoc xem san pham / dich vu dang an
export function isAdminSession() {
  const session = getSession()
  return getDb().users.find((u) => u.id === session?.userId)?.role === 'admin'
}

export { getSession, setSession }
