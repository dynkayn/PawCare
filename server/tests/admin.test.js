// Test tu dong cho bao cao, lien he, nhan tin, noi dung trang chu, cai dat
// va cac luong trang thai lich hen / don hang (chay: npm test).
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { Appointment } from '../src/models/Appointment.js'
import { Product } from '../src/models/Product.js'
import { Service } from '../src/models/Service.js'
import { fromLocal, toLocal } from '../src/utils/datetime.js'

let app
let adminToken
let anhToken // khach usr-cus-1, co pet-1, pet-2, pet-3
let ngocToken // khach usr-cus-2, co pet-4, pet-5

const api = () => request(app)
const auth = (token) => ({ Authorization: `Bearer ${token}` })
const HOUR = 3600000

function dayFromNow(n) {
  return toLocal(new Date(Date.now() + n * 86400000)).dateKey
}

async function login(email, password) {
  const res = await api().post('/api/auth/login').send({ email, password })
  expect(res.status).toBe(200)
  return res.body.token
}

// Tao thang lich hen trong CSDL (bo qua kiem tra gio cua API) de dung moc thoi gian tuy y
function insertAppointment({ id, userId = 'usr-cus-1', petId = 'pet-1', serviceId = 'srv-1', start, minutes = 60, status = 'pending' }) {
  return Appointment.create({
    _id: id,
    userId,
    petId,
    serviceId,
    startTime: start,
    endTime: new Date(start.getTime() + minutes * 60000),
    status,
    totalPrice: 150000,
  })
}

async function anyProductInStock(min = 5) {
  return Product.findOne({ isActive: true, stock: { $gte: min } }).lean()
}

function placeOrder(token, productId, qty = 1) {
  return api()
    .post('/api/orders')
    .set(auth(token))
    .send({
      name: 'Trần Minh Anh',
      phone: '0901234567',
      address: '123 Nguyễn Văn Linh, Q7',
      items: [{ productId, qty }],
    })
}

beforeAll(async () => {
  await connectDb()
  await seedAll()
  app = createApp()
  adminToken = await login('admin@pawcare.vn', 'admin123')
  anhToken = await login('anh@gmail.com', 'khach123')
  ngocToken = await login('ngoc@gmail.com', 'khach123')
})

afterAll(async () => {
  await disconnectDb()
})

