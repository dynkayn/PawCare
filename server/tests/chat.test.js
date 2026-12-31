// Test chatbot tu van cham soc thu cung (chay: npm test)
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { connectDb, disconnectDb } from '../src/config/db.js'
import { createApp } from '../src/app.js'
import { seedAll } from '../src/seed/index.js'
import { News } from '../src/models/News.js'
import { EMERGENCIES, FOODS, TOPICS } from '../src/chat/careKnowledge.js'
import { MAIN_SUGGESTIONS, dailyFood, humanAge, plan } from '../src/chat/careBrain.js'

const topicOf = (message, extra = {}) => plan({ message, ...extra }).context?.topic

describe('Hieu cau hoi', () => {
  it.each([
    ['tắm cho chó con thế nào', 'bath'],
    ['tam cho meo the nao', 'bath'],
    ['corgi rụng lông nhiều quá', 'brush'],
    ['meo bi tieu chay', 'diarrhea'],
    ['chó ăn cơm xong bị nôn', 'vomit'],
    ['chó không ăn cơm 2 ngày nay', 'appetite'],
    ['bé nhà mình bị ho', 'cough'],
    ['chó nhà em bị ve cắn', 'parasite'],
    ['chó cắn phá đồ', 'chewing'],
    ['cắt móng bị chảy máu', 'nail'],
    ['lịch tiêm phòng cho chó 2 tháng', 'vaccine'],
    ['cho mèo ăn thế nào', 'feeding'],
    ['cách cho corgi ăn', 'feeding'],
    ['cach cho meo an', 'feeding'],
    ['thỏ ăn gì', 'rabbit'],
    ['chó tôi mới mua về', 'puppy'],
    ['nuôi husky cần lưu ý gì', 'husky'],
  ])('chu de: %s', (message, topic) => expect(topicOf(message)).toBe(topic))

  it.each([
    ['chó vừa ăn sô cô la', 'poison'],
    ['cho lo an nho', 'poison'],
    ['mèo không tiểu được', 'urinary-block'],
    ['chó bị co giật', 'seizure'],
    ['chó con đi ngoài ra máu', 'parvo'],
    ['em bị chó cắn phải làm sao', 'human-bite'],
  ])('khan cap: %s', (message, id) => {
    const result = plan({ message })
    expect(result.context).toMatchObject({ kind: 'emergency', topic: id })
    expect(result.blocks.some((b) => b.tone === 'danger')).toBe(true)
  })

  it.each([
    ['mèo ăn sô cô la có sao không', 'chocolate'],
    ['cho an nho duoc khong', 'grape'],
    ['chó bị tiêu chảy có ăn trứng được không', 'egg'],
  ])('do an: %s', (message, id) => expect(plan({ message }).context).toMatchObject({ kind: 'food', topic: id }))

  it.each([
    ['khám bệnh giá bao nhiêu', 'prices'],
    ['mấy giờ mở cửa', 'contact'],
    ['muốn đặt lịch tắm', 'booking'],
    ['hạt royal canin cho mèo con', 'products'],
    ['có khuyến mãi gì không', 'promotions'],
    ['đơn hàng của tôi', 'orders'],
    ['cảm ơn bạn', 'thanks'],
    ['viết code giúp tôi', 'unknown'],
  ])('cua hang: %s', (message, intent) => expect(plan({ message }).intent).toBe(intent))

  it('hieu cau hoi noi tiep', () => {
    const bath = plan({ message: 'còn mèo thì sao', context: { kind: 'topic', topic: 'bath', species: 'dog' } })
    expect(bath.context).toMatchObject({ topic: 'bath', species: 'cat' })
    const grape = plan({ message: 'thế còn nho thì sao', context: { kind: 'food', topic: 'egg' } })
    expect(grape.context.topic).toBe('grape')
  })

  it('moi nut goi y deu dan toi mot cau tra loi', () => {
    const asks = new Set([...MAIN_SUGGESTIONS, ...TOPICS.flatMap((t) => t.ask)])
    for (const ask of asks) for (const q of plan({ message: ask }).quick || []) asks.add(q)
    for (const ask of asks) expect(plan({ message: ask }).intent, ask).not.toBe('unknown')
  })

  it('moi muc kien thuc tim duoc bang tu khoa cua no', () => {
    for (const e of EMERGENCIES) expect(topicOf(e.keys[0]), e.id).toBe(e.id)
    for (const f of FOODS) expect(topicOf(`chó ăn ${f.keys[0]} được không`), f.id).toBeTruthy()
  })
})

