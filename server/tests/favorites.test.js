// San pham yeu thich: luu o may chu, rieng tung tai khoan
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { Product } from '../src/models/Product.js'

let app, anh, ngoc, first, second

const login = async (email) => (await request(app).post('/api/auth/login').send({ email, password: 'khach123' })).body.token
const call = (method, path, token) => request(app)[method](`/api/favorites${path}`).set(token ? { Authorization: `Bearer ${token}` } : {})
const ids = (res) => res.body.items.map((p) => p.id)

beforeAll(async () => {
  await connectDb()
  await seedAll()
  app = createApp()
  anh = await login('anh@gmail.com')
  ngoc = await login('ngoc@gmail.com')
  ;[first, second] = (await Product.find({ isActive: true }).limit(2)).map((p) => String(p._id))
})
afterAll(disconnectDb)

describe('Yeu thich', () => {
  it('bat buoc dang nhap', async () => {
    expect((await call('get', '')).status).toBe(401)
    expect((await call('put', `/${first}`)).status).toBe(401)
  })

  it('them, khong trung, moi nhat dung dau, tai khoan khac khong thay, bo duoc', async () => {
    await call('put', `/${first}`, anh)
    await call('put', `/${second}`, anh)
    expect(ids(await call('put', `/${first}`, anh))).toEqual([second, first])
    expect(ids(await call('get', '', ngoc))).toEqual([])
    expect(ids(await call('delete', `/${second}`, anh))).toEqual([first])
  })

  it('san pham khong ton tai bi tu choi, san pham dang an khong hien', async () => {
    expect((await call('put', '/khong-co', anh)).status).toBe(404)
    await call('put', `/${second}`, anh)
    await Product.updateOne({ _id: second }, { isActive: false })
    expect(ids(await call('get', '', anh))).not.toContain(second)
    expect((await call('put', `/${second}`, ngoc)).status).toBe(404)
  })
})