// ---------------------------------------------------------------------------
describe('Bao cao (dashboard)', () => {
  const REPORTS = ['summary', 'revenue', 'by-service', 'top-products', 'peak-hours', 'low-stock', 'transactions']
  // Khoang 120 ngay gan nhat bao tron du lieu mau (90 ngay)
  const range = () => ({ preset: 'custom', from: dayFromNow(-120), to: dayFromNow(30) })

  it('chi admin moi xem duoc', async () => {
    for (const name of REPORTS) {
      const anon = await api().get(`/api/admin/reports/${name}`)
      expect(anon.status, name).toBe(401)
      const customer = await api().get(`/api/admin/reports/${name}`).set(auth(anhToken))
      expect(customer.status, name).toBe(403)
    }
  })

  it('summary khop voi du lieu trong CSDL', async () => {
    const { from, to } = range()
    const res = await api().get('/api/admin/reports/summary').query(range()).set(auth(adminToken))
    expect(res.status).toBe(200)

    const appointments = await Appointment.find({
      startTime: { $gte: fromLocal(from, '00:00'), $lte: fromLocal(to, '23:59') },
    }).lean()
    const active = appointments.filter((a) => a.status !== 'cancelled')
    expect(res.body.appointmentsTotal).toBe(appointments.length)
    expect(res.body.appointmentsCancelled).toBe(appointments.length - active.length)
    expect(res.body.serviceRevenue).toBe(active.reduce((s, a) => s + a.totalPrice, 0))
    expect(res.body.totalRevenue).toBe(res.body.serviceRevenue + res.body.productRevenue)
    expect(res.body.ordersTotal).toBeGreaterThan(0)
    expect(res.body.cancelRate).toBe(Math.round(((appointments.length - active.length) / appointments.length) * 100))
    expect(res.body.comparison).toHaveProperty('totalRevenue')
  })

  it('doanh thu theo ngay cong lai bang tong doanh thu', async () => {
    const [summary, revenue] = await Promise.all([
      api().get('/api/admin/reports/summary').query(range()).set(auth(adminToken)),
      api().get('/api/admin/reports/revenue').query(range()).set(auth(adminToken)),
    ])
    expect(revenue.status).toBe(200)
    expect(revenue.body).toHaveLength(151) // 120 ngay truoc + hom nay + 30 ngay sau
    const sum = revenue.body.reduce((s, d) => s + d.service + d.product, 0)
    expect(sum).toBe(summary.body.totalRevenue)
    expect(revenue.body[0]).toMatchObject({ date: dayFromNow(-120) })
  })

  it('ty trong dich vu, top san pham, khung gio dong khach, sap het hang', async () => {
    const q = range()
    const [byService, top, peak, low] = await Promise.all([
      api().get('/api/admin/reports/by-service').query(q).set(auth(adminToken)),
      api().get('/api/admin/reports/top-products').query(q).set(auth(adminToken)),
      api().get('/api/admin/reports/peak-hours').query(q).set(auth(adminToken)),
      api().get('/api/admin/reports/low-stock').query({ threshold: 10 }).set(auth(adminToken)),
    ])

    const percent = byService.body.reduce((s, r) => s + r.percent, 0)
    expect(percent).toBeGreaterThanOrEqual(97) // lam tron tung dong
    expect(percent).toBeLessThanOrEqual(103)

    expect(top.body.length).toBeLessThanOrEqual(5)
    const qtys = top.body.map((p) => p.qty)
    expect([...qtys].sort((a, b) => b - a)).toEqual(qtys)

    const hours = peak.body.map((p) => p.hour)
    expect([...hours].sort()).toEqual(hours)

    expect(low.body.length).toBeGreaterThan(0)
    expect(low.body.every((p) => p.stock <= 10)).toBe(true)
  })

  it('dashboard cap nhat ngay khi co lich hen moi', async () => {
    const q = range()
    const before = await api().get('/api/admin/reports/summary').query(q).set(auth(adminToken))
    await insertAppointment({ id: 'apt-report-1', start: fromLocal(dayFromNow(2), '09:00') })
    const after = await api().get('/api/admin/reports/summary').query(q).set(auth(adminToken))
    expect(after.body.appointmentsTotal).toBe(before.body.appointmentsTotal + 1)
    expect(after.body.appointmentsPending).toBe(before.body.appointmentsPending + 1)
    expect(after.body.serviceRevenue).toBe(before.body.serviceRevenue + 150000)
  })
})

// ---------------------------------------------------------------------------
describe('Huy lich hen theo moc 2 gio', () => {
  it('con duoi 2 gio thi khong huy duoc', async () => {
    await insertAppointment({ id: 'apt-near', start: new Date(Date.now() + 1 * HOUR) })
    const res = await api().put('/api/appointments/apt-near/cancel').set(auth(anhToken))
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Chỉ hủy được khi còn trên 2 giờ trước giờ hẹn')
    expect((await Appointment.findById('apt-near')).status).toBe('pending')
  })

  it('con tren 2 gio thi huy duoc', async () => {
    await insertAppointment({ id: 'apt-far', start: new Date(Date.now() + 5 * HOUR) })
    const res = await api().put('/api/appointments/apt-far/cancel').set(auth(anhToken))
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('cancelled')
  })

  it('khong huy duoc lich cua nguoi khac, lich da huy hoac da hoan thanh', async () => {
    await insertAppointment({ id: 'apt-other', start: new Date(Date.now() + 5 * HOUR) })
    expect((await api().put('/api/appointments/apt-other/cancel').set(auth(ngocToken))).status).toBe(404)

    const again = await api().put('/api/appointments/apt-far/cancel').set(auth(anhToken))
    expect(again.status).toBe(400)
    expect(again.body.message).toBe('Lịch hẹn đã bị hủy')

    await insertAppointment({ id: 'apt-done', start: new Date(Date.now() + 5 * HOUR), status: 'completed' })
    const done = await api().put('/api/appointments/apt-done/cancel').set(auth(anhToken))
    expect(done.status).toBe(400)
  })
})

