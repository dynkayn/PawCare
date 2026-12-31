// Thanh toan chuyen khoan: dat don -> khach bao da chuyen -> admin xac nhan -> giao hang
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { Product } from '../src/models/Product.js'
import { buildOrderMail } from '../src/services/mail.service.js'

let app, customer, other, admin, product
const call = (method, path, token, body) => request(app)[method](`/api${path}`).set({ Authorization: `Bearer ${token}` }).send(body)
const login = async (email, password) => (await request(app).post('/api/auth/login').send({ email, password })).body.token
const order = async (paymentMethod) =>
  call('post', '/orders', customer, {
    name: 'Trần Minh Anh', phone: '0902000001', address: '123 Nguyễn Văn Linh', items: [{ productId: product.id, qty: 1 }],
    ...(paymentMethod ? { paymentMethod } : {}),
  })

beforeAll(async () => {
  await connectDb()
  await seedAll()
  app = createApp()
  customer = await login('anh@gmail.com', 'khach123')
  admin = await login('admin@pawcare.vn', 'admin123')
  other = (await request(app).post('/api/auth/register').send({ name: 'Khách khác', email: 'khac@gmail.com', phone: '0912345678', password: 'khach123' })).body.token
  product = await Product.findOne({ isActive: true, stock: { $gt: 20 } })
})
afterAll(disconnectDb)

describe('Chuyen khoan', () => {
  it('di het luong, chua nhan tien thi chua giao duoc', async () => {
    const created = await order('bank_transfer')
    expect(created.status).toBe(201)
    expect(created.body).toMatchObject({ paymentMethod: 'bank_transfer', paymentStatus: 'unpaid', transferReportedAt: null })
    const id = created.body.id

    const reported = await call('put', `/orders/${id}/report-transfer`, customer)
    expect(reported.body.transferReportedAt).toBeTruthy()
    expect(reported.body.paymentStatus).toBe('unpaid') // khach tu bao thi chua tinh la da nhan tien
    const again = await call('put', `/orders/${id}/report-transfer`, customer)
    expect(again.body.transferReportedAt).toBe(reported.body.transferReportedAt)

    expect((await call('put', `/orders/${id}/status`, admin, { status: 'shipping' })).status).toBe(400)
    const paid = await call('put', `/orders/${id}/confirm-payment`, admin)
    expect(paid.body.paymentStatus).toBe('paid')
    expect(paid.body.paidAt).toBeTruthy()
    expect((await call('put', `/orders/${id}/confirm-payment`, admin)).status).toBe(400)
    expect((await call('put', `/orders/${id}/status`, admin, { status: 'shipping' })).status).toBe(200)
  })

  it('chi admin xac nhan tien; khach khac khong dung vao don duoc; khong tu dat da thanh toan', async () => {
    const { id } = (await order('bank_transfer')).body
    expect((await call('put', `/orders/${id}/confirm-payment`, customer)).status).toBe(403)
    expect((await call('put', `/orders/${id}/report-transfer`, other)).status).toBe(404)
    const cheat = await call('post', '/orders', customer, {
      name: 'Anh', phone: '0902000001', address: '123 Nguyễn Văn Linh', items: [{ productId: product.id, qty: 1 }],
      paymentMethod: 'bank_transfer', paymentStatus: 'paid', paidAt: new Date(),
    })
    expect(cheat.body.paymentStatus).toBe('unpaid')
    expect((await call('post', '/orders', customer, { ...cheat.body, paymentMethod: 'momo' })).status).toBe(400)
  })

  it('huy don: chua chuyen thi duoc, da bao chuyen thi phai qua cua hang', async () => {
    const a = (await order('bank_transfer')).body.id
    expect((await call('put', `/orders/${a}/cancel`, customer)).status).toBe(200)
    expect((await call('put', `/orders/${a}/confirm-payment`, admin)).status).toBe(400)
    expect((await call('put', `/orders/${a}/report-transfer`, customer)).status).toBe(400)
    const b = (await order('bank_transfer')).body.id
    await call('put', `/orders/${b}/report-transfer`, customer)
    expect((await call('put', `/orders/${b}/cancel`, customer)).status).toBe(400)
    expect((await call('put', `/orders/${b}/status`, admin, { status: 'cancelled' })).status).toBe(200)
  })

  it('don COD nhu cu', async () => {
    const { body } = await order()
    expect(body.paymentMethod).toBe('cod')
    expect((await call('put', `/orders/${body.id}/report-transfer`, customer)).status).toBe(400)
    expect((await call('put', `/orders/${body.id}/confirm-payment`, admin)).status).toBe(400)
    expect((await call('put', `/orders/${body.id}/status`, admin, { status: 'shipping' })).status).toBe(200)
    expect((await call('put', `/orders/${body.id}/cancel`, customer)).status).toBe(400)
  })

  it('admin tim don bang noi dung chuyen khoan', async () => {
    const { id } = (await order('bank_transfer')).body
    const search = `PAWCARE ${id.replace('-', '').toUpperCase()}`
    const found = await call('get', `/orders?search=${encodeURIComponent(search)}`, admin)
    expect(found.body.items.map((o) => o.id)).toEqual([id])
  })

  it('cai dat tai khoan: kiem tra dau vao, xoa trong thi tat chuyen khoan', async () => {
    const save = (body) => call('put', '/settings', admin, body)
    expect((await save({ bankAccount: '12ab' })).status).toBe(400)
    expect((await save({ bankAccount: '123456789', bankHolder: '' })).status).toBe(400)
    expect((await call('put', '/settings', customer, { bankAccount: '123456789' })).status).toBe(403)
    expect((await save({ bankAccount: '' })).body.bankAccount).toBe('')
    expect((await order('bank_transfer')).status).toBe(400)
    expect((await order('cod')).status).toBe(201)
    const back = await save({ bankAccount: '123456789', bankHolder: 'NGUYEN VAN A' })
    expect(back.body).toMatchObject({ bankAccount: '123456789', bankHolder: 'NGUYEN VAN A' })
    expect((await order('bank_transfer')).status).toBe(201)
  })

  it('email ghi thong tin chuyen khoan, don COD thi khong', () => {
    const base = { id: 'ord-1a2b', items: [], totalPrice: 1000, name: 'A', phone: '0', address: 'x' }
    const bank = { bankAccount: '123456789', bankHolder: 'NGUYEN VAN A' }
    const html = buildOrderMail({ customerName: 'A', order: { ...base, paymentMethod: 'bank_transfer' }, bank }).html
    expect(html).toContain('123456789')
    expect(html).toContain('PAWCARE ORD1A2B')
    expect(buildOrderMail({ customerName: 'A', order: { ...base, paymentMethod: 'cod' }, bank }).html).not.toContain('123456789')
  })
})
