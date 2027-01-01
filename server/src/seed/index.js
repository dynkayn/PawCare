import { User } from '../models/User.js'
import { Pet } from '../models/Pet.js'
import { Service } from '../models/Service.js'
import { Appointment } from '../models/Appointment.js'
import { Category } from '../models/Category.js'
import { Product } from '../models/Product.js'
import { Order } from '../models/Order.js'
import { Cart } from '../models/Cart.js'
import { Favorite } from '../models/Favorite.js'
import { Settings } from '../models/Settings.js'
import { HomeContent } from '../models/HomeContent.js'
import { News } from '../models/News.js'
import {
  SEED_USERS,
  SEED_CATEGORIES,
  SEED_SERVICES,
  SEED_PETS,
  buildProducts,
  buildAppointments,
  buildOrders,
  SEED_NEWS,
  SEED_SETTINGS,
  SEED_HOME,
} from './data.js'

const MODELS = [
  User,
  Pet,
  Service,
  Appointment,
  Category,
  Product,
  Order,
  Cart,
  Favorite,
  Settings,
  HomeContent,
  News,
]

// Xoa sach 11 collection
export async function clearAll() {
  await Promise.all(MODELS.map((model) => model.deleteMany({})))
}

// Tao lai du lieu mau giong het frontend dang dung
export async function seedAll() {
  await clearAll()

  // User co pre-save hash mat khau nen phai dung create()
  for (const user of SEED_USERS) {
    // eslint-disable-next-line no-await-in-loop
    await User.create(user)
  }

  await Category.insertMany(SEED_CATEGORIES)
  await Service.insertMany(SEED_SERVICES)
  await Pet.insertMany(SEED_PETS)
  await Product.insertMany(buildProducts())
  await Appointment.insertMany(buildAppointments())
  await Order.insertMany(buildOrders())
  await News.insertMany(SEED_NEWS)
  await Settings.create(SEED_SETTINGS)
  await HomeContent.create(SEED_HOME)

  return {
    users: SEED_USERS.length,
    categories: SEED_CATEGORIES.length,
    services: SEED_SERVICES.length,
    pets: SEED_PETS.length,
    products: buildProducts().length,
    appointments: 60,
    orders: 40,
    news: SEED_NEWS.length,
  }
}