// ---------------------------------------------------------------------------
describe('Luong trang thai lich hen (admin)', () => {
  const setStatus = (id, status) =>
    api().put(`/api/appointments/${id}/status`).set(auth(adminToken)).send({ status })

  it('pending -> completed (bo qua confirmed) tra 400', async () => {
    await insertAppointment({ id: 'apt-flow', start: fromLocal(dayFromNow(4), '10:00') })
    const res = await setStatus('apt-flow', 'completed')
    expect(res.status).toBe(400)
    expect(res.body.message).toContain('Không thể chuyển trạng thái')
  })

  it('pending -> confirmed -> completed thi tu danh dau da thu tien', async () => {
    expect((await setStatus('apt-flow', 'confirmed')).status).toBe(200)
    const done = await setStatus('apt-flow', 'completed')
    expect(done.status).toBe(200)
    expect(done.body.paymentStatus).toBe('paid')
    expect(done.body.paidAt).toBeTruthy()
  })

  it('completed -> pending va cancelled -> confirmed tra 400', async () => {
    expect((await setStatus('apt-flow', 'pending')).status).toBe(400)
    await insertAppointment({ id: 'apt-cxl', start: fromLocal(dayFromNow(4), '11:00'), status: 'cancelled' })
    expect((await setStatus('apt-cxl', 'confirmed')).status).toBe(400)
  })

  it('trang thai khong co trong danh sach tra 400, khach goi tra 403', async () => {
    expect((await setStatus('apt-cxl', 'abc')).status).toBe(400)
    const customer = await api()
      .put('/api/appointments/apt-cxl/status')
      .set(auth(anhToken))
      .send({ status: 'confirmed' })
    expect(customer.status).toBe(403)
  })
})

// ---------------------------------------------------------------------------
describe('Luong trang thai don hang', () => {
  const setStatus = (id, status) =>
    api().put(`/api/orders/${id}/status`).set(auth(adminToken)).send({ status })

  it('pending -> completed (bo qua shipping) tra 400', async () => {
    const product = await anyProductInStock()
    const order = await placeOrder(anhToken, product.id ?? product._id)
    expect(order.status).toBe(201)
    const res = await setStatus(order.body.id, 'completed')
    expect(res.status).toBe(400)
  })

  it('pending -> shipping -> completed, khach khong huy duoc khi dang giao', async () => {
    const product = await anyProductInStock()
    const order = await placeOrder(anhToken, product.id ?? product._id)
    expect((await setStatus(order.body.id, 'shipping')).status).toBe(200)

    const cancel = await api().put(`/api/orders/${order.body.id}/cancel`).set(auth(anhToken))
    expect(cancel.status).toBe(400)
    expect(cancel.body.message).toBe('Chỉ hủy được đơn hàng đang chờ xử lý')

    const done = await setStatus(order.body.id, 'completed')
    expect(done.status).toBe(200)
    expect(done.body.paymentStatus).toBe('paid')
    expect((await setStatus(order.body.id, 'pending')).status).toBe(400)
  })

  it('admin huy don dang giao thi hoan kho', async () => {
    const product = await anyProductInStock()
    const id = product.id ?? product._id
    const order = await placeOrder(anhToken, id, 2)
    await setStatus(order.body.id, 'shipping')
    const before = (await Product.findById(id)).stock
    expect((await setStatus(order.body.id, 'cancelled')).status).toBe(200)
    expect((await Product.findById(id)).stock).toBe(before + 2)
    expect((await setStatus(order.body.id, 'shipping')).status).toBe(400)
  })
})

