// Chay checklist nghiem thu (docs/PROMPT_BACKEND.md muc 12) tren server THAT dang chay.
//   1. npm run seed   2. npm run dev   3. node scripts/acceptance-check.mjs
// Bien moi truong: API_URL (mac dinh http://localhost:5000/api), MONGODB_URI (dung de tao
// 1 lich hen con duoi 2 gio, vi API khong cho dat lich sat gio nhu vay).
// Script co sua du lieu (dat lich, dat hang, doi cai dat) -> chay `npm run seed` lai sau khi xong.
import mongoose from 'mongoose'

const API = process.env.API_URL || 'http://localhost:5000/api'
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pawcare'
const results = []

async function call(method, path, { token, body, query } = {}) {
  const url = new URL(API + path)
  Object.entries(query || {}).forEach(([k, v]) => v != null && url.searchParams.set(k, v))
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  return { status: res.status, data, raw: text }
}

async function check(name, fn) {
  try {
    const detail = await fn()
    results.push({ ok: true, name, detail: detail || '' })
  } catch (error) {
    results.push({ ok: false, name, detail: error.message })
  }
}

function expect(cond, message) {
  if (!cond) throw new Error(message)
}

// Ngay theo gio VN cach hom nay n ngay
function dayKey(n) {
  const d = new Date(Date.now() + n * 86400000 + 7 * 3600000)
  return d.toISOString().slice(0, 10)
}
const vnIso = (date, time) => new Date(`${date}T${time}:00+07:00`).toISOString()
const VIETNAMESE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

async function login(email, password) {
  const res = await call('POST', '/auth/login', { body: { email, password } })
  expect(res.status === 200 && res.data.token, `Đăng nhập ${email} trả ${res.status}`)
  return res.data.token
}