describe('Tinh khau phan va tuoi', () => {
  it('khau phan nam trong khoang hop ly', () => {
    expect(dailyFood({ species: 'dog', weight: 10, months: 36 })).toMatchObject({ kcal: 630, meals: 2 })
    expect(dailyFood({ species: 'cat', weight: 4, months: 36 }).kcal).toBe(240)
    // Cho con can nhieu hon cho truong thanh cung can nang
    expect(dailyFood({ species: 'dog', weight: 5, months: 3 }).kcal).toBeGreaterThan(dailyFood({ species: 'dog', weight: 5 }).kcal)
  })
  it('quy doi tuoi', () => {
    expect(humanAge({ species: 'cat', months: 24 })).toBe(24)
    expect(humanAge({ species: 'dog', months: 60, weight: 30 })).toBe(42)
  })
})

describe('API /chat', () => {
  let app
  let token
  const chat = (body, auth) => {
    const req = request(app).post('/api/chat')
    return (auth ? req.set({ Authorization: `Bearer ${auth}` }) : req).send(body)
  }
  const block = (res, type) => res.body.blocks.find((b) => b.type === type)

  beforeAll(async () => {
    await connectDb()
    await seedAll()
    app = createApp()
    const res = await request(app).post('/api/auth/login').send({ email: 'anh@gmail.com', password: 'khach123' })
    token = res.body.token
  })
  afterAll(disconnectDb)

  it('tra ve huong dan, bai viet, san pham dung loai va goi y tiep', async () => {
    const res = await chat({ message: 'cho mèo ăn thế nào' })
    expect(res.status).toBe(200)
    expect(block(res, 'guide').title).toBe('Cho ăn đúng cách')
    expect(block(res, 'articles').items.length).toBeGreaterThan(0)
    expect(block(res, 'products').items.length).toBeGreaterThan(0)
    expect(block(res, 'quick').items.length).toBeGreaterThan(0)
    expect(res.body.context).toMatchObject({ topic: 'feeding', species: 'cat' })
  })

  it('hat goi y dung do tuoi', async () => {
    const names = async (message) => block(await chat({ message }), 'products').items.map((p) => p.name).join('|')
    expect(await names('chó 8 kg 2 tuổi ăn bao nhiêu')).not.toMatch(/puppy|chó con/i)
    expect(await names('chó 3 kg 3 tháng ăn bao nhiêu')).toMatch(/puppy|chó con/i)
  })

  it('khan cap co nut goi cua hang', async () => {
    const res = await chat({ message: 'chó bị co giật' })
    expect(block(res, 'call').phone).toMatch(/^0/)
  })

  it('tu van theo ho so thu cung cua chinh khach', async () => {
    const named = await chat({ message: 'Milo ăn bao nhiêu là đủ' }, token)
    expect(block(named, 'guide').title).toBe('Khẩu phần cho Milo')
    const care = await chat({ action: { name: 'care_pet', payload: { value: 'pet-1' } } }, token)
    expect(block(care, 'guide').title).toBe('Chăm sóc Milo')
    // pet-4 la cua khach khac
    const other = await chat({ action: { name: 'care_pet', payload: { value: 'pet-4' } } }, token)
    expect(block(other, 'guide')).toBeUndefined()
    expect(block(await chat({ message: 'Milo ăn bao nhiêu là đủ' }), 'guide')).toBeUndefined()
  })

  it('bang gia theo loai dich vu, don hang va lich hen can dang nhap', async () => {
    const prices = await chat({ message: 'giá tiêm phòng bao nhiêu' })
    expect(res0(prices)).toEqual(['vaccine', 'vaccine'])
    expect(block(await chat({ message: 'đơn hàng của tôi' }), 'link').to).toBe('/dang-nhap')
    expect(block(await chat({ message: 'đơn hàng của tôi' }, token), 'link').to).toBe('/tai-khoan/don-hang')
    expect((await chat({ message: 'lịch hẹn của tôi' }, token)).status).toBe(200)
  })
  const res0 = (res) => res.body.blocks.filter((b) => b.type === 'service').map((b) => b.serviceType)

  it('moi bai viet duoc nhac toi deu ton tai', async () => {
    const ids = [...new Set(TOPICS.flatMap((t) => t.news || []))]
    expect(await News.countDocuments({ _id: { $in: ids } })).toBe(ids.length)
  })
})