// ---------------------------------------------------------------------------
describe('Cai dat cua hang anh huong gio trong', () => {
  const D = dayFromNow(6)

  it('giam capacity thi khung da co lich bi khoa ngay', async () => {
    await Appointment.deleteMany({
      startTime: { $gte: fromLocal(D, '00:00'), $lt: fromLocal(dayFromNow(7), '00:00') },
    })
    const service = await Service.findOne({ type: { $ne: 'boarding' }, isActive: true }).lean()
    const serviceId = String(service._id)
    await insertAppointment({ id: 'apt-cap', serviceId, start: fromLocal(D, '09:00'), minutes: service.duration })

    const slotAt = async (time) => {
      const res = await api().get('/api/appointments/availability').query({ date: D, serviceId })
      return res.body.find((s) => s.time === time)
    }
    expect((await slotAt('09:00')).available).toBe(true)

    const res = await api().put('/api/settings').set(auth(adminToken)).send({ capacity: 1 })
    expect(res.status).toBe(200)
    expect(res.body.capacity).toBe(1)
    expect((await slotAt('09:00')).available).toBe(false)

    await api().put('/api/settings').set(auth(adminToken)).send({ capacity: 3 })
    expect((await slotAt('09:00')).available).toBe(true)
  })

  it('doi slotStep thi luoi gio doi theo', async () => {
    await api().put('/api/settings').set(auth(adminToken)).send({ slotStep: 60 })
    const res = await api().get('/api/appointments/availability').query({ date: D })
    expect(res.body.map((s) => s.time).slice(0, 3)).toEqual(['08:00', '09:00', '10:00'])
    await api().put('/api/settings').set(auth(adminToken)).send({ slotStep: 30 })
  })

  it('gio mo cua sau gio dong cua tra 400; khach khong sua duoc', async () => {
    const bad = await api().put('/api/settings').set(auth(adminToken)).send({ openTime: '21:00' })
    expect(bad.status).toBe(400)
    const customer = await api().put('/api/settings').set(auth(anhToken)).send({ capacity: 9 })
    expect(customer.status).toBe(403)
  })
})

// ---------------------------------------------------------------------------
describe('Thong bao loi validate bang tieng Viet', () => {
  it('thieu truong bat buoc', async () => {
    const res = await api().post('/api/appointments').set(auth(anhToken)).send({})
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ message: 'Thiếu thông tin bắt buộc: "serviceId"', code: 400 })
  })

  it('gia tri enum la', async () => {
    const res = await api()
      .put('/api/appointments/apt-cxl/status')
      .set(auth(adminToken))
      .send({ status: 'abc' })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe(
      'Giá trị "abc" của "status" không hợp lệ (chỉ nhận: pending, confirmed, completed, cancelled)'
    )
  })

  it('message rieng trong schema van duoc uu tien', async () => {
    const res = await api().post('/api/newsletter').send({ email: 'sai' })
    expect(res.body.message).toBe('Email không hợp lệ')
  })
})

