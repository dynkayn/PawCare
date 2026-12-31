// Test tu dong cho gio hang luu o may chu (chay: npm test).
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { Cart } from '../src/models/Cart.js'
import { Product } from '../src/models/Product.js'

let app
let anh
let ngoc
let P // 3 san pham dung de thu, ton kho 5

const call = (method, path, token, body) => {
  const req = request(app)[method](`/api/cart${path}`)
  if (token) req.set({ Authorization: `Bearer ${token}` })
  return req.send(body)
}
const lines = (res) => res.body.items.map((i) => `${P.indexOf(i.product.id)}x${i.qty}`).join(' ')

async function login(email) {
  const res = await request(app).post('/api/auth/login').send({ email, password: 'khach123' })
  expect(res.status).toBe(200)
  return res.body.token
}

beforeAll(async () => {
  await connectDb()
  await seedAll()
  app = createApp()
  anh = await login('anh@gmail.com')
  ngoc = await login('ngoc@gmail.com')
  P = (await Product.find().limit(3)).map((p) => String(p._id))
})
beforeEach(async () => {
  await Cart.deleteMany({})
  await Product.updateMany({ _id: { $in: P } }, { stock: 5, isActive: true })
})
afterAll(disconnectDb)

describe('Gio hang', () => {
  it('bat buoc dang nhap', async () => {
    expect((await call('get', '')).status).toBe(401)
    expect((await call('post', '/items', null, { productId: P[0], qty: 1 })).status).toBe(401)
  })

  it('them, cong don, doi so luong, xoa, xoa het', async () => {
    expect(lines(await call('post', '/items', anh, { productId: P[0], qty: 1 }))).toBe('0x1')
    expect(lines(await call('post', '/items', anh, { productId: P[0], qty: 2 }))).toBe('0x3')
    await call('post', '/items', anh, { productId: P[1] })
    expect(lines(await call('put', `/items/${P[0]}`, anh, { qty: 2 }))).toBe('0x2 1x1')
    expect(lines(await call('delete', `/items/${P[0]}`, anh))).toBe('1x1')
    // Hoan tac: chen lai dung vi tri cu
    expect(lines(await call('put', `/items/${P[0]}`, anh, { qty: 2, index: 0 }))).toBe('0x2 1x1')
    expect(lines(await call('get', '', anh))).toBe('0x2 1x1')
    expect(lines(await call('delete', '', anh))).toBe('')
  })

  it('moi tai khoan mot gio, dang nhap lai van con', async () => {
    await call('post', '/items', anh, { productId: P[0], qty: 2 })
    expect(lines(await call('get', '', ngoc))).toBe('')
    expect(lines(await call('get', '', await login('anh@gmail.com')))).toBe('0x2')
  })

  it('gop gio luc chua dang nhap, khong vuot ton kho', async () => {
    await call('post', '/items', anh, { productId: P[0], qty: 4 })
    const res = await call('post', '/merge', anh, {
      items: [{ productId: P[0], qty: 4 }, { productId: P[2], qty: 1 }, { productId: 'khong-co', qty: 1 }],
    })
    expect(lines(res)).toBe('0x5 2x1')
    expect(res.body.notices).toHaveLength(2)
  })

  it('gui lai cung mot lan gop (tai lai trang giua chung) thi khong cong doi', async () => {
    const body = { items: [{ productId: P[0], qty: 1 }], mergeId: 'm1' }
    await call('post', '/merge', anh, body)
    expect(lines(await call('post', '/merge', anh, body))).toBe('0x1')
    expect(lines(await call('post', '/merge', anh, { ...body, mergeId: 'm2' }))).toBe('0x2')
  })

  it('gia va ton kho luon moi; hang an hoac het thi bo ra va bao mot lan', async () => {
    for (const productId of P) await call('post', '/items', anh, { productId, qty: 4 })
    await Product.updateOne({ _id: P[0] }, { stock: 2, price: 777000, salePrice: null })
    await Product.updateOne({ _id: P[1] }, { isActive: false })
    await Product.updateOne({ _id: P[2] }, { stock: 0 })
    const res = await call('get', '', anh)
    expect(lines(res)).toBe('0x2')
    expect(res.body.items[0].product.price).toBe(777000)
    expect(res.body.notices).toHaveLength(3)
    expect((await call('get', '', anh)).body.notices).toEqual([])
  })

  it('tu choi san pham khong ton tai, het hang, so luong sai', async () => {
    expect((await call('post', '/items', anh, { productId: 'khong-co', qty: 1 })).status).toBe(404)
    await Product.updateOne({ _id: P[0] }, { stock: 0 })
    expect((await call('post', '/items', anh, { productId: P[0], qty: 1 })).status).toBe(409)
    for (const qty of [0, -1, 1.5, 'abc']) {
      expect((await call('put', `/items/${P[1]}`, anh, { qty })).status).toBe(400)
    }
  })

  it('hai thiet bi them cung luc thi khong mat san pham', async () => {
    const all = await Promise.all(P.map((productId) => call('post', '/items', anh, { productId, qty: 1 })))
    expect(all.map((r) => r.status)).toEqual([200, 200, 200])
    expect((await call('get', '', anh)).body.items).toHaveLength(3)
  })

  it('dat hang xong thi chi bo san pham da dat; dat loi thi giu nguyen gio', async () => {
    await call('post', '/items', anh, { productId: P[0], qty: 2 })
    await call('post', '/items', anh, { productId: P[1], qty: 1 })
    const order = (qty) =>
      request(app)
        .post('/api/orders')
        .set({ Authorization: `Bearer ${anh}` })
        .send({ name: 'Minh Anh', phone: '0901234567', address: '123 Nguyễn Văn Linh', items: [{ productId: P[0], qty }] })
    expect((await order(99)).status).toBe(409)
    expect(lines(await call('get', '', anh))).toBe('0x2 1x1')
    expect((await order(2)).status).toBe(201)
    expect(lines(await call('get', '', anh))).toBe('1x1')
  })
})
