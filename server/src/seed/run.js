import { connectDb, disconnectDb } from '../config/db.js'
import { seedAll } from './index.js'
import { isDev } from '../config/env.js'
async function run() {
  // Seed xoa sach du lieu va tao tai khoan co mat khau cong khai: chi dung khi phat trien
  if (!isDev) {
    throw new Error('Chỉ được nạp dữ liệu mẫu khi NODE_ENV=development')
  }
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
