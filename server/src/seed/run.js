import { connectDb, disconnectDb } from '../config/db.js'
import { seedAll } from './index.js'
async function run() {
  await connectDb()
  const counts = await seedAll()
  // eslint-disable-next-line no-console
  console.log('Đã tạo dữ liệu mẫu:', counts)
  await disconnectDb()
}

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Seed thất bại:', err)
  process.exit(1)
})
