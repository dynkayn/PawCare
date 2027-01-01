// Tao lai 60 lich hen mau (apt-1 ... apt-60) cho co so du lieu da co san.
// Ban seed cu gan nham thu cung cua khach khac, gia khong theo can nang va de lich da qua
// o trang thai "Cho xu ly". Script chi thay cac lich mau do; lich khach tu dat va
// moi du lieu khac giu nguyen. Chay lai nhieu lan khong sao.
// Cach dung (trong thu muc server): node scripts/reseed-appointments.mjs
import mongoose from 'mongoose'
import { env, isDev } from '../src/config/env.js'
import { Appointment } from '../src/models/Appointment.js'
import { buildAppointments } from '../src/seed/data.js'

if (!isDev) {
  console.error('Chỉ chạy script này khi NODE_ENV=development')
  process.exit(1)
}

const SEED_ID = /^apt-\d+$/

await mongoose.connect(env.mongoUri)
const removed = await Appointment.deleteMany({ _id: { $regex: SEED_ID } })
const created = await Appointment.insertMany(buildAppointments())
const kept = await Appointment.countDocuments({ _id: { $not: SEED_ID } })
console.log(
  `Đã thay ${removed.deletedCount} lịch hẹn mẫu cũ bằng ${created.length} lịch mới; giữ nguyên ${kept} lịch khách tự đặt.`
)
await mongoose.disconnect()
