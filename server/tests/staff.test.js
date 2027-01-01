// Test phan quyen nhan vien cua hang (role staff) va quan ly tai khoan nhan vien.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { Appointment } from '../src/models/Appointment.js'
import { ContactRequest } from '../src/models/ContactRequest.js'
import { fromLocal, toLocal } from '../src/utils/datetime.js'

let app
let adminToken
let staffToken
let customerToken

const api = () => request(app)
const auth = (token) => ({ Authorization: `Bearer ${token}` })

async function login(email, password) {
  const res = await api().post('/api/auth/login').send({ email, password })
  expect(res.status).toBe(200)
  return res.body
}

beforeAll(async () => {
  await connectDb()
  await seedAll()
  app = createApp()
  adminToken = (await login('admin@pawcare.vn', 'admin123')).token
  staffToken = (await login('nhanvien@pawcare.vn', 'nhanvien123')).token
  customerToken = (await login('anh@gmail.com', 'khach123')).token
})

afterAll(async () => {
  await disconnectDb()
})

describe('Nhan vien: duoc lam', () => {
  it('dang nhap tra ve role staff', async () => {
    const { user } = await login('nhanvien@pawcare.vn', 'nhanvien123')
    expect(user.role).toBe('staff')
  })

  it.each([
    ['/api/appointments'],
    ['/api/orders'],
    ['/api/admin/users'],
    ['/api/admin/contact-requests'],
  ])('xem duoc %s', async (path) => {
    const res = await api().get(path).set(auth(staffToken))
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.items)).toBe(true)
  })

  it('doi duoc trang thai lich hen', async () => {
    const start = fromLocal(toLocal(new Date(Date.now() + 3 * 86400000)).dateKey, '10:00')
    await Appointment.create({
      _id: 'apt-staff-1',
      userId: 'usr-cus-1',
      petId: 'pet-1',
      serviceId: 'srv-1',
      startTime: start,
      endTime: new Date(start.getTime() + 90 * 60000),
      status: 'pending',
      totalPrice: 180000,
    })
    const res = await api()
      .put('/api/appointments/apt-staff-1/status')
      .set(auth(staffToken))
      .send({ status: 'confirmed' })
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('confirmed')
  })

  it('xem duoc chi tiet khach hang nhung khong xem duoc tai khoan quan tri', async () => {
    expect((await api().get('/api/admin/users/usr-cus-1').set(auth(staffToken))).status).toBe(200)
    expect((await api().get('/api/admin/users/usr-admin-1').set(auth(staffToken))).status).toBe(404)
  })
})

describe('Nhan vien: bi chan', () => {
  it.each([
    ['get', '/api/admin/reports/summary'],
    ['get', '/api/admin/newsletter'],
    ['get', '/api/admin/staff'],
    ['post', '/api/services'],
    ['post', '/api/products'],
    ['post', '/api/categories'],
    ['put', '/api/settings'],
    ['put', '/api/home-content'],
    ['put', '/api/admin/users/usr-cus-1/password'],
    ['post', '/api/admin/reset-sample-data'],
  ])('%s %s tra ve 403', async (method, path) => {
    const res = await api()[method](path).set(auth(staffToken)).send({})
    expect(res.status).toBe(403)
  })

  it('khong xoa duoc yeu cau tu van', async () => {
    const contact = await ContactRequest.create({
      name: 'Khách thử',
      phone: '0901234567',
      message: 'Tư vấn giúp mình',
    })
    const res = await api().delete(`/api/admin/contact-requests/${contact._id}`).set(auth(staffToken))
    expect(res.status).toBe(403)
  })

  it('khach hang van khong vao duoc danh sach lich hen', async () => {
    expect((await api().get('/api/appointments').set(auth(customerToken))).status).toBe(403)
  })
})

describe('Admin quan ly tai khoan nhan vien', () => {
  const newStaff = {
    name: 'Nguyễn Văn Bình',
    email: 'binh.nv@pawcare.vn',
    phone: '0903111222',
    password: 'matkhau123',
  }
  let createdId

  it('liet ke nhan vien kem danh sach quyen', async () => {
    const res = await api().get('/api/admin/staff').set(auth(adminToken))
    expect(res.status).toBe(200)
    expect(res.body.items.map((u) => u.email)).toContain('nhanvien@pawcare.vn')
    expect(res.body.permissions.map((p) => p.key)).toEqual(['appointments', 'orders', 'customers', 'contacts'])
    expect(res.body.items[0].password).toBeUndefined()
  })

  it('tao nhan vien moi, dang nhap duoc voi role staff', async () => {
    const res = await api().post('/api/admin/staff').set(auth(adminToken)).send(newStaff)
    expect(res.status).toBe(201)
    expect(res.body.role).toBe('staff')
    createdId = res.body.id
    const { user } = await login(newStaff.email, newStaff.password)
    expect(user.role).toBe('staff')
  })

  it('chan email trung va du lieu sai', async () => {
    expect((await api().post('/api/admin/staff').set(auth(adminToken)).send(newStaff)).status).toBe(409)
    const bad = await api()
      .post('/api/admin/staff')
      .set(auth(adminToken))
      .send({ ...newStaff, email: 'khac@pawcare.vn', password: 'ngan' })
    expect(bad.status).toBe(400)
  })

  it('dat lai mat khau nhan vien', async () => {
    const res = await api()
      .put(`/api/admin/staff/${createdId}/password`)
      .set(auth(adminToken))
      .send({ newPassword: 'moimoi456' })
    expect(res.status).toBe(200)
    await login(newStaff.email, 'moimoi456')
  })

  it('khong dung duoc API nhan vien de dung vao tai khoan admin / khach', async () => {
    expect((await api().delete('/api/admin/staff/usr-admin-1').set(auth(adminToken))).status).toBe(404)
    expect(
      (await api().put('/api/admin/staff/usr-cus-1/password').set(auth(adminToken)).send({ newPassword: 'abc12345' }))
        .status
    ).toBe(404)
  })

  it('xoa nhan vien thi token cu het hieu luc', async () => {
    const { token } = await login(newStaff.email, 'moimoi456')
    const res = await api().delete(`/api/admin/staff/${createdId}`).set(auth(adminToken))
    expect(res.status).toBe(200)
    expect((await api().get('/api/appointments').set(auth(token))).status).toBe(401)
  })
})
