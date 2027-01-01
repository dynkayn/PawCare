// Test tro ly AI bang NVIDIA gia lap (khong goi NVIDIA that)
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { env } from '../src/config/env.js'
import { Appointment } from '../src/models/Appointment.js'

let app

beforeAll(async () => {
  await connectDb()
  await seedAll({ log: false })
  app = createApp()
})
afterAll(async () => {
  await disconnectDb()
})
afterEach(() => {
  env.ai.apiKey = ''
  vi.unstubAllGlobals()
})

const answer = (message, status = 200) => ({ ok: status < 400, status, json: async () => ({ choices: [{ message }] }) })
const say = (content) => answer({ content })
const callTool = (name, args = {}) => answer({ content: null, tool_calls: [{ id: `call-${name}`, type: 'function', function: { name, arguments: JSON.stringify(args) } }] })
const toolResult = (fetchMock) => JSON.parse(sent(fetchMock, 1).messages.at(-1).content)

function fakeAi(...responses) {
  env.ai.apiKey = 'khoa-gia'
  const fetchMock = vi.fn()
  responses.forEach((r) => fetchMock.mockResolvedValueOnce(r))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const chat = (body, token) => {
  const req = request(app).post('/api/chat')
  return (token ? req.set('Authorization', `Bearer ${token}`) : req).send(body)
}
const sent = (fetchMock, i) => JSON.parse(fetchMock.mock.calls[i][1].body)

describe('Tro ly AI', () => {
  it('tra loi bang AI, gui kem lich su va bo dinh dang markdown', async () => {
    const fetchMock = fakeAi(say('<think>nghĩ</think>**Chào bạn**'))
    const res = await chat({ message: 'shop có gì vui không', history: [{ role: 'bot', text: 'Xin chào' }] })
    expect(res.body.blocks).toEqual([{ type: 'text', text: 'Chào bạn' }])
    expect(sent(fetchMock, 0).messages.map((m) => m.role)).toEqual(['system', 'assistant', 'user'])
  })

  it('chay cong cu AI yeu cau va hien nut goi shop', async () => {
    const fetchMock = fakeAi(
      callTool('hien_nut_lien_he'),
      say('Mình xin lỗi, bạn gọi shop giúp mình nhé.')
    )
    const res = await chat({ message: 'mình muốn khiếu nại' })
    expect(res.body.blocks.map((b) => b.type)).toEqual(['text', 'call', 'link'])
    expect(sent(fetchMock, 1).messages.at(-1)).toMatchObject({ role: 'tool', tool_call_id: 'call-hien_nut_lien_he' })
  })

  it('AI viet ten cong cu thanh chu thi van hien nut', async () => {
    fakeAi(say('Bạn đưa bé đi khám ngay nhé.\n\nhien_nut_lien_he()'))
    const res = await chat({ message: 'mèo bỏ ăn 2 ngày' })
    expect(res.body.blocks[0].text).toBe('Bạn đưa bé đi khám ngay nhé.')
    expect(res.body.blocks.map((b) => b.type)).toEqual(['text', 'call', 'link'])
  })

  it('khach chua dang nhap khong lay duoc thong tin ca nhan', async () => {
    const fetchMock = fakeAi(
      callTool('thong_tin_cua_toi'),
      say('Bạn đăng nhập nhé.')
    )
    await chat({ message: 'đơn của mình đâu' })
    expect(toolResult(fetchMock)).toHaveProperty('loi')
  })

  it('AI chi soan the xac nhan, khong tu tao lich', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'anh@gmail.com', password: 'khach123' })
    const token = login.body.token
    const auth = { Authorization: `Bearer ${token}` }
    const [pet] = (await request(app).get('/api/pets').set(auth)).body
    const services = (await request(app).get('/api/services')).body
    const service = (services.items || services).find((s) => s.type === 'grooming')
    const days = (await request(app).get(`/api/appointments/availability/days?serviceId=${service.id}`)).body
    const { date } = days[3]
    const slots = (await request(app).get(`/api/appointments/availability?serviceId=${service.id}&date=${date}`)).body
    const { time } = slots.find((s) => s.available)
    const before = await Appointment.countDocuments()

    fakeAi(
      callTool('soan_lich_hen', { serviceId: service.id, petId: pet.id, date, time }),
      say('Bạn bấm Xác nhận nhé.')
    )
    const res = await chat({ message: 'đặt lịch tắm cho bé giúp mình' }, token)
    expect(res.body.blocks.map((b) => b.type)).toEqual(['text', 'confirm'])
    expect(await Appointment.countDocuments()).toBe(before)
  })

  it('model chinh het luot thi dung model du phong', async () => {
    const fetchMock = fakeAi(answer({}, 429), say('Chào bạn'))
    const res = await chat({ message: 'shop có gì vui không' })
    expect(res.body.blocks[0].text).toBe('Chào bạn')
    expect(sent(fetchMock, 1).model).toBe(env.ai.fallbackModel)
  })

  it('AI loi thi van tra loi theo luat', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    fakeAi(answer({}, 400))
    const res = await chat({ message: 'shop mở cửa mấy giờ' })
    expect(res.status).toBe(200)
    expect(res.body.blocks[0].text).toContain('Giờ mở cửa')
    log.mockRestore()
  })

  it('tinh huong khan cap khong phu thuoc AI', async () => {
    const fetchMock = fakeAi()
    const res = await chat({ message: 'chó bị co giật' })
    expect(res.body.blocks.some((b) => b.tone === 'danger')).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
