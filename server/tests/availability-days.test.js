// Xem lich con trong: tong quan 30 ngay va cau hoi "con cho khong" cua chatbot
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { Appointment } from '../src/models/Appointment.js'
import { Settings } from '../src/models/Settings.js'
import { plan, readDate, readTime } from '../src/chat/careBrain.js'
import { fromLocal, toLocal } from '../src/utils/datetime.js'

const now = new Date('2026-12-31T03:00:00Z') // thu Nam

describe('Hieu cau hoi ve lich trong', () => {
  it.each([
    ['hôm nay', '2026-12-31'],
    ['mai còn chỗ không', '2027-01-01'],
    ['mốt còn chỗ không', '2027-01-02'],
    ['thứ 7', '2027-01-02'],
    ['thu bay', '2027-01-02'],
    ['chủ nhật tuần sau', '2027-01-10'],
    ['5/1', '2027-01-05'],
    ['ngày 5', '2027-01-05'],
    ['ngày 31', '2026-12-31'],
    ['30/2', ''],
    ['chó 7 tháng', ''],
  ])('ngay: %s', (message, date) => expect(readDate(message, now)).toBe(date))

  it('gio', () => {
    expect(readTime('3h chiều', 'chiều')).toBe('15:00')
    expect(readTime('9h30')).toBe('09:30')
    expect(readTime('3 giờ')).toBe('15:00')
  })

  it.each([
    ['thứ 7 còn lịch tắm không', 'availability', 'grooming'],
    ['con lich tiem khong', 'availability', 'vaccine'],
    ['Còn phòng khách sạn không?', 'availability', 'boarding'],
    ['con cho bi non', 'care', undefined],
    ['đặt lịch', 'booking', undefined],
    ['lịch hẹn của tôi', 'appointments', undefined],
  ])('%s', (message, intent, service) => {
    const r = plan({ message, now })
    expect(r.intent).toBe(intent)
    expect(r.service).toBe(service)
  })

  it('hoi noi tiep giu dich vu', () => {
    const context = { kind: 'availability', topic: 'checkup', date: '2027-01-02' }
    expect(plan({ message: 'còn chủ nhật thì sao', now, context })).toMatchObject({ service: 'checkup', date: '2027-01-03' })
    expect(plan({ message: 'chó bị ho', now, context }).intent).toBe('care')
  })
})

describe('API', () => {
  let app
  let token
  const key = (i) => toLocal(new Date(Date.now() + i * 86400000)).dateKey
  const days = async (serviceId = 'srv-1') => (await request(app).get('/api/appointments/availability/days').query({ serviceId })).body
  const slots = async (date, serviceId = 'srv-1') => (await request(app).get('/api/appointments/availability').query({ date, serviceId })).body
  const chat = async (body, auth) => {
    const req = request(app).post('/api/chat')
    return (await (auth ? req.set({ Authorization: `Bearer ${auth}` }) : req).send(body)).body.blocks
  }
  const block = (blocks, type) => blocks.find((b) => b.type === type)
  // Lap day ca ngay cho moi dich vu (tru luu tru)
  const fill = async (date) => {
    const { capacity } = await Settings.findOne()
    await Appointment.create(
      Array.from({ length: capacity }, (_, i) => ({
        _id: `kin-${date}-${i}`, userId: 'u', petId: `p${i}`, serviceId: 'srv-1', status: 'confirmed', totalPrice: 0,
        startTime: fromLocal(date, '00:00'), endTime: fromLocal(date, '23:59'),
      }))
    )
  }

  beforeAll(async () => {
    await connectDb()
    await seedAll()
    app = createApp()
    token = (await request(app).post('/api/auth/login').send({ email: 'anh@gmail.com', password: 'khach123' })).body.token
  })
  afterAll(disconnectDb)

  it('30 ngay, khop voi gio trong cua tung ngay, khong lo thong tin khach', async () => {
    const list = await days()
    expect(list).toHaveLength(30)
    expect(list[0].date).toBe(key(0))
    for (const d of list.slice(0, 8)) {
      const s = await slots(d.date)
      expect(d.open, d.date).toBe(s.filter((x) => x.available).length)
      expect(d.total).toBe(s.length)
      expect(Object.keys(d).sort()).toEqual(['date', 'open', 'status', 'total'])
    }
  })

  it('ngay kin thi bao het cho, luu tru van nhan; chatbot goi y ngay khac', async () => {
    await fill(key(3))
    expect((await days())[3]).toMatchObject({ open: 0, status: 'full' })
    expect((await days('srv-9'))[3].status).not.toBe('full')
    const blocks = await chat({ action: { name: 'check_date', payload: { serviceId: 'srv-1', type: 'grooming', value: key(3) } } })
    expect(block(blocks, 'text').text).toContain('đã kín chỗ')
    expect(block(blocks, 'slots').items.every((i) => i.value > key(3))).toBe(true)
  })

  it('du lieu sai thi bao loi 400 / 404', async () => {
    const get = (q) => request(app).get(`/api/appointments/availability${q}`)
    expect((await get('/days')).status).toBe(400)
    expect((await get('/days?serviceId=khong-co')).status).toBe(404)
    expect((await get('?date=abc&serviceId=srv-1')).status).toBe(400)
    expect((await get('?date=2027-02-30&serviceId=srv-1')).status).toBe(400)
  })

  it('chatbot tra dung gio trong that, khach chua dang nhap duoc dan sang trang dat lich', async () => {
    const asked = block(await chat({ message: 'mai còn chỗ tắm không' }), 'slots')
    expect(asked.action).toBe('book_slot')
    const real = (await slots(key(1), asked.payload.serviceId)).filter((s) => s.available).map((s) => s.time)
    expect(asked.items.map((i) => i.value)).toEqual(real)
    const next = await chat({ action: { name: 'book_slot', payload: { ...asked.payload, value: real[0] } } })
    expect(block(next, 'link').to).toContain(`/dat-lich?serviceId=${asked.payload.serviceId}&date=${key(1)}`)
  })

  it('hoi chung chung thi lay dich vu pho bien cua loai, neu ro ten thi lay dung ten', async () => {
    const first = async (message) => (await chat({ message }))[0].text
    expect(await first('mai còn lịch khám không')).toContain('Khám sức khỏe tổng quát')
    expect(await first('mai còn lịch khám da lông không')).toContain('Khám da lông')
    expect(await first('còn lịch không')).toContain('Tắm sấy cơ bản')
  })

  it('khach da dang nhap: bam gio -> chon be -> xac nhan -> co lich that', async () => {
    const asked = block(await chat({ message: 'mai còn chỗ tắm không' }), 'slots')
    const time = asked.items.at(-1).value
    const pets = block(await chat({ action: { name: 'book_slot', payload: { ...asked.payload, value: time } } }, token), 'slots')
    expect(pets.action).toBe('select_pet')
    const confirm = block(await chat({ action: { name: 'select_pet', payload: { ...pets.payload, value: pets.items[0].value } } }, token), 'confirm')
    expect(confirm.summary).toMatchObject({ date: key(1), time })
    const done = await chat({ action: { name: 'confirm_appointment', payload: confirm.summary } }, token)
    expect(block(done, 'appointment')).toBeDefined()
  })
})