async function main() {
  let admin
  let anh

  await check('GET /health trả 200', async () => {
    const res = await call('GET', '/health')
    expect(res.status === 200 && res.data.status === 'ok', `status ${res.status}`)
  })

  await check('Đăng nhập admin@pawcare.vn và anh@gmail.com', async () => {
    admin = await login('admin@pawcare.vn', 'admin123')
    anh = await login('anh@gmail.com', 'khach123')
  })

  await check('Đăng ký tài khoản mới; email trùng trả 409 tiếng Việt', async () => {
    const email = `nghiemthu${Date.now()}@gmail.com`
    const body = { name: 'Khách Nghiệm Thu', email, phone: '0911222333', password: 'nghiemthu1' }
    const created = await call('POST', '/auth/register', { body })
    expect(created.status === 201, `đăng ký trả ${created.status}`)
    const dup = await call('POST', '/auth/register', { body })
    expect(dup.status === 409, `trùng email trả ${dup.status}`)
    expect(VIETNAMESE.test(dup.data.message), 'message không phải tiếng Việt')
    return dup.data.message
  })

  await check('Khách gọi GET /admin/reports/summary trả 403', async () => {
    const res = await call('GET', '/admin/reports/summary', { token: anh })
    expect(res.status === 403, `trả ${res.status}`)
  })

  await check('Không endpoint nào trả trường password', async () => {
    const paths = [
      ['/auth/me', anh],
      ['/admin/users', admin],
      ['/admin/users/usr-cus-1', admin],
      ['/appointments', admin],
      ['/orders', admin],
    ]
    for (const [path, token] of paths) {
      const res = await call('GET', path, { token })
      expect(res.status === 200, `${path} trả ${res.status}`)
      expect(!/"password"/i.test(res.raw), `${path} có trường password`)
    }
    return `${paths.length} endpoint`
  })

  // --- Dat lich ---
  const D = dayKey(3)
  let service
  let settings
  let bookedTime
  await check('Đặt lịch: giá tính đúng theo cân nặng thú cưng', async () => {
    settings = (await call('GET', '/settings')).data
    const services = (await call('GET', '/services', { query: { pageSize: 50 } })).data.items
    service = services.find((s) => s.type !== 'boarding' && s.priceTiers.length > 1)
    const pets = (await call('GET', '/pets', { token: anh })).data
    const pet = pets.find((p) => p.id === 'pet-1') || pets[0]
    const slots = (await call('GET', '/appointments/availability', { query: { date: D, serviceId: service.id } })).data
    const slot = slots.find((s) => s.available)
    expect(slot, 'không có khung trống')
    const res = await call('POST', '/appointments', {
      token: anh,
      body: { serviceId: service.id, petId: pet.id, startTime: vnIso(D, slot.time) },
    })
    expect(res.status === 201, `đặt lịch trả ${res.status}: ${res.data?.message}`)
    bookedTime = slot.time
    const tier =
      service.priceTiers.find((t) => pet.weight >= t.minKg && (t.maxKg == null || pet.weight <= t.maxKg)) ||
      service.priceTiers.at(-1)
    expect(res.data.totalPrice === tier.price, `giá ${res.data.totalPrice} ≠ ${tier.price}`)
    return `${pet.name} ${pet.weight} kg → ${tier.price.toLocaleString('vi-VN')} đ`
  })

  await check('Khung giờ đầy không chọn được; availability khớp với POST', async () => {
    const time = '15:00'
    const ngoc = await login('ngoc@gmail.com', 'khach123')
    const long = await login('long@gmail.com', 'khach123')
    const petsOf = async (token) => (await call('GET', '/pets', { token })).data
    const owners = [
      [anh, (await petsOf(anh))[1]],
      [ngoc, (await petsOf(ngoc))[0]],
      [long, (await petsOf(long))[0]],
    ]
    const capacity = Number(settings.capacity)
    for (const [token, pet] of owners.slice(0, capacity)) {
      const r = await call('POST', '/appointments', {
        token,
        body: { serviceId: service.id, petId: pet.id, startTime: vnIso(D, time) },
      })
      expect(r.status === 201, `lấp chỗ trả ${r.status}: ${r.data?.message}`)
    }
    const slots = (await call('GET', '/appointments/availability', { query: { date: D, serviceId: service.id } })).data
    expect(slots.find((s) => s.time === time).available === false, `khung ${time} vẫn còn trống`)
    const extraPet = (await petsOf(ngoc))[1]
    const over = await call('POST', '/appointments', {
      token: ngoc,
      body: { serviceId: service.id, petId: extraPet.id, startTime: vnIso(D, time) },
    })
    expect(over.status === 409, `đặt vào khung đầy trả ${over.status}`)
    return `capacity ${capacity}, POST thứ ${capacity + 1} trả 409 "${over.data.message}"`
  })

  await check('Hủy lịch bị chặn khi còn dưới 2 giờ', async () => {
    await mongoose.connect(MONGODB_URI)
    const start = new Date(Date.now() + 60 * 60000)
    await mongoose.connection.db.collection('appointments').insertOne({
      _id: 'apt-nghiemthu-gan',
      userId: 'usr-cus-1',
      petId: 'pet-1',
      serviceId: service.id,
      startTime: start,
      endTime: new Date(start.getTime() + 3600000),
      status: 'pending',
      note: '',
      totalPrice: 0,
      paymentStatus: 'unpaid',
      paidAt: null,
    })
    await mongoose.disconnect()
    const res = await call('PUT', '/appointments/apt-nghiemthu-gan/cancel', { token: anh })
    expect(res.status === 400, `trả ${res.status}`)
    return res.data.message
  })

  await check('Chuyển trạng thái sai (completed → pending) trả 400', async () => {
    const list = (await call('GET', '/appointments', { token: admin, query: { status: 'completed', pageSize: 1 } })).data
    const res = await call('PUT', `/appointments/${list.items[0].id}/status`, {
      token: admin,
      body: { status: 'pending' },
    })
    expect(res.status === 400, `trả ${res.status}`)
    return res.data.message
  })

  // --- Don hang ---
  await check('Đặt hàng vượt tồn kho trả 409; hủy đơn hoàn đúng kho', async () => {
    const products = (await call('GET', '/products', { query: { pageSize: 100 } })).data.items
    const product = products.find((p) => p.stock >= 3)
    const orderBody = (qty) => ({
      name: 'Trần Minh Anh',
      phone: '0901234567',
      address: '123 Nguyễn Văn Linh, Q7',
      items: [{ productId: product.id, qty }],
    })
    const over = await call('POST', '/orders', { token: anh, body: orderBody(product.stock + 1) })
    expect(over.status === 409, `vượt kho trả ${over.status}`)
    const order = await call('POST', '/orders', { token: anh, body: orderBody(2) })
    expect(order.status === 201, `đặt hàng trả ${order.status}`)
    const mid = (await call('GET', `/products/${product.slug}`)).data.stock
    expect(mid === product.stock - 2, `kho sau đặt ${mid} ≠ ${product.stock - 2}`)
    const cancel = await call('PUT', `/orders/${order.data.id}/cancel`, { token: anh })
    expect(cancel.status === 200, `hủy đơn trả ${cancel.status}`)
    const after = (await call('GET', `/products/${product.slug}`)).data.stock
    expect(after === product.stock, `kho sau hủy ${after} ≠ ${product.stock}`)
    return `${product.name}: ${product.stock} → ${mid} → ${after}`
  })

  await check('Đơn chỉ hủy được khi "Chờ xử lý"', async () => {
    const orders = (await call('GET', '/orders/me', { token: anh, query: { pageSize: 50 } })).data.items
    const shipped = orders.find((o) => o.status !== 'pending')
    const res = await call('PUT', `/orders/${shipped.id}/cancel`, { token: anh })
    expect(res.status === 400, `hủy đơn ${shipped.status} trả ${res.status}`)
    return `đơn ${shipped.status}: "${res.data.message}"`
  })

  // --- Cai dat & trang chu ---
  await check('Đổi capacity → lưới giờ trống đổi ngay', async () => {
    // Khung bookedTime da co 1 lich (dat o buoc dau) -> capacity 1 thi phai kin
    const slotsAt = async () =>
      (await call('GET', '/appointments/availability', { query: { date: D, serviceId: service.id } })).data
    const time = bookedTime
    const before = await slotsAt()
    expect(before.find((s) => s.time === time).available, `khung ${time} đã kín từ trước`)
    await call('PUT', '/settings', { token: admin, body: { capacity: 1 } })
    const after = await slotsAt()
    await call('PUT', '/settings', { token: admin, body: { capacity: settings.capacity } })
    expect(after.find((s) => s.time === time).available === false, `capacity 1 nhưng ${time} vẫn trống`)
    return `khung ${time}: trống (capacity ${settings.capacity}) → kín (capacity 1)`
  })

  await check('Sửa nội dung trang chủ → GET /home-content trả nội dung mới', async () => {
    const original = (await call('GET', '/home-content')).data
    const title = `Khuyến mãi nghiệm thu ${Date.now()}`
    await call('PUT', '/home-content', { token: admin, body: { promoTitle: title } })
    const now = (await call('GET', '/home-content')).data
    await call('PUT', '/home-content', { token: admin, body: { promoTitle: original.promoTitle } })
    expect(now.promoTitle === title, 'không thấy tiêu đề mới')
  })

  await check('Dashboard có số liệu seed (60 lịch hẹn, 40 đơn hàng)', async () => {
    const res = await call('GET', '/admin/reports/summary', {
      token: admin,
      query: { preset: 'custom', from: dayKey(-120), to: dayKey(60) },
    })
    expect(res.status === 200, `trả ${res.status}`)
    // Script da them lich / don o tren nen so lieu >= seed
    expect(res.data.appointmentsTotal >= 60, `chỉ có ${res.data.appointmentsTotal} lịch`)
    expect(res.data.ordersTotal >= 40, `chỉ có ${res.data.ordersTotal} đơn`)
    return `${res.data.appointmentsTotal} lịch hẹn, ${res.data.ordersTotal} đơn, doanh thu ${res.data.totalRevenue.toLocaleString('vi-VN')} đ`
  })

  await check('Mọi lỗi trả { message, code } với message tiếng Việt', async () => {
    const samples = [
      await call('POST', '/auth/login', { body: { email: 'anh@gmail.com', password: 'sai' } }),
      await call('GET', '/products/khong-ton-tai'),
      await call('GET', '/admin/users', { token: anh }),
      await call('POST', '/appointments', { token: anh, body: {} }),
    ]
    for (const r of samples) {
      expect(r.status >= 400, `trả ${r.status}`)
      expect(typeof r.data?.message === 'string' && r.data.code != null, `thiếu message/code: ${r.raw}`)
      expect(VIETNAMESE.test(r.data.message), `"${r.data.message}" không phải tiếng Việt`)
    }
    return samples.map((r) => r.status).join(', ')
  })

  const failed = results.filter((r) => !r.ok)
  for (const r of results) {
    console.log(`${r.ok ? 'ĐẠT ' : 'LỖI '} | ${r.name}${r.detail ? ` | ${r.detail}` : ''}`)
  }
  console.log(`\n${results.length - failed.length}/${results.length} mục đạt`)
  process.exit(failed.length ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
