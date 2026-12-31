// Bo hieu cau hoi cua chatbot: doc tin nhan -> biet khach hoi gi -> soan cau tra loi.
// Ham thuan, khong goi CSDL. Nhung gi can CSDL (gia, san pham, bai viet, lich hen) tra ve
// trong `need` de noi goi tu lay. Ban sao y het nam o client/src/mocks/chat/.
import { BREEDS, EMERGENCIES, FOODS, TOPICS } from './careKnowledge.js'

export const MAIN_SUGGESTIONS = [
  'Chăm sóc thú cưng',
  'Dấu hiệu bệnh thường gặp',
  'Tính khẩu phần ăn',
  'Xử lý khẩn cấp',
  'Còn lịch trống không?',
  'Đặt lịch',
  'Bảng giá dịch vụ',
  'Giờ mở cửa',
  'Gợi ý sản phẩm',
]
const HEALTH_NOTE = 'Thông tin tham khảo, không thay thế chẩn đoán của bác sĩ thú y.'

// ---------------------------------------------------------------- Doc chu

const clean = (s) => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
export const stripTones = (s) =>
  clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')

// Tu mot am tiet khi bo dau rat de nham (ho/họ/hồ, tai/tài/tại...), chi giu vai tu it nham
const SAFE_SHORT = new Set(['tam', 'non', 'sot', 'nho', 'cho', 'meo', 'mua', 'kham', 'cun'])

// Tra ve ham cham diem: cum khop cang dai diem cang cao, khong khop thi 0
function createMatcher(message) {
  const toned = ` ${clean(message)} `
  const plain = ` ${stripTones(message)} `
  const hasTones = toned !== plain
  const score = (key, tonesOnly) => {
    const words = key.split(' ').length
    if (toned.includes(` ${clean(key)} `)) return words * words
    if (tonesOnly) return 0
    const bare = stripTones(key)
    if (words === 1 && bare.length <= 4 && !SAFE_SHORT.has(bare)) return 0
    return plain.includes(` ${bare} `) ? words * words * 0.9 : 0
  }
  // Cau co dau: uu tien khop dung dau; khong thay gi moi thu khong dau
  const best = (keys) => {
    const exact = Math.max(0, ...keys.map((k) => score(k, true)))
    return exact || (hasTones ? 0 : Math.max(0, ...keys.map((k) => score(k, false))))
  }
  const loose = (keys) => Math.max(0, ...keys.map((k) => score(k, false)))
  return { toned, plain, hasTones, words: plain.trim() ? plain.trim().split(' ').length : 0, best, loose, has: (...keys) => best(keys) > 0 }
}

function pick(list, m, method = 'best') {
  let found = null
  let top = 0
  for (const item of list) {
    const s = m[method](item.keys) * (item.weight || 1)
    if (s > top) {
      top = s
      found = item
    }
  }
  return { item: found, score: top }
}

function findSpecies(m) {
  const breed = pick(BREEDS, m).item
  const cat = m.has('mèo', 'miu', 'hoàng thượng')
  const dog = m.has('chó', 'cún', 'cẩu')
  if (cat && dog) return m.hasTones ? '' : 'cat' // khong dau: "cho meo" la "cho mèo"
  if (cat) return 'cat'
  if (dog) return m.hasTones || !breed ? 'dog' : breed.species
  return breed?.species || ''
}

const toNumber = (s) => Number(String(s).replace(',', '.'))

export function readWeight(message) {
  const found = stripTonesKeepNumbers(message).match(/(\d+(?:[.,]\d+)?)\s*(?:kg|ky|ki|can)\b/)
  const kg = found ? toNumber(found[1]) : 0
  return kg > 0 && kg <= 100 ? kg : 0
}

export function readAgeMonths(message) {
  const text = stripTonesKeepNumbers(message)
  const found = text.match(/(\d+(?:[.,]\d+)?)\s*(tuan|thang|tuoi|nam)\b/)
  if (!found) return null
  const value = toNumber(found[1])
  const months = found[2] === 'tuan' ? value / 4.345 : found[2] === 'thang' ? value : value * 12
  return months <= 360 ? months : null
}

const stripTonesKeepNumbers = (s) =>
  String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase()

// ---------------------------------------------------------------- Doc ngay gio (hoi lich trong)

const DAY_MS = 86400000
const pad = (n) => String(n).padStart(2, '0')
const keyOf = (ms) => new Date(ms).toISOString().slice(0, 10)
// 0h hom nay theo gio Viet Nam, bieu dien bang UTC de cong tru ngay cho de
const vnToday = (now) => Math.floor((new Date(now).getTime() + 7 * 3600000) / DAY_MS) * DAY_MS
const WEEKDAY_WORDS = { hai: 1, ba: 2, tu: 3, nam: 4, sau: 5, bay: 6 }

