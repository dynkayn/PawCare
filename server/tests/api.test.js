// Test tu dong cho API PawCare (chay: npm test).
// Dung CSDL rieng `pawcare_test` (xem vitest.config.js) - nap lai du lieu mau truoc khi chay.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { SEED_NEWS } from '../src/seed/data.js'
import { Appointment } from '../src/models/Appointment.js'
import { Product } from '../src/models/Product.js'
import { fromLocal, toLocal } from '../src/utils/datetime.js'

let app
let adminToken
let anhToken // khach usr-cus-1, co pet-1, pet-2, pet-3
let ngocToken // khach usr-cus-2, co pet-4, pet-5

const api = () => request(app)
const auth = (token) => ({ Authorization: `Bearer ${token}` })

// Ngay theo gio VN, cach hom nay `n` ngay (dang YYYY-MM-DD)
function dayFromNow(n) {
  return toLocal(new Date(Date.now() + n * 86400000)).dateKey
}
const at = (date, time) => fromLocal(date, time).toISOString()

async function login(email, password) {
  const res = await api().post('/api/auth/login').send({ email, password })
  expect(res.status).toBe(200)
  return res.body.token
}

function book(token, body) {
  return api().post('/api/appointments').set(auth(token)).send(body)
}

function order(token, items) {
  return api()
    .post('/api/orders')
    .set(auth(token))
    .send({ name: 'Trần Minh Anh', phone: '0901234567', address: '123 Nguyễn Văn Linh, Q7', items })
}

// Ngay dung de test dat lich: xoa het lich trong ngay de ket qua on dinh
const D = dayFromNow(3)

beforeAll(async () => {
  await connectDb()
  await seedAll()
  await Appointment.deleteMany({
    startTime: { $gte: fromLocal(D, '00:00'), $lt: fromLocal(dayFromNow(4), '00:00') },
  })
  app = createApp()
  adminToken = await login('admin@pawcare.vn', 'admin123')
  anhToken = await login('anh@gmail.com', 'khach123')
  ngocToken = await login('ngoc@gmail.com', 'khach123')
})

afterAll(async () => {
  await disconnectDb()
})

describe('Xac thuc & phan quyen', () => {
  it('sai mat khau -> 401', async () => {
    const res = await api().post('/api/auth/login').send({ email: 'anh@gmail.com', password: 'sai12345' })
    expect(res.status).toBe(401)
  })

  it('khach goi API admin -> 403', async () => {
    const res = await api().get('/api/orders').set(auth(anhToken))
    expect(res.status).toBe(403)
  })

  it('khach khong sua duoc thu cung cua nguoi khac', async () => {
    const res = await api().delete('/api/pets/pet-4').set(auth(anhToken))
    expect(res.status).toBe(404)
  })
})

