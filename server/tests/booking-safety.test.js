// Dat lich dong thoi khong vuot suc chua; khong xoa duoc thu cung dang co lich; dang nhap sai khong lo email
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { Service } from '../src/models/Service.js'
import { getSettings } from '../src/services/settings.service.js'

let app, token, service, capacity

const call = (method, path, body) => request(app)[method](`/api${path}`).set({ Authorization: `Bearer ${token}` }).send(body)
const newPet = async (name) =>
  (await call('post', '/pets', { name, species: 'dog', breed: 'Poodle', birthDate: '2024-01-01', weight: 4 })).body.id
// 10h sang gio Viet Nam, sau `days` ngay
const at = (days, hour = 10) => {
  const date = new Date(Date.now() + days * 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
  return new Date(`${date}T${hour}:00:00+07:00`).toISOString()
}
const book = (petId, startTime) => call('post', '/appointments', { serviceId: String(service._id), petId, startTime })

beforeAll(async () => {
  await connectDb()
  await seedAll()
  app = createApp()
  token = (await request(app).post('/api/auth/login').send({ email: 'anh@gmail.com', password: 'khach123' })).body.token
  service = await Service.findOne({ type: { $ne: 'boarding' }, isActive: true })
  capacity = Number((await getSettings()).capacity)
})
afterAll(disconnectDb)

describe('Dat lich dong thoi', () => {
  it('dat cung luc chi nhan dung so cho', async () => {
    const pets = await Promise.all(Array.from({ length: capacity + 5 }, (_, i) => newPet(`Dong thoi ${i}`)))
    const results = await Promise.all(pets.map((id) => book(id, at(25))))
    expect(results.filter((r) => r.status === 201)).toHaveLength(capacity)
    expect(results.filter((r) => r.status === 409)).toHaveLength(5)
  })

  it('doi lich cung luc vao mot khung gio cung khong vuot suc chua', async () => {
    const booked = []
    for (let i = 0; i < capacity + 2; i += 1) {
      const res = await book(await newPet(`Doi lich ${i}`), at(10 + i))
      expect(res.status).toBe(201)
      booked.push(res.body.id)
    }
    const results = await Promise.all(
      booked.map((id) => call('put', `/appointments/${id}/reschedule`, { startTime: at(27) }))
    )
    expect(results.filter((r) => r.status === 200)).toHaveLength(capacity)
  })
})

describe('Xoa thu cung', () => {
  it('con lich sap toi thi chan, huy lich roi thi xoa duoc', async () => {
    const petId = await newPet('Co lich')
    const booked = await book(petId, at(20))
    const blocked = await call('delete', `/pets/${petId}`)
    expect(blocked.status).toBe(409)
    expect(blocked.body.message).toContain('lịch hẹn')
    await call('put', `/appointments/${booked.body.id}/cancel`)
    expect((await call('delete', `/pets/${petId}`)).status).toBe(200)
  })
})

describe('Dang nhap sai', () => {
  it('email khong ton tai va sai mat khau tra cung mot thong bao', async () => {
    const send = (email) => request(app).post('/api/auth/login').send({ email, password: 'sai-mat-khau1' })
    const unknown = await send('khong-co@gmail.com')
    const wrong = await send('anh@gmail.com')
    expect([unknown.status, wrong.status]).toEqual([401, 401])
    expect(unknown.body.message).toBe(wrong.body.message)
  })
})

describe('Cap nhat mot phan', () => {
  it('chi sua mot truong thi cac truong khac giu nguyen', async () => {
    const petId = await newPet('Giu ghi chu')
    await call('put', `/pets/${petId}`, { note: 'Dị ứng sữa' })
    const pet = await call('put', `/pets/${petId}`, { weight: 6 })
    expect(pet.body).toMatchObject({ weight: 6, note: 'Dị ứng sữa', name: 'Giu ghi chu' })

    const admin = (await request(app).post('/api/auth/login').send({ email: 'admin@pawcare.vn', password: 'admin123' })).body.token
    const auth = { Authorization: `Bearer ${admin}` }
    const product = (await request(app).get('/api/products')).body.items.find((p) => p.images.length > 0)
    const updated = await request(app).put(`/api/products/${product.id}`).set(auth).send({ stock: 7 })
    expect(updated.body).toMatchObject({ stock: 7, name: product.name, images: product.images })

    const before = (await request(app).get(`/api/services/${service._id}`)).body
    const svc = await request(app).put(`/api/services/${service._id}`).set(auth).send({ duration: before.duration })
    expect(svc.body).toMatchObject({ image: before.image, gallery: before.gallery, includes: before.includes })
  })
})