function dateKeyFrom(day, month, today) {
  const year = new Date(today).getUTCFullYear()
  for (const y of [year, year + 1]) {
    const ms = Date.UTC(y, month - 1, day)
    if (new Date(ms).getUTCDate() !== day || new Date(ms).getUTCMonth() !== month - 1) return ''
    if (ms >= today) return keyOf(ms)
  }
  return ''
}

// "mai", "thứ 7", "chủ nhật tuần sau", "5/1", "ngày 5" -> 'YYYY-MM-DD'; khong co thi ''
export function readDate(message, now = new Date()) {
  const s = stripTonesKeepNumbers(message)
  const today = vnToday(now)
  const dayMonth = s.match(/\b(\d{1,2})\s*[/-]\s*(\d{1,2})\b/) || s.match(/\bngay (\d{1,2}) thang (\d{1,2})\b/)
  if (dayMonth) return dateKeyFrom(Number(dayMonth[1]), Number(dayMonth[2]), today)
  const dayOnly = s.match(/\bngay (?:mung )?(\d{1,2})\b/)
  if (dayOnly) {
    const month = new Date(today).getUTCMonth()
    return dateKeyFrom(Number(dayOnly[1]), month + 1, today).startsWith(String(new Date(today).getUTCFullYear()))
      ? dateKeyFrom(Number(dayOnly[1]), month + 1, today)
      : dateKeyFrom(Number(dayOnly[1]), ((month + 1) % 12) + 1, today)
  }
  if (/\b(ngay kia|ngay mot)\b/.test(s) || /(^|\s)mốt(\s|$|[?.,])/.test(message.normalize('NFC').toLowerCase())) return keyOf(today + 2 * DAY_MS)
  const weekday = s.match(/\bthu (hai|ba|tu|nam|sau|bay|[2-7])\b/) || s.match(/\bt([2-7])\b/)
  let target = null
  if (weekday) target = WEEKDAY_WORDS[weekday[1]] ?? Number(weekday[1]) - 1
  else if (/\b(chu nhat|cn)\b/.test(s)) target = 7
  else if (/\bcuoi tuan\b/.test(s)) target = 6
  if (target != null) {
    const todayIndex = new Date(today).getUTCDay() || 7 // thu 2 = 1 ... chu nhat = 7
    if (/\btuan (sau|toi)\b/.test(s)) return keyOf(today + (7 - todayIndex + target) * DAY_MS)
    return keyOf(today + ((target - todayIndex + 7) % 7) * DAY_MS)
  }
  if (/\b(hom nay|sang nay|trua nay|chieu nay|toi nay|bay gio|bua nay)\b/.test(s)) return keyOf(today)
  if (/\bmai\b/.test(s)) return keyOf(today + DAY_MS)
  return ''
}

const PERIODS = [
  { id: 'sáng', keys: ['sáng', 'sáng mai', 'sáng nay', 'buổi sáng'] },
  { id: 'trưa', keys: ['trưa', 'trưa mai', 'trưa nay', 'buổi trưa'] },
  { id: 'chiều', keys: ['chiều', 'buổi chiều'] },
  { id: 'tối', keys: ['tối', 'tối mai', 'tối nay', 'buổi tối'] },
]

// "3h chiều" -> '15:00', "9h30" -> '09:30'. Gio nho hon 7 ma khong noi sang thi hieu la buoi chieu.
export function readTime(message, period = '') {
  const found = stripTonesKeepNumbers(message).match(/\b(\d{1,2})\s*(?:h|gio|:)\s*(\d{2})?\b/)
  if (!found) return ''
  let hour = Number(found[1])
  const minute = Number(found[2] || 0)
  if (hour < 12 && (period === 'chiều' || period === 'tối' || (hour < 7 && period !== 'sáng'))) hour += 12
  return hour < 24 && minute < 60 ? `${pad(hour)}:${pad(minute)}` : ''
}

const FREE_SLOT_KEYS = [
  'còn lịch', 'còn trống', 'lịch trống', 'giờ trống', 'khung giờ trống', 'chỗ trống', 'ngày trống', 'ngày nào trống', 'giờ nào trống',
  'còn slot', 'còn phòng', 'còn giờ nào', 'còn khung giờ', 'còn ngày nào', 'trống lịch', 'kín lịch', 'lịch kín', 'kín chỗ', 'hết lịch', 'xem lịch trống',
]