// ---------------------------------------------------------------------------
describe('Noi dung trang chu', () => {
  it('cong khai doc duoc; chi admin sua duoc', async () => {
    const res = await api().get('/api/home-content')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.banners)).toBe(true)
    const customer = await api().put('/api/home-content').set(auth(anhToken)).send({ promoTitle: 'x' })
    expect(customer.status).toBe(403)
  })

  it('sua mot phan thi giu nguyen phan con lai va hien ngay o GET', async () => {
    const before = (await api().get('/api/home-content')).body
    const res = await api()
      .put('/api/home-content')
      .set(auth(adminToken))
      .send({ promoTitle: 'Ưu đãi Tết 2027', intro: { title: 'Về PawCare', description: 'Mô tả mới' } })
    expect(res.status).toBe(200)

    const after = (await api().get('/api/home-content')).body
    expect(after.promoTitle).toBe('Ưu đãi Tết 2027')
    expect(after.intro).toEqual({ title: 'Về PawCare', description: 'Mô tả mới' })
    expect(after.banners).toEqual(before.banners)
    expect(after.galleryImages).toEqual(before.galleryImages)
  })

  it('anh thu vien bo link rong va toi da 12 anh; banner moi duoc cap id', async () => {
    const images = ['', '  ', ...Array.from({ length: 15 }, (_, i) => `/img/${i}.png`)]
    const res = await api()
      .put('/api/home-content')
      .set(auth(adminToken))
      .send({ galleryImages: images, banners: [{ title: 'Banner mới' }] })
    expect(res.body.galleryImages).toHaveLength(12)
    expect(res.body.galleryImages[0]).toBe('/img/0.png')
    expect(res.body.banners).toHaveLength(1)
    expect(res.body.banners[0].id).toMatch(/^banner-/)
    expect(res.body.banners[0].isActive).toBe(true)
    expect(res.body.banners[0].showText).toBe(false)
  })

  it('luu lua chon hien chu tren banner', async () => {
    const res = await api()
      .put('/api/home-content')
      .set(auth(adminToken))
      .send({ banners: [{ title: 'Ảnh chụp', showText: true }, { title: 'Ảnh có chữ', showText: false }] })
    expect(res.body.banners.map((b) => b.showText)).toEqual([true, false])
    const after = (await api().get('/api/home-content')).body
    expect(after.banners.map((b) => b.showText)).toEqual([true, false])
  })
})

// ---------------------------------------------------------------------------
describe('San pham / dich vu dang an', () => {
  it('danh dau noi bat khong lam san pham bi an', async () => {
    const doc = await Product.findOne({ isActive: true })
    const toggle = (body) => api().patch(`/api/products/${doc.id}/toggle`).set(auth(adminToken)).send(body)
    const res = await toggle({ isFeatured: !doc.isFeatured })
    expect(res.body).toMatchObject({ isActive: true, isFeatured: !doc.isFeatured })
    expect((await toggle({ isFeatured: doc.isFeatured })).body.isActive).toBe(true)
    expect((await toggle({ isActive: false })).body.isActive).toBe(false)
    expect((await toggle({ isActive: true })).body.isActive).toBe(true)
  })

  const cases = [
    ['products', () => Product.findOne({ isActive: true }), (d) => d.slug],
    ['services', () => Service.findOne({ isActive: true }), (d) => d.id],
  ]

  it.each(cases)('%s: khach khong xem duoc bang link hay includeHidden, admin thi xem duoc', async (path, find, key) => {
    const doc = await find()
    doc.isActive = false
    await doc.save()
    try {
      const detail = `/api/${path}/${key(doc)}`
      const list = `/api/${path}?includeHidden=true&pageSize=100`
      const has = (res) => res.body.items.some((x) => x.id === doc.id)

      expect((await api().get(detail)).status).toBe(404)
      expect((await api().get(detail).set(auth(anhToken))).status).toBe(404)
      expect(has(await api().get(list))).toBe(false)
      expect(has(await api().get(list).set(auth(anhToken)))).toBe(false)

      expect((await api().get(detail).set(auth(adminToken))).status).toBe(200)
      expect(has(await api().get(list).set(auth(adminToken)))).toBe(true)
    } finally {
      doc.isActive = true
      await doc.save()
    }
  })
})

