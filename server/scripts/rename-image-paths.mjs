// Chay mot lan cho co so du lieu da co san: doi /images/pawie/ thanh /images/pawcare/.
// Chay lai nhieu lan khong sao. Cach dung: node scripts/rename-image-paths.mjs
import mongoose from 'mongoose'
import { env } from '../src/config/env.js'

const OLD = '/images/pawie/'
const NEW = '/images/pawcare/'
// Anh mat tien cu da xoa, du lieu con tro toi thi chuyen sang anh thay the
const REMOVED = '/images/pawcare/gallery-3.png'
const REPLACEMENT = '/images/pawcare/trangchu/gioi-thieu.webp'

// Chi doi chuoi; giu nguyen ObjectId, Date va cac kieu khac
function rename(value) {
  if (typeof value === 'string') return value.replaceAll(OLD, NEW).replaceAll(REMOVED, REPLACEMENT)
  if (Array.isArray(value)) return value.map(rename)
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, rename(item)]))
  }
  return value
}

await mongoose.connect(env.mongoUri)
const db = mongoose.connection.db
let total = 0
for (const { name } of await db.listCollections().toArray()) {
  const collection = db.collection(name)
  for await (const doc of collection.find()) {
    const next = rename(doc)
    if (JSON.stringify(next) !== JSON.stringify(doc)) {
      await collection.replaceOne({ _id: doc._id }, next)
      total += 1
    }
  }
}
console.log(`Đã cập nhật đường dẫn ảnh ở ${total} bản ghi`)
await mongoose.disconnect()