// Khach co dang hoi con cho hay khong
function asksFreeSlot(m) {
  if (m.has(...FREE_SLOT_KEYS)) return true
  if (m.hasTones) return m.has('còn chỗ', 'hết chỗ')
  // Khong dau, "con cho" thuong la "con chó": chi nhan khi hoi "con cho khong", "con cho trong"
  return /\bcon cho (trong|nao|khong|ko|k|chua)\s*(khong|ko|k|chua)?\s*$/.test(m.plain.trim())
}

function serviceTypeOf(m) {
  const found = pick(SERVICE_TYPES, m).item?.id
  if (found) return found
  if (/\btiem\b/.test(m.plain)) return 'vaccine'
  return m.has('phòng') || /\bcon phong\b/.test(m.plain) ? 'boarding' : ''
}

// ---------------------------------------------------------------- Soan cau tra loi

const text = (value) => ({ type: 'text', text: value })
const guide = (title, sections, extra = {}) => ({
  type: 'guide',
  title,
  tone: 'info',
  sections: sections.filter((s) => s.items?.length),
  ...extra,
})
const SPECIES_NAME = { dog: 'chó', cat: 'mèo', other: 'bé' }

function answerTopic(topic, species) {
  const both = species !== 'dog' && species !== 'cat'
  return {
    blocks: [
      guide(
        topic.title,
        [
          { title: topic.health ? 'Chăm sóc tại nhà' : 'Cách làm', items: topic.tips },
          { title: 'Riêng với chó', items: both || species === 'dog' ? topic.dog : [] },
          { title: 'Riêng với mèo', items: both || species === 'cat' ? topic.cat : [] },
          { title: 'Khi nào cần gặp bác sĩ', tone: 'warning', items: topic.vet },
        ],
        topic.health ? { note: HEALTH_NOTE } : {}
      ),
    ],
    need: { articles: topic.news, product: topic.product, species, service: topic.service },
    quick: topic.ask,
    context: { kind: 'topic', topic: topic.id, species },
  }
}

function answerEmergency(item, intro) {
  return {
    blocks: [
      text(intro || (item.human ? 'Bạn hãy xử lý ngay theo các bước sau:' : 'Đây có thể là tình huống khẩn cấp. Bạn làm ngay các bước sau và đưa bé đi khám:')),
      guide(
        item.title,
        [
          { title: 'Làm ngay', items: item.todo },
          { title: 'Tuyệt đối tránh', tone: 'warning', items: item.avoid },
        ],
        {
          tone: 'danger',
          note: item.human
            ? 'Hãy liên hệ cơ sở y tế, PawCare không tư vấn điều trị cho người.'
            : 'Ngoài giờ mở cửa của PawCare, hãy đến phòng khám thú y 24/7 gần nhất.',
        }
      ),
    ],
    need: item.human ? {} : { call: true },
    context: { kind: 'emergency', topic: item.id },
  }
}

const LEVELS = {
  toxic: { title: 'Không được cho ăn', tone: 'danger' },
  limit: { title: 'Hạn chế, chỉ một ít', tone: 'warning' },
  ok: { title: 'Ăn được', tone: 'success' },
}

function answerFood(food, species) {
  const level = LEVELS[food.level]
  const sections = [{ title: '', items: [food.note] }]
  if (food.level === 'toxic') {
    sections.push({
      title: 'Nếu bé đã lỡ ăn',
      tone: 'warning',
      items: ['Ghi lại lượng đã ăn và thời gian, gọi bác sĩ thú y ngay. Không tự gây nôn.'],
    })
  }
  return {
    blocks: [guide(`${food.name}: ${level.title.toLowerCase()}`, sections, { tone: level.tone })],
    need: food.level === 'toxic' ? { call: true } : {},
    quick: [
      species === 'cat' ? 'Mèo không được ăn gì?' : 'Chó không được ăn gì?',
      'Tính khẩu phần ăn',
    ],
    context: { kind: 'food', topic: food.id, species },
  }
}

function answerFoodList(species) {
  const names = (level) =>
    FOODS.filter((f) => f.level === level && !(species === 'dog' && ['lily', 'dogfood'].includes(f.id))).map(
      (f) => f.name
    )
  return {
    blocks: [
      guide(`Thực phẩm cho ${SPECIES_NAME[species] || 'chó mèo'}`, [
        { title: LEVELS.toxic.title, tone: 'warning', items: names('toxic') },
        { title: LEVELS.limit.title, items: [names('limit').slice(0, 10).join(', ')] },
        { title: LEVELS.ok.title, items: [`${names('ok').join(', ')} (nấu chín, không gia vị)`] },
      ]),
    ],
    need: { articles: species === 'cat' ? ['news-4'] : ['news-24'] },
    quick: ['Chó ăn trứng được không?', 'Mèo uống sữa được không?', 'Tính khẩu phần ăn'],
    context: { kind: 'food', species },
  }
}