// ---------------------------------------------------------------------------
// Ca 2 form dung chung bo dem chong spam 8 lan / gio / IP, nen tong so lan
// gui o 2 nhom duoi day phai <= 8 truoc test cuoi cung.
describe('Form lien he', () => {
  let contactId

  it('gui thanh cong khong can dang nhap', async () => {
    const res = await api()
      .post('/api/contact-requests')
      .send({ name: 'Nguyễn Văn B', phone: '0912345678', message: 'Tư vấn tắm cho mèo' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ status: 'new', email: '', source: 'website' })
    contactId = res.body.id
  })

  it('du lieu sai tra 400 voi thong bao tieng Viet', async () => {
    const res = await api()
      .post('/api/contact-requests')
      .send({ name: 'B', phone: '123', message: 'hi' })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/[ạảãáàâăđêôơư]/i)

    // Sai kieu o truong co nhieu kieu hop le (email) tung lam may chu tra 500
    const wrongType = await api()
      .post('/api/contact-requests')
      .send({ name: 'Nguyễn Văn B', phone: '0912345678', email: { a: 1 }, message: 'Tư vấn tắm cho mèo' })
    expect(wrongType.status).toBe(400)
  })

  it('admin xem, danh dau da xu ly, xoa; khach bi chan', async () => {
    expect((await api().get('/api/admin/contact-requests').set(auth(anhToken))).status).toBe(403)

    const list = await api().get('/api/admin/contact-requests').set(auth(adminToken))
    expect(list.status).toBe(200)
    expect(list.body.items.some((c) => c.id === contactId)).toBe(true)

    const done = await api()
      .put(`/api/admin/contact-requests/${contactId}`)
      .set(auth(adminToken))
      .send({ status: 'done' })
    expect(done.status).toBe(200)
    expect(done.body.status).toBe('done')

    const badStatus = await api()
      .put(`/api/admin/contact-requests/${contactId}`)
      .set(auth(adminToken))
      .send({ status: 'xyz' })
    expect(badStatus.status).toBe(400)

    expect((await api().delete(`/api/admin/contact-requests/${contactId}`).set(auth(adminToken))).status).toBe(200)
    expect((await api().delete(`/api/admin/contact-requests/${contactId}`).set(auth(adminToken))).status).toBe(404)
  })
})

describe('Dang ky nhan tin', () => {
  let subscriberId

  it('dang ky moi, email duoc chuan hoa chu thuong', async () => {
    const res = await api().post('/api/newsletter').send({ email: '  KhachMoi@Gmail.com ' })
    expect(res.status).toBe(201)
    expect(res.body.email).toBe('khachmoi@gmail.com')
    expect(res.body.status).toBe('active')
    subscriberId = res.body.id
  })

  it('dang ky lai khong bao loi va khong tao ban ghi trung', async () => {
    const res = await api().post('/api/newsletter').send({ email: 'khachmoi@gmail.com' })
    expect(res.body.alreadySubscribed).toBe(true)
    const list = await api().get('/api/admin/newsletter').set(auth(adminToken)).query({ search: 'khachmoi' })
    expect(list.body.total).toBe(1)
  })

  it('email sai tra 400', async () => {
    const res = await api().post('/api/newsletter').send({ email: 'khong-phai-email' })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Email không hợp lệ')
  })

  it('admin huy dang ky; khach dang ky lai thi kich hoat lai', async () => {
    const off = await api().put(`/api/admin/newsletter/${subscriberId}/unsubscribe`).set(auth(adminToken))
    expect(off.status).toBe(200)
    expect(off.body.status).toBe('unsubscribed')

    const again = await api().post('/api/newsletter').send({ email: 'khachmoi@gmail.com' })
    expect(again.body.reactivated).toBe(true)
    expect(again.body.status).toBe('active')
  })

  it('vuot 8 lan / gio thi bi chan 429', async () => {
    // Den day da gui 7 lan (1 o nhom thong bao loi + 2 lien he + 4 nhan tin): lan 8 qua, lan 9 bi chan
    let res
    for (let i = 0; i < 3; i += 1) {
      res = await api().post('/api/newsletter').send({ email: `spam${i}@gmail.com` })
    }
    expect(res.status).toBe(429)
    expect(res.body.message).toBe('Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau 1 giờ.')
  })
})