describe('Loi 1 - Dat lich phai hop le', () => {
  it('chan ngay da qua', async () => {
    const res = await book(anhToken, { serviceId: 'srv-7', petId: 'pet-1', startTime: at(dayFromNow(-1), '10:00') })
    expect(res.status).toBe(400)
  })

  it('chan gio ngoai gio mo cua (23:00)', async () => {
    const res = await book(anhToken, { serviceId: 'srv-7', petId: 'pet-1', startTime: at(D, '23:00') })
    expect(res.status).toBe(400)
  })

  it('chan dich vu ket thuc sau gio dong cua (90 phut luc 19:00)', async () => {
    const res = await book(anhToken, { serviceId: 'srv-1', petId: 'pet-1', startTime: at(D, '19:00') })
    expect(res.status).toBe(400)
  })

  it('chan gio le khong dung khung (10:07)', async () => {
    const res = await book(anhToken, { serviceId: 'srv-7', petId: 'pet-1', startTime: at(D, '10:07') })
    expect(res.status).toBe(400)
  })

  it('chan dat truoc qua 30 ngay', async () => {
    const res = await book(anhToken, { serviceId: 'srv-7', petId: 'pet-1', startTime: at(dayFromNow(40), '10:00') })
    expect(res.status).toBe(400)
  })

  it('chan dich vu dang an', async () => {
    await api().patch('/api/services/srv-8/toggle').set(auth(adminToken))
    const res = await book(anhToken, { serviceId: 'srv-8', petId: 'pet-1', startTime: at(D, '10:00') })
    await api().patch('/api/services/srv-8/toggle').set(auth(adminToken))
    expect(res.status).toBe(404)
  })

  it('cung 1 be khong dat 2 lich chong gio', async () => {
    const first = await book(anhToken, { serviceId: 'srv-1', petId: 'pet-1', startTime: at(D, '09:00') })
    expect(first.status).toBe(201)
    const overlap = await book(anhToken, { serviceId: 'srv-7', petId: 'pet-1', startTime: at(D, '10:00') })
    expect(overlap.status).toBe(409)
  })

  it('dat lich hop le van thanh cong va tinh gia theo can nang', async () => {
    const res = await book(anhToken, { serviceId: 'srv-1', petId: 'pet-2', startTime: at(D, '13:00') })
    expect(res.status).toBe(201)
    expect(res.body.totalPrice).toBeGreaterThan(0)
  })

  it('luu tru 24h van dat duoc du qua gio dong cua', async () => {
    const res = await book(anhToken, { serviceId: 'srv-9', petId: 'pet-3', startTime: at(D, '17:00') })
    expect(res.status).toBe(201)
  })
})

describe('Loi 5 - Gio trong tinh theo thoi luong dich vu', () => {
  it('khong hien khung dung gio dong cua va khung khong du thoi gian', async () => {
    const res = await api().get(`/api/appointments/availability?date=${D}&serviceId=srv-1`)
    expect(res.status).toBe(200)
    const times = res.body.map((s) => s.time)
    expect(times).not.toContain('20:00')
    expect(times).not.toContain('19:00') // 19:00 + 90 phut > 20:00
    expect(times).toContain('18:30')
  })

  it('lich dai chiem cho ca cac khung phia sau', async () => {
    // capacity = 3: lap day 15:00-16:30 bang 3 lich grooming 90 phut
    const results = await Promise.all([
      book(anhToken, { serviceId: 'srv-1', petId: 'pet-3', startTime: at(D, '15:00') }),
      book(ngocToken, { serviceId: 'srv-1', petId: 'pet-4', startTime: at(D, '15:00') }),
      book(ngocToken, { serviceId: 'srv-1', petId: 'pet-5', startTime: at(D, '15:00') }),
    ])
    expect(results.filter((r) => r.status === 201).length).toBe(3)

    const res = await api().get(`/api/appointments/availability?date=${D}&serviceId=srv-7`)
    const slot = (t) => res.body.find((s) => s.time === t)
    expect(slot('15:00').available).toBe(false)
    expect(slot('16:00').available).toBe(false) // truoc day bi bao trong nham
    expect(slot('16:30').available).toBe(true)
  })
})

describe('Loi 2 - Doi lich phai hop le', () => {
  it('chan doi lich vao qua khu', async () => {
    const created = await book(anhToken, { serviceId: 'srv-7', petId: 'pet-2', startTime: at(D, '17:00') })
    expect(created.status).toBe(201)
    const res = await api()
      .put(`/api/appointments/${created.body.id}/reschedule`)
      .set(auth(anhToken))
      .send({ startTime: at(dayFromNow(-1), '10:00') })
    expect(res.status).toBe(400)
  })

  it('khong doi duoc lich da hoan thanh', async () => {
    const created = await book(anhToken, { serviceId: 'srv-7', petId: 'pet-2', startTime: at(D, '18:00') })
    const id = created.body.id
    await api().put(`/api/appointments/${id}/status`).set(auth(adminToken)).send({ status: 'confirmed' })
    await api().put(`/api/appointments/${id}/status`).set(auth(adminToken)).send({ status: 'completed' })
    const res = await api()
      .put(`/api/appointments/${id}/reschedule`)
      .set(auth(anhToken))
      .send({ startTime: at(dayFromNow(5), '10:00') })
    expect(res.status).toBe(400)
    const after = await Appointment.findById(id)
    expect(after.status).toBe('completed')
  })
})