// ---------------------------------------------------------------- Tinh toan theo tung be

function stageOf(species, months) {
  if (species === 'cat') {
    if (months < 12) return 'young'
    return months >= 120 ? 'senior' : 'adult'
  }
  if (months < 12) return 'young'
  return months >= 84 ? 'senior' : 'adult'
}

// Nang luong luc nghi = 70 x can nang^0,75, nhan he so theo loai va do tuoi.
export function dailyFood({ species, weight, months = 24 }) {
  const stage = stageOf(species, months)
  let factor
  if (species === 'cat') factor = { young: 2.5, adult: 1.2, senior: 1.1 }[stage]
  else if (stage === 'young') factor = months < 4 ? 3 : 2
  else factor = stage === 'senior' ? 1.4 : 1.6
  const kcal = 70 * weight ** 0.75 * factor
  const grams = kcal / (species === 'cat' ? 3.8 : 3.6)
  const round = (n) => Math.max(5, Math.round(n / 5) * 5)
  let meals = 2
  if (months < 4) meals = 4
  else if (months < 12 || species === 'cat') meals = 3
  return { kcal: Math.round(kcal / 10) * 10, from: round(grams * 0.9), to: round(grams * 1.1), meals }
}

// Quy doi tuoi: nam dau 15, nam thu hai them 9, sau do them 4-6 moi nam tuy loai va can nang
export function humanAge({ species, months, weight = 10 }) {
  const years = months / 12
  if (years <= 1) return Math.max(1, Math.round(years * 15))
  if (years <= 2) return Math.round(15 + (years - 1) * 9)
  let perYear = 4
  if (species === 'dog' && weight > 25) perYear = 6
  else if (species === 'dog' && weight > 10) perYear = 5
  return Math.round(24 + (years - 2) * perYear)
}

function ageLabel(months) {
  if (months < 1) return 'dưới 1 tháng'
  const total = Math.floor(months)
  const years = Math.floor(total / 12)
  const rest = total % 12
  return [years && `${years} tuổi`, rest && `${rest} tháng`].filter(Boolean).join(' ')
}

export function monthsSince(birthDate, now = new Date()) {
  const born = new Date(birthDate)
  if (Number.isNaN(born.getTime())) return null
  return Math.max(0, (now - born) / (30.4375 * 86400000))
}

function vaccineAdvice(species, months) {
  if (months < 1.4) return 'Chưa đến tuổi tiêm. Mũi tổng hợp đầu tiên lúc 6–8 tuần tuổi.'
  if (months < 4) return 'Đang trong giai đoạn tiêm mũi tổng hợp, nhắc mỗi 3–4 tuần đến đủ 16 tuần tuổi. Mũi dại từ 12 tuần tuổi.'
  return species === 'cat'
    ? 'Tiêm dại nhắc lại mỗi năm. Mũi tổng hợp nhắc theo lịch của bác sĩ.'
    : 'Tiêm dại và mũi tổng hợp nhắc lại mỗi năm.'
}

function dewormAdvice(months) {
  if (months < 3) return 'Tẩy giun mỗi 2 tuần.'
  return months < 6 ? 'Tẩy giun mỗi tháng.' : 'Tẩy giun 3 tháng một lần.'
}

function foodLine({ species, weight, months }) {
  const f = dailyFood({ species, weight, months: months ?? 24 })
  return `Khoảng ${f.from}–${f.to} g hạt mỗi ngày (${f.kcal} kcal), chia ${f.meals} bữa.`
}

const FOOD_NOTE = 'Ước tính cho hạt khoảng 360–380 kcal/100 g và bé đã triệt sản, vận động vừa. Hãy xem thêm bảng trên bao bì và điều chỉnh theo cân nặng thực tế.'

export function answerPet(pet, now = new Date()) {
  const months = monthsSince(pet.birthDate, now) ?? 24
  const known = pet.species === 'dog' || pet.species === 'cat'
  const breed = pick(BREEDS, createMatcher(pet.breed)).item
  const stage = { young: 'đang lớn', adult: 'trưởng thành', senior: 'lớn tuổi' }[stageOf(pet.species, months)]
  return {
    blocks: [
      guide(
        `Chăm sóc ${pet.name}`,
        [
          {
            title: 'Hồ sơ',
            items: [
              `${pet.breed}, ${ageLabel(months)}, ${pet.weight} kg${known ? ` (${stage})` : ''}`,
              known &&
                `Tương đương khoảng ${humanAge({ species: pet.species, months, weight: pet.weight })} tuổi người.`,
            ].filter(Boolean),
          },
          { title: 'Khẩu phần', items: known ? [foodLine({ ...pet, months })] : [] },
          {
            title: 'Phòng bệnh',
            items: known ? [vaccineAdvice(pet.species, months), dewormAdvice(months)] : ['Nên khám sức khỏe định kỳ 6–12 tháng một lần.'],
          },
          { title: `Lưu ý với giống ${breed?.name || ''}`, items: breed?.points || [] },
        ],
        { note: known ? FOOD_NOTE : '' }
      ),
    ],
    need: { articles: breed?.news },
    quick: ['Lịch tiêm phòng', stage === 'lớn tuổi' ? 'Chăm sóc thú lớn tuổi' : 'Huấn luyện lệnh cơ bản', 'Đặt lịch'],
    context: { kind: 'pet', species: pet.species, pet: pet.id },
  }
}

