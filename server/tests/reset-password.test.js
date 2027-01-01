// Admin dat lai mat khau cho khach quen mat khau
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { User } from '../src/models/User.js'

let app, admin, customer, anhId, adminId

const login = (email, password) => request(app).post('/api/auth/login').send({ email, password })
const reset = (id, token, newPassword) =>
  request(app).put(`/api/admin/users/${id}/password`).set(token ? { Authorization: `Bearer ${token}` } : {}).send({ newPassword })

beforeAll(async () => {
  await connectDb()
  await seedAll()
  app = createApp()
  admin = (await login('admin@pawcare.vn', 'admin123')).body.token
  customer = (await login('ngoc@gmail.com', 'khach123')).body.token
  anhId = String((await User.findOne({ email: 'anh@gmail.com' }))._id)
  adminId = String((await User.findOne({ email: 'admin@pawcare.vn' }))._id)
})
afterAll(disconnectDb)

describe('Dat lai mat khau', () => {
  it('chi admin lam duoc', async () => {
    expect((await reset(anhId, null, 'moi12345')).status).toBe(401)
    expect((await reset(anhId, customer, 'moi12345')).status).toBe(403)
  })

  it('tu choi mat khau yeu, khach khong ton tai va tai khoan quan tri', async () => {
    expect((await reset(anhId, admin, '123')).status).toBe(400)
    expect((await reset('khong-co', admin, 'moi12345')).status).toBe(404)
    expect((await reset(adminId, admin, 'moi12345')).status).toBe(404)
  })

  it('doi xong thi dang nhap bang mat khau moi, mat khau cu het dung', async () => {
    expect((await reset(anhId, admin, 'moi12345')).status).toBe(200)
    expect((await login('anh@gmail.com', 'khach123')).status).toBe(401)
    expect((await login('anh@gmail.com', 'moi12345')).status).toBe(200)
  })
})