describe('Loi 3 & 4 - Don hang va ton kho', () => {
  it('khong ban vuot kho khi tach 1 san pham thanh 2 dong', async () => {
    await Product.updateOne({ _id: 'prd-6' }, { $set: { stock: 4, isActive: true } })
    const res = await order(anhToken, [
      { productId: 'prd-6', qty: 4 },
      { productId: 'prd-6', qty: 4 },
    ])
    expect(res.status).toBe(409)
    expect((await Product.findById('prd-6')).stock).toBe(4)
  })

  it('nhieu nguoi dat cung luc khong lam ton kho bi am', async () => {
    await Product.updateOne({ _id: 'prd-26' }, { $set: { stock: 4, isActive: true } })
    const results = await Promise.all(
      Array.from({ length: 6 }, () => order(anhToken, [{ productId: 'prd-26', qty: 4 }]))
    )
    expect(results.filter((r) => r.status === 201).length).toBe(1)
    expect((await Product.findById('prd-26')).stock).toBe(0)
  })

  it('khong mua duoc san pham dang an', async () => {
    await Product.updateOne({ _id: 'prd-1' }, { $set: { isActive: false, stock: 10 } })
    const res = await order(anhToken, [{ productId: 'prd-1', qty: 1 }])
    await Product.updateOne({ _id: 'prd-1' }, { $set: { isActive: true } })
    expect(res.status).toBe(404)
  })

  it('huy don thi hoan kho dung 1 lan', async () => {
    await Product.updateOne({ _id: 'prd-2' }, { $set: { stock: 10, isActive: true } })
    const created = await order(anhToken, [{ productId: 'prd-2', qty: 3 }])
    expect(created.status).toBe(201)
    const id = created.body.id
    await Promise.all([
      api().put(`/api/orders/${id}/cancel`).set(auth(anhToken)),
      api().put(`/api/orders/${id}/cancel`).set(auth(anhToken)),
    ])
    expect((await Product.findById('prd-2')).stock).toBe(10)
  })

  it('gia lay tu server, bo qua gia khach gui len', async () => {
    const product = await Product.findById('prd-3')
    const res = await api()
      .post('/api/orders')
      .set(auth(anhToken))
      .send({ name: 'Anh', phone: '0901234567', address: '123 ABC Q1', items: [{ productId: 'prd-3', qty: 1, price: 1 }] })
    expect(res.status).toBe(201)
    expect(res.body.items[0].price).toBe(product.salePrice ?? product.price)
  })
})

describe('Loi 6 - Tim kiem khong dau', () => {
  it('"meo" cho ket qua giong "mèo"', async () => {
    const noTone = await api().get('/api/products?search=meo&pageSize=100')
    const withTone = await api().get(`/api/products?search=${encodeURIComponent('mèo')}&pageSize=100`)
    expect(noTone.body.total).toBeGreaterThan(0)
    expect(noTone.body.total).toBe(withTone.body.total)
  })

  it('"cat ve sinh" tim ra "Cát vệ sinh"', async () => {
    const res = await api().get(`/api/products?search=${encodeURIComponent('cat ve sinh')}`)
    expect(res.body.total).toBeGreaterThan(0)
  })

  it('tim dich vu khong dau', async () => {
    const res = await api().get(`/api/services?search=${encodeURIComponent('tiem phong')}`)
    expect(res.body.total).toBeGreaterThan(0)
  })
})