function answerFoodAmount({ species, weight, months, name }) {
  return {
    blocks: [
      guide(
        `Khẩu phần cho ${name || `${SPECIES_NAME[species]} ${weight} kg`}`,
        [
          {
            title: 'Mỗi ngày',
            items: [
              foodLine({ species, weight, months }),
              months == null ? 'Mình đang tính cho bé trưởng thành. Bé còn nhỏ sẽ cần nhiều hơn.' : '',
              'Cho ăn kèm pate thì bớt hạt tương ứng. Quà vặt không quá 10%.',
            ].filter(Boolean),
          },
        ],
        { note: FOOD_NOTE }
      ),
    ],
    need: { product: 'Thức ăn hạt', species, months },
    quick: ['Kiểm soát cân nặng', species === 'cat' ? 'Mèo không được ăn gì?' : 'Chó không được ăn gì?'],
    context: { kind: 'food_amount', species },
  }
}

function askPet(action, label, pets, hint) {
  return {
    blocks: [
      text(hint),
      ...(pets.length
        ? [{ type: 'slots', label, action, payload: {}, items: pets.map((p) => ({ value: p.id, label: p.name, disabled: false })) }]
        : []),
    ],
  }
}

// ---------------------------------------------------------------- Phan loai cau hoi

const SERVICE_TYPES = [
  { id: 'boarding', keys: ['khách sạn', 'hotel', 'lưu trú', 'gửi thú cưng', 'gửi chó', 'gửi mèo', 'gửi bé', 'daycare', 'trông giữ', 'trông bé', 'gửi'] },
  { id: 'vaccine', keys: ['tiêm phòng', 'tiêm', 'vaccine', 'vắc xin', 'chích ngừa'] },
  { id: 'checkup', keys: ['khám', 'khám bệnh', 'sức khỏe', 'siêu âm', 'xét nghiệm', 'da liễu'] },
  { id: 'grooming', keys: ['tắm', 'spa', 'grooming', 'cắt tỉa', 'cạo lông', 'tỉa lông', 'cắt lông', 'cạo vôi', 'combo'] },
]

const PRODUCT_CATEGORIES = [
  { id: 'Pate', keys: ['pate', 'thức ăn ướt', 'súp thưởng'] },
  { id: 'Cát vệ sinh', keys: ['cát', 'cát vệ sinh', 'cát mèo'] },
  { id: 'Thuốc', keys: ['thuốc', 'trị ve', 'nexgard', 'nhỏ gáy', 'thuốc giun', 'thuốc ve'] },
  { id: 'Thức ăn hạt', keys: ['hạt', 'thức ăn', 'đồ ăn', 'royal canin', 'thức ăn hạt'] },
]

