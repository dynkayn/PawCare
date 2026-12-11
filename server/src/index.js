import { createApp } from './app.js'
import { connectDb } from './config/db.js'
import { env } from './config/env.js'

async function bootstrap() {
  await connectDb()
  // eslint-disable-next-line no-console
  console.log('Đã kết nối MongoDB:', env.mongoUri)

  const app = createApp()
  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`PawCare API đang chạy tại http://localhost:${env.port}/api`)
  })
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Không khởi động được server:', err.message)
  process.exit(1)
})