describe('Loi 7 - Danh muc trung ten', () => {
  it('chan tao danh muc trung ten danh muc mau', async () => {
    const res = await api()
      .post('/api/categories')
      .set(auth(adminToken))
      .send({ name: 'Thức ăn hạt' })
    expect(res.status).toBe(409)
  })

  it('chan trung khi chi khac dau / hoa thuong', async () => {
    const res = await api().post('/api/categories').set(auth(adminToken)).send({ name: 'THUC AN HAT' })
    expect(res.status).toBe(409)
  })
})

describe('Chatbot dat lich that', () => {
  const chat = (body, token) => {
    const r = api().post('/api/chat')
    return (token ? r.set(auth(token)) : r).send({ sessionId: 'test', ...body })
  }
  const blockOf = (res, type) => res.body.blocks.find((b) => b.type === type)

  it('chua dang nhap thi nhac dang nhap', async () => {
    const res = await chat({ message: 'Đặt lịch' })
    expect(res.status).toBe(200)
    expect(blockOf(res, 'link')?.to).toBe('/dang-nhap')
  })

  it('di het cac buoc va tao lich hen that trong CSDL', async () => {
    // 1) Hoi dat lich -> danh sach dich vu
    const step1 = await chat({ message: 'Đặt lịch' }, anhToken)
    const services = blockOf(step1, 'slots')
    expect(services.action).toBe('select_service')

    // 2) Chon dich vu -> danh sach thu cung cua minh
    const step2 = await chat(
      { action: { name: services.action, payload: { ...services.payload, value: 'srv-7' } } },
      anhToken
    )
    const pets = blockOf(step2, 'slots')
    expect(pets.action).toBe('select_pet')
    expect(pets.items.map((i) => i.value)).toEqual(expect.arrayContaining(['pet-1', 'pet-2', 'pet-3']))

    // 3) Chon thu cung -> danh sach ngay
    const step3 = await chat(
      { action: { name: pets.action, payload: { ...pets.payload, value: 'pet-1' } } },
      anhToken
    )
    const days = blockOf(step3, 'slots')
    expect(days.action).toBe('select_date')
    expect(days.items.map((i) => i.value)).toContain(D)

    // 4) Chon ngay -> khung gio
    const step4 = await chat(
      { action: { name: days.action, payload: { ...days.payload, value: D } } },
      anhToken
    )
    const slots = blockOf(step4, 'slots')
    expect(slots.action).toBe('select_slot')
    expect(slots.items.find((i) => i.value === '11:00')?.disabled).toBe(false)

    // 5) Chon gio -> the xac nhan co du thong tin
    const step5 = await chat(
      { action: { name: slots.action, payload: { ...slots.payload, value: '11:00' } } },
      anhToken
    )
    const confirm = blockOf(step5, 'confirm')
    expect(confirm.summary).toMatchObject({ serviceId: 'srv-7', petId: 'pet-1', date: D, time: '11:00' })
    expect(confirm.summary.price).toBeGreaterThan(0)

    // 6) Xac nhan -> tao lich that
    const step6 = await chat(
      { action: { name: 'confirm_appointment', payload: confirm.summary } },
      anhToken
    )
    const done = blockOf(step6, 'appointment')
    expect(done?.details?.id).toBeTruthy()
    const saved = await Appointment.findById(done.details.id)
    expect(saved).not.toBeNull()
    expect(saved.petId).toBe('pet-1')
    expect(saved.startTime.toISOString()).toBe(at(D, '11:00'))

    // Bam xac nhan lan 2 -> khong tao trung, bao ly do
    const again = await chat(
      { action: { name: 'confirm_appointment', payload: confirm.summary } },
      anhToken
    )
    expect(blockOf(again, 'appointment')).toBeUndefined()
    expect(again.body.blocks[0].text).toContain('Chưa đặt được lịch')
  })

  it('khong dat duoc bang thu cung cua nguoi khac', async () => {
    const res = await chat(
      {
        action: {
          name: 'confirm_appointment',
          payload: { serviceId: 'srv-7', petId: 'pet-4', date: D, time: '12:00' },
        },
      },
      anhToken
    )
    expect(blockOf(res, 'appointment')).toBeUndefined()
    expect(await Appointment.countDocuments({ petId: 'pet-4', startTime: fromLocal(D, '12:00') })).toBe(0)
  })
})