export function plan({ message = '', pets = [], context = {}, now = new Date() } = {}) {
  const m = createMatcher(message)
  const { has, plain } = m
  const known = context || {}
  const species = findSpecies(m)
  const myPet = pets.find((p) => m.loose([p.name]) > 0 && (m.hasTones || p.name.length > 2))
  const target = species || myPet?.species || ''
  const topic = pick(TOPICS, m)
  const eats = /\b(an|uong|liem|nuot|gam|nhai)\b/.test(plain)

  // 1) Khan cap
  const urgent = pick(EMERGENCIES, m)
  // Khong dau, "bị tiêu chảy" va "bí tiểu" deu bat dau bang "bi tieu"
  if (urgent.item?.id === 'urinary-block' && plain.includes(' tieu chay ')) urgent.item = null
  const nailBleeding = topic.item?.id === 'nail' && urgent.item?.id === 'trauma'
  if (urgent.item && !nailBleeding) return { intent: 'care', ...answerEmergency(urgent.item) }
  const food = pick(FOODS, m)
  const already = /\b(lo|vua|moi|da|trom|nham|nuot|an phai|an het)\b/.test(plain)
  const asksPermission = /(duoc khong|duoc ko|duoc k\b|co nen|nen cho|co the|an duoc)/.test(plain)
  if (food.item?.level === 'toxic' && eats && already && !asksPermission) {
    return {
      intent: 'care',
      ...answerEmergency(
        EMERGENCIES.find((e) => e.id === 'poison'),
        `${food.item.name} nguy hiểm với thú cưng. ${food.item.note} Bạn xử lý ngay nhé:`
      ),
    }
  }

  // 2) Chao hoi
  if (m.words <= 5 && !topic.item) {
    if (has('cảm ơn', 'cám ơn', 'thanks', 'thank')) return { intent: 'thanks' }
    if (has('tạm biệt', 'bye', 'pp')) return { intent: 'bye' }
    if (has('xin chào', 'chào', 'chào bạn', 'hello', 'hi', 'alo', 'hey')) return { intent: 'hello' }
  }

  // 3) Viec tai cua hang
  if (has('đơn hàng của tôi', 'đơn hàng', 'đơn của tôi', 'theo dõi đơn')) return { intent: 'orders' }
  const type = serviceTypeOf(m)
  const askedDate = readDate(message, now)
  const period = pick(PERIODS, m).item?.id || ''
  const followsUp =
    known.kind === 'availability' &&
    m.words <= 7 &&
    (askedDate || type || period || readTime(message)) &&
    (!topic.item || /^(the |vay )?con /.test(plain.trim())) &&
    !has('đặt lịch', 'giá', 'bao nhiêu')
  if (asksFreeSlot(m) || followsUp) {
    const date = askedDate || (followsUp ? known.date : '') || ''
    const service = type || (followsUp ? known.topic : '') || 'grooming'
    return {
      intent: 'availability',
      service,
      date,
      period,
      time: readTime(message, period),
      context: { kind: 'availability', topic: service, date },
    }
  }
  if (has('hủy lịch', 'huỷ lịch', 'đổi lịch', 'dời lịch')) return { intent: 'change_booking' }
  if (has('lịch hẹn của tôi', 'xem lịch hẹn', 'lịch của tôi', 'lịch hẹn sắp tới')) return { intent: 'appointments' }
  if (has('đặt lịch', 'đặt hẹn', 'đặt chỗ', 'book lịch', 'đăng ký khám')) return { intent: 'booking' }
  if (has('khuyến mãi', 'khuyến mại', 'ưu đãi', 'giảm giá', 'voucher', 'mã giảm')) return { intent: 'promotions' }
  if (has('thanh toán', 'giao hàng', 'phí ship', 'ship', 'vận chuyển hàng', 'trả hàng', 'chuyển khoản')) return { intent: 'payment' }

  const service = pick(SERVICE_TYPES, m)
  const category = pick(PRODUCT_CATEGORIES, m)
  if (has('giá', 'bảng giá', 'chi phí', 'bao nhiêu tiền', 'hết bao nhiêu', 'giá bao nhiêu', 'giá tắm', 'giá khám', 'giá tiêm', 'giá khách sạn', 'tốn bao nhiêu')) {
    if (!service.item && category.item) return { intent: 'products', category: category.item.id, species: target }
    return { intent: 'prices', service: service.item?.id || '' }
  }
  if (has('giờ mở cửa', 'mở cửa', 'giờ làm việc', 'đóng cửa', 'địa chỉ', 'số điện thoại', 'hotline', 'liên hệ', 'zalo', 'gặp nhân viên', 'cửa hàng ở đâu', 'pawcare ở đâu')) {
    return { intent: 'contact' }
  }
  if (has('sản phẩm', 'gợi ý sản phẩm', 'phụ kiện', 'mua', 'có bán') && !has('mua về', 'mới mua')) {
    return { intent: 'products', category: category.item?.id || '', species: target }
  }

  // 4) Menu
  if (has('chăm sóc thú cưng', 'cách chăm sóc', 'kỹ năng chăm sóc', 'kiến thức chăm sóc') && m.words <= 7 && !species && !myPet) {
    return {
      intent: 'care',
      blocks: [
        text('Bạn muốn tìm hiểu phần nào? Bấm một mục hoặc gõ câu hỏi, ví dụ “mèo rụng lông nhiều” hay “chó ăn nho được không”.'),
        ...(pets.length ? [askPet('care_pet', 'Tư vấn riêng cho bé của bạn:', pets, '').blocks[1]] : []),
      ],
      quick: ['Tắm cho bé thế nào?', 'Chải lông thế nào?', 'Cho ăn đúng cách', 'Lịch tiêm phòng', 'Tẩy giun khi nào?', 'Trị ve rận thế nào?', 'Tập đi vệ sinh đúng chỗ', 'Huấn luyện lệnh cơ bản', 'Chăm chó con mới về', 'Chăm bé mùa nắng nóng'],
    }
  }
  if (has('xử lý khẩn cấp', 'cấp cứu', 'khẩn cấp', 'sơ cứu') && topic.score < 4) {
    return {
      intent: 'care',
      blocks: [text('Bé đang gặp tình huống nào? Nếu bé khó thở, bất tỉnh hoặc co giật, hãy vừa đọc vừa đưa bé đi cấp cứu.')],
      need: { call: true },
      quick: ['Ngộ độc', 'Co giật', 'Bị hóc xương', 'Chảy máu nhiều', 'Sốc nhiệt', 'Mèo bí tiểu', 'Tiêu chảy ra máu', 'Bị chó cắn'],
    }
  }

  // 5) Tinh khau phan, tuoi
  const weight = readWeight(message) || (myPet ? myPet.weight : 0)
  const months = readAgeMonths(message) ?? (myPet ? monthsSince(myPet.birthDate, now) : null)
  if (has('khẩu phần', 'ăn bao nhiêu', 'lượng thức ăn', 'lượng ăn', 'bao nhiêu gram', 'bao nhiêu gam', 'ăn mấy gram', 'tính khẩu phần ăn') || (known.kind === 'food_amount' && readWeight(message))) {
    const kind = target || (['dog', 'cat'].includes(known.species) ? known.species : '')
    if (weight && (kind === 'dog' || kind === 'cat')) {
      return { intent: 'care', ...answerFoodAmount({ species: kind, weight, months, name: myPet?.name }) }
    }
    return {
      intent: 'care',
      ...askPet('care_food', 'Hoặc chọn bé của bạn:', pets, 'Bạn cho mình biết loài, cân nặng và tuổi nhé. Ví dụ: “chó 8 kg 2 tuổi ăn bao nhiêu”.'),
      quick: ['Chó 5 kg ăn bao nhiêu?', 'Mèo 4 kg ăn bao nhiêu?'],
      context: { kind: 'food_amount', species: kind },
    }
  }
  if (has('tuổi người', 'quy đổi tuổi', 'đổi tuổi')) {
    const kind = target || 'dog'
    if (months != null && kind !== 'other') {
      return {
        intent: 'care',
        blocks: [text(`${myPet?.name || `Bé ${SPECIES_NAME[kind]}`} ${ageLabel(months)} tương đương khoảng ${humanAge({ species: kind, months, weight: weight || 10 })} tuổi người.`)],
        quick: ['Tính khẩu phần ăn', 'Chăm sóc thú lớn tuổi'],
      }
    }
    return { intent: 'care', blocks: [text('Bạn cho mình biết loài và tuổi của bé nhé. Ví dụ: “chó 3 tuổi bằng bao nhiêu tuổi người”.')], quick: ['Chó 3 tuổi bằng bao nhiêu tuổi người?', 'Mèo 5 tuổi bằng bao nhiêu tuổi người?'] }
  }

  // 6) An duoc hay khong
  const foodSpecies = target || known.species || ''
  if (/\b(khong|ko|k|cam|tranh|kieng)\b.*\ban (gi|nhung gi)\b/.test(plain) || has('thực phẩm nguy hiểm', 'thực phẩm cấm', 'thức ăn cấm') || /\ban duoc (nhung )?gi\b/.test(plain)) {
    return { intent: 'care', ...answerFoodList(foodSpecies) }
  }
  const asksFood = eats && (asksPermission || /\b(an|uong|liem|gam)\b.*\b(khong|ko|co sao|doc|hai|tot)\b/.test(plain) || topic.score < 4)
  if (food.item && (asksFood || (known.kind === 'food' && m.words <= 6) || m.words <= 2)) {
    return { intent: 'care', ...answerFood(food.item, foodSpecies) }
  }

  // 7) Chu de cham soc
  if (category.item && topic.score < 1 && !eats) {
    return { intent: 'products', category: category.item.id, species: target }
  }
  if (topic.item) return { intent: 'care', ...answerTopic(topic.item, target) }
  // "cho mèo ăn thế nào", "cách cho corgi ăn": ten be nam giua cum "cho ăn"
  if ((m.hasTones ? has('cho') && has('ăn') : /\bcho\b.*\ban\b/.test(plain)) && /\b(the nao|lam sao|cach|ra sao|gi)\b/.test(plain)) {
    return { intent: 'care', ...answerTopic(TOPICS.find((t) => t.id === 'feeding'), target) }
  }
  if (has('bệnh', 'bị bệnh', 'ốm', 'bị ốm', 'thú y', 'bác sĩ', 'triệu chứng', 'dấu hiệu bệnh', 'không khỏe')) {
    return {
      intent: 'care',
      blocks: [
        guide(
          'Bé có dấu hiệu bệnh',
          [
            { title: 'Quan sát và ghi lại', items: ['Ăn uống, đi vệ sinh, nôn, ho, dáng đi khác thường từ khi nào.', 'Màu nướu: hồng là bình thường. Nhợt, tím hoặc vàng cần khám ngay.', 'Thân nhiệt bình thường khoảng 38–39,2°C.'] },
            { title: 'Đi cấp cứu ngay khi', tone: 'warning', items: ['Khó thở, co giật, bất tỉnh, chảy máu không cầm.', 'Bí tiểu, bụng căng cứng, nôn hoặc tiêu chảy ra máu.'] },
          ],
          { note: HEALTH_NOTE }
        ),
        text('Bé đang có triệu chứng nào? Bạn bấm chọn để mình hướng dẫn kỹ hơn.'),
      ],
      need: { service: 'checkup' },
      quick: ['Bé bị tiêu chảy', 'Bé bị nôn', 'Bé bỏ ăn', 'Bé bị sốt', 'Bé bị ho', 'Bé bị ngứa', 'Đặt lịch'],
    }
  }

  // 8) Hoi noi tiep: "con meo thi sao?"
  if (target && m.words <= 7 && known.topic) {
    if (known.kind === 'topic') {
      const previous = TOPICS.find((t) => t.id === known.topic)
      if (previous) return { intent: 'care', ...answerTopic(previous, target) }
    }
    if (known.kind === 'food') {
      const previous = FOODS.find((f) => f.id === known.topic)
      if (previous) return { intent: 'care', ...answerFood(previous, target) }
    }
  }
  if (myPet) return { intent: 'care', ...answerPet(myPet, now) }
  const breed = pick(BREEDS, m).item
  if (breed) {
    return {
      intent: 'care',
      blocks: [guide(`Chăm sóc ${breed.name}`, [{ title: 'Cần nhớ', items: breed.points }])],
      need: { articles: breed.news },
      quick: ['Tính khẩu phần ăn', 'Lịch tiêm phòng', 'Tắm cho bé thế nào?'],
      context: { kind: 'breed', topic: breed.id, species: breed.species },
    }
  }
  if (has('bé của tôi', 'thú cưng của tôi', 'bé nhà mình', 'bé nhà tôi', 'bé của mình', 'hồ sơ thú cưng')) {
    return pets.length === 1
      ? { intent: 'care', ...answerPet(pets[0], now) }
      : { intent: 'care', ...askPet('care_pet', 'Chọn bé:', pets, pets.length ? 'Bạn muốn xem tư vấn cho bé nào?' : 'Bạn đăng nhập và thêm hồ sơ thú cưng để mình tư vấn riêng cho bé nhé.') }
  }

  // 9) Cac tu khoa rong hon
  if (category.item) return { intent: 'products', category: category.item.id, species: target }
  if (service.item) return { intent: 'prices', service: service.item.id }
  if (has('hẹn', 'dịch vụ')) return has('dịch vụ') ? { intent: 'prices', service: '' } : { intent: 'booking' }
  if (has('mấy giờ', 'giờ nào')) return { intent: 'contact' }
  return { intent: 'unknown', species: target }
}

