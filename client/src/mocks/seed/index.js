import { CATEGORIES } from './categories'
import { SEED_USERS } from './users'
import { SEED_SERVICES } from './services'
import { SEED_PETS } from './pets'
import { buildProducts } from './products'
import { buildAppointments } from './appointments'
import { buildOrders } from './orders'
import { SEED_NEWS } from './news'
import { DEFAULT_HOME } from './home'
import { DEFAULT_SETTINGS } from './settings'

export function createSeedDb() {
  return {
    version: 1,
    users: SEED_USERS.map((u) => ({ ...u })),
    services: SEED_SERVICES.map((s) => ({ ...s, priceTiers: s.priceTiers.map((t) => ({ ...t })) })),
    categories: CATEGORIES.map((c) => ({ ...c })),
    products: buildProducts(),
    pets: SEED_PETS.map((p) => ({ ...p })),
    appointments: buildAppointments(),
    orders: buildOrders(),
    news: SEED_NEWS.map((n) => ({ ...n })),
    home: {
      ...DEFAULT_HOME,
      banners: DEFAULT_HOME.banners.map((b) => ({ ...b })),
      intro: { ...DEFAULT_HOME.intro },
      galleryImages: [...(DEFAULT_HOME.galleryImages || [])],
    },
    settings: { ...DEFAULT_SETTINGS },
  }
}