describe('Loi 8 - Gioi han pageSize', () => {
  it('pageSize toi da 100', async () => {
    const res = await api().get('/api/products?pageSize=100000')
    expect(res.status).toBe(200)
    expect(res.body.pageSize).toBe(100)
  })

  it('page am duoc dua ve 1', async () => {
    const res = await api().get('/api/products?page=-1')
    expect(res.body.page).toBe(1)
  })
})

describe('Tin tuc', () => {
  it('danh sach cong khai, moi nhat truoc, co phan trang', async () => {
    const res = await api().get('/api/news')
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(SEED_NEWS.length)
    expect(res.body.items).toHaveLength(12)
    // Danh sach khong kem noi dung bai viet
    expect(res.body.items[0].content).toBeUndefined()
    const dates = res.body.items.map((n) => new Date(n.publishedAt).getTime())
    expect([...dates].sort((a, b) => b - a)).toEqual(dates)
    expect(res.body.items[0]._id).toBeUndefined()
  })

  it('loc theo loai va phan trang', async () => {
    const promo = await api().get('/api/news?type=promotion')
    expect(promo.body.total).toBe(SEED_NEWS.filter((n) => n.type === 'promotion').length)
    expect(promo.body.items.every((n) => n.type === 'promotion')).toBe(true)

    const page2 = await api().get('/api/news?pageSize=4&page=2')
    expect(page2.body.items).toHaveLength(4)
    expect(page2.body.page).toBe(2)
  })

  it('loai khong hop le thi bo qua bo loc', async () => {
    const res = await api().get('/api/news?type=abc')
    expect(res.body.total).toBe(SEED_NEWS.length)
  })

  it('chi tiet bai viet va 404 tieng Viet', async () => {
    const ok = await api().get('/api/news/news-2')
    expect(ok.status).toBe(200)
    expect(ok.body.title).toBe('Hướng dẫn tắm đúng cách cho chó con')
    expect(ok.body.content).toContain('## Các bước tắm')

    const missing = await api().get('/api/news/khong-co')
    expect(missing.status).toBe(404)
    expect(missing.body.message).toBe('Không tìm thấy bài viết')
  })
})

describe('Thong tin dich vu', () => {
  it('chi tiet co anh phu, bao gom, quy trinh, luu y', async () => {
    const res = await api().get('/api/services/srv-2')
    expect(res.status).toBe(200)
    expect(res.body.steps).toHaveLength(11)
    expect(res.body.includes.length).toBeGreaterThan(0)
    expect(res.body.gallery.length).toBeGreaterThan(0)
    expect(res.body.suitableFor).not.toBe('')
  })

  it('admin luu lai dich vu mau (khoang can nang cham nhau) va sua duoc thong tin', async () => {
    const { body: service } = await api().get('/api/services/srv-6')
    const res = await api()
      .put('/api/services/srv-6')
      .set(auth(adminToken))
      .send({ ...service, includes: ['Soi da'], notes: [] })
    expect(res.status).toBe(200)
    expect(res.body.includes).toEqual(['Soi da'])
    expect(res.body.notes).toEqual([])
    expect(res.body.steps).toEqual(service.steps)
  })

  it('khoang can nang chong lan that su van bi tu choi', async () => {
    const { body: service } = await api().get('/api/services/srv-6')
    const res = await api()
      .put('/api/services/srv-6')
      .set(auth(adminToken))
      .send({ ...service, priceTiers: [{ minKg: 0, maxKg: 10, price: 1000 }, { minKg: 5, maxKg: 20, price: 2000 }] })
    expect(res.status).toBe(400)
  })
})
