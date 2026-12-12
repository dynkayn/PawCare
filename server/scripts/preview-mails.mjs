// Kiem tra nhanh: render tat ca template mail ra file HTML de xem truoc bang trinh duyet.
// Chay: node scripts/preview-mails.mjs
import fs from 'node:fs'
import path from 'node:path'
import {
  buildAppointmentMail,
  buildAppointmentStatusMail,
  buildOrderMail,
  buildOrderStatusMail,
  buildWelcomeMail,
} from '../src/services/mail.service.js'

const OUT_DIR = path.resolve('tmp/mail-preview')
fs.mkdirSync(OUT_DIR, { recursive: true })

const sampleOrder = {
  id: 'ord-a1b2c3',
  name: 'Nguyễn Văn A',
  phone: '0909 123 456',
  address: '123 Nguyễn Văn Linh, Phường 7, Quận 5, TP. HCM',
  totalPrice: 780000,
  items: [
    { name: 'Thức ăn hạt NutriMax cho mèo trưởng thành 1.5kg', price: 260000, qty: 2 },
    { name: 'Pate cá ngừ vị gà 85g', price: 260000, qty: 1 },
  ],
}

const startTime = new Date('2026-12-20T07:30:00.000Z') // 14:30 gio VN

const MAILS = {
  'appointment-created': buildAppointmentMail({
    customerName: 'Nguyễn Văn A',
    petName: 'Bé Milo',
    serviceName: 'Combo Tắm & Grooming cao cấp',
    startTime,
    totalPrice: 550000,
    appointmentId: 'apt-x9y8z7',
  }),
  'appointment-confirmed': buildAppointmentStatusMail({
    customerName: 'Nguyễn Văn A',
    petName: 'Bé Milo',
    serviceName: 'Combo Tắm & Grooming cao cấp',
    startTime,
    status: 'confirmed',
  }),
  'order-created': buildOrderMail({ customerName: 'Nguyễn Văn A', order: sampleOrder }),
  'order-shipping': buildOrderStatusMail({
    customerName: 'Nguyễn Văn A',
    order: sampleOrder,
    status: 'shipping',
  }),
  welcome: buildWelcomeMail({ customerName: 'Nguyễn Văn A' }),
}

// Kiem tra ca truong hop XSS: ten co the chua HTML doc hai
const xssMail = buildWelcomeMail({ customerName: '<script>alert(1)</script>' })

let failures = 0

for (const [name, mail] of Object.entries(MAILS)) {
  const file = path.join(OUT_DIR, `${name}.html`)
  fs.writeFileSync(file, mail.html)
  const hasSubject = Boolean(mail.subject)
  const looksHtml = mail.html.includes('<!doctype html>')
  const ok = hasSubject && looksHtml
  if (!ok) failures += 1
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(22)} → ${mail.subject}`)
}

// Khang dinh XSS da duoc escape
const xssEscaped = !xssMail.html.includes('<script>alert(1)</script>') && xssMail.html.includes('&lt;script&gt;')
console.log(`${xssEscaped ? 'OK  ' : 'FAIL'} xss-escape            → tên độc hại đã được escape`)
if (!xssEscaped) failures += 1

console.log(`\nĐã ghi ${Object.keys(MAILS).length} file vào ${OUT_DIR}`)
process.exit(failures === 0 ? 0 : 1)