// Khach bam mot ngay trong danh sach ngay con cho
export function planDate({ serviceId = '', type = '', value = '' } = {}) {
  const date = String(value)
  return { intent: 'availability', serviceId: String(serviceId), date, context: { kind: 'availability', topic: String(type), date } }
}

// Nut bam chon be trong khung chat
export function planAction(name, pet, now = new Date()) {
  if (name === 'care_pet') return { intent: 'care', ...answerPet(pet, now) }
  if (pet.species === 'other') return { intent: 'care', ...answerPet(pet, now) }
  return {
    intent: 'care',
    ...answerFoodAmount({ species: pet.species, weight: pet.weight, months: monthsSince(pet.birthDate, now), name: pet.name }),
  }
}

const STOP_WORDS = new Set('cho meo thu cung be cua la co khong thi va nhu the nao lam sao gi bi khi nen cach duoc nhieu mot nhung toi minh ban a oi voi de trong tai pawcare can hay'.split(' '))

// Xep hang bai viet / san pham theo so tu trung voi cau hoi
export function rankByWords(message, items, getText, minHits = 1) {
  const words = [...new Set(stripTones(message).split(' '))].filter((w) => w.length > 1 && !STOP_WORDS.has(w))
  return items
    .map((item) => {
      const target = ` ${stripTones(getText(item))} `
      return { item, hits: words.filter((w) => target.includes(` ${w} `)).length }
    })
    .filter((r) => r.hits >= minHits)
    .sort((a, b) => b.hits - a.hits)
    .map((r) => r.item)
}
