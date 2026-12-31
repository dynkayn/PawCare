// Ghep cau tra loi voi du lieu cua cua hang. `data` la cac ham lay du lieu do noi goi dua vao
// (MongoDB o server, localStorage o che do gia), nen hai ben tra loi giong het nhau.
// Ban sao y het nam o client/src/mocks/chat/.
import { MAIN_SUGGESTIONS, rankByWords } from './careBrain.js'

const text = (value) => ({ type: 'text', text: value })
const link = (label, to) => ({ type: 'link', label, to })
const quick = (items) => ({ type: 'quick', items })
const money = (n) => `${new Intl.NumberFormat('vi-VN').format(n)} đ`

const SERVICES = {
  grooming: { name: 'Spa & Grooming', chip: 'Giá tắm spa' },
  checkup: { name: 'Khám sức khỏe', chip: 'Giá khám sức khỏe' },
  vaccine: { name: 'Tiêm phòng', chip: 'Giá tiêm phòng' },
  boarding: { name: 'Lưu trú', chip: 'Giá khách sạn thú cưng' },
}
const ORDER_STATUS = { pending: 'Chờ xử lý', shipping: 'Đang giao', completed: 'Hoàn thành', cancelled: 'Đã hủy' }
const APPOINTMENT_STATUS = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận' }

const articleBlock = (items) => ({
  type: 'articles',
  items: items.map((a) => ({ id: a.id, title: a.title, image: a.image })),
})
const callBlock = (settings) => ({ type: 'call', label: `Gọi ${settings.phone}`, phone: settings.phone })

function loginFirst(what) {
  return [text(`Bạn đăng nhập để xem ${what} nhé.`), link('Đăng nhập', '/dang-nhap')]
}

// Hat cho be con va be truong thanh khac nhau: khong goi y nham do tuoi
const YOUNG_FOOD = /puppy|kitten|junior|baby|chó con|mèo con/i
const ADULT_FOOD = /adult|senior|trưởng thành|lớn tuổi/i
function fitAge(items, months, limit) {
  const young = months != null && months < 12
  const fit = items.filter((p) => !(young ? ADULT_FOOD : YOUNG_FOOD).test(p.name))
  if (young) fit.sort((a, b) => Number(YOUNG_FOOD.test(b.name)) - Number(YOUNG_FOOD.test(a.name)))
  return fit.slice(0, limit)
}

async function withNeeds(plan, data) {
  const blocks = [...(plan.blocks || [])]
  const { articles, product, species, months, service, call } = plan.need || {}
  if (call) blocks.push(callBlock(await data.settings()))
  if (articles?.length) {
    const found = await data.articles(articles)
    if (found.length) blocks.push(articleBlock(found.slice(0, 2)))
  }
  if (product) {
    const all = await data.products({ category: product, species, message: '', limit: 100 })
    const items = plan.need.months === undefined ? all.slice(0, 2) : fitAge(all, months, 2)
    if (items.length) blocks.push({ type: 'products', label: 'Sản phẩm phù hợp', items })
  }
  if (service) blocks.push(link(`Xem dịch vụ ${SERVICES[service].name}`, `/dich-vu?type=${service}`))
  if (plan.quick?.length) blocks.push(quick(plan.quick))
  return blocks
}

async function prices(plan, data) {
  const services = await data.services(plan.service)
  if (plan.service) {
    return [
      text(`Bảng giá ${SERVICES[plan.service].name} tại PawCare, tính theo cân nặng của bé:`),
      ...services.slice(0, 3),
      link('Xem tất cả', `/dich-vu?type=${plan.service}`),
      quick(['Đặt lịch', 'Bảng giá dịch vụ']),
    ]
  }
  const lowest = (type) => {
    const all = services.filter((s) => s.serviceType === type).flatMap((s) => s.priceTiers.map((t) => t.price))
    return all.length ? Math.min(...all) : null
  }
  const lines = Object.entries(SERVICES)
    .map(([type, info]) => [info.name, lowest(type)])
    .filter(([, price]) => price != null)
    .map(([name, price]) => `${name}: từ ${money(price)}`)
  return [
    { type: 'guide', title: 'Bảng giá dịch vụ', tone: 'info', sections: [{ title: '', items: lines }], note: 'Giá thay đổi theo cân nặng của bé.' },
    text('Bạn muốn xem chi tiết dịch vụ nào?'),
    quick(Object.values(SERVICES).map((s) => s.chip)),
  ]
}

async function products(plan, data, message) {
  const items = await data.products({ category: plan.category, species: plan.species, message, limit: 3 })
  if (!items.length) {
    return [text('Hiện chưa có sản phẩm phù hợp với yêu cầu này. Bạn xem thêm ở cửa hàng nhé.'), link('Xem cửa hàng', '/san-pham')]
  }
  const who = { dog: ' cho chó', cat: ' cho mèo' }[plan.species] || ''
  return [
    text(`Mình gợi ý một vài sản phẩm${who} còn hàng tại PawCare:`),
    { type: 'products', items },
    link('Xem cửa hàng', '/san-pham'),
    ...(plan.species ? [] : [quick(['Sản phẩm cho chó', 'Sản phẩm cho mèo'])]),
  ]
}

const WEEKDAY_NAMES = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
const OTHER_CHIPS = {
  grooming: 'Còn lịch tắm không?',
  checkup: 'Còn lịch khám không?',
  vaccine: 'Còn lịch tiêm không?',
  boarding: 'Còn phòng khách sạn không?',
}
// Hoi chung chung ("còn lịch khám không") thi lay dich vu pho bien nhat cua loai do
const DEFAULT_SERVICE = { grooming: 'tắm sấy cơ bản', checkup: 'khám sức khỏe tổng quát', vaccine: 'vaccine tổng hợp', boarding: 'khách sạn qua đêm' }
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1)
const PERIOD_HOURS = { sáng: ['00:00', '11:59'], trưa: ['11:00', '13:00'], chiều: ['12:00', '17:59'], tối: ['17:00', '23:59'] }
const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))

function dayLabel(date, days, short = false) {
  const [y, m, d] = date.split('-').map(Number)
  const at = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`
  if (date === days[0]?.date) return `Hôm nay (${at})`
  if (date === days[1]?.date) return `Ngày mai (${at})`
  const index = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return short ? `${index ? `T${index + 1}` : 'CN'} ${at}` : `${WEEKDAY_NAMES[index]} (${at})`
}

// Chip chon ngay, ngay kin thi gach ngang
function daysBlock(service, days, shown, label) {
  return {
    type: 'slots',
    label,
    action: 'check_date',
    payload: { serviceId: service.id, type: service.serviceType },
    items: shown.map((d) => ({
      value: d.date,
      label: `${dayLabel(d.date, days, true)}: ${d.status === 'full' ? 'hết chỗ' : `còn ${d.open} giờ`}`,
      disabled: d.status === 'full',
    })),
  }
}

// "Mai còn chỗ không?" -> cac gio trong that, bam de dat luon
async function availability(plan, data, message) {
  const services = await data.services(plan.serviceId ? undefined : plan.service)
  const usual = rankByWords(DEFAULT_SERVICE[plan.service] || '', services, (s) => s.name, 0)
  const service = plan.serviceId
    ? services.find((s) => s.id === plan.serviceId)
    : rankByWords(message, usual, (s) => s.name)[0] || usual[0]
  if (!service) return [text('Dịch vụ này hiện chưa nhận lịch. Bạn chọn dịch vụ khác nhé.'), quick(['Bảng giá dịch vụ'])]

  const days = await data.openDays(service.id)
  const pickDays = (shown, label) => daysBlock(service, days, shown, label)
  const more = [
    link('Xem lịch trống cả tháng', `/dich-vu/${service.id}?lich=1`),
    quick(Object.entries(OTHER_CHIPS).filter(([type]) => type !== service.serviceType).map(([, chip]) => chip)),
  ]
  const today = days.find((d) => d.date === plan.date)

  if (!plan.date) {
    return [text(`Lịch trống 7 ngày tới của ${service.name}:`), pickDays(days.slice(0, 7), 'Bấm một ngày để xem giờ:'), ...more]
  }
  if (!today) {
    return [text(`PawCare chỉ nhận đặt lịch trước tối đa ${days.length} ngày. Bạn chọn một ngày gần hơn nhé:`), pickDays(days.slice(0, 7), 'Chọn ngày:'), ...more]
  }
  const when = dayLabel(plan.date, days)
  const free = (await data.slots(service.id, plan.date)).filter((s) => s.available).map((s) => s.time)
  if (!free.length) {
    const next = days.filter((d) => d.date > plan.date && d.status !== 'full').slice(0, 5)
    const line = plan.date === days[0].date ? `${when} không còn giờ trống cho ${service.name}.` : `${when} đã kín chỗ cho ${service.name}.`
    return next.length
      ? [text(`${line} Các ngày gần nhất còn chỗ:`), pickDays(next, 'Chọn ngày khác:'), ...more]
      : [text(`${line} Bạn gọi cửa hàng để được xếp lịch nhé.`), callBlock(await data.settings()), ...more]
  }

  let shown = free
  let intro = `${when} còn ${free.length} giờ trống cho ${service.name}.`
  if (plan.time) {
    const near = [...free].sort((a, b) => Math.abs(toMinutes(a) - toMinutes(plan.time)) - Math.abs(toMinutes(b) - toMinutes(plan.time)))
    shown = near.slice(0, 6).sort()
    intro = free.includes(plan.time)
      ? `Lúc ${plan.time} ${lowerFirst(when)} vẫn còn chỗ cho ${service.name}.`
      : `Lúc ${plan.time} ${lowerFirst(when)} không nhận được lịch cho ${service.name}. Các giờ gần nhất còn trống:`
  } else if (plan.period) {
    const [from, to] = PERIOD_HOURS[plan.period]
    const inPeriod = free.filter((t) => t >= from && t <= to)
    if (inPeriod.length) {
      shown = inPeriod
      intro = `Buổi ${plan.period} ${lowerFirst(when)} còn ${inPeriod.length} giờ trống cho ${service.name}.`
    } else {
      intro = `Buổi ${plan.period} ${lowerFirst(when)} không còn giờ trống cho ${service.name}. Các giờ khác trong ngày:`
    }
  }
  return [
    text(intro),
    {
      type: 'slots',
      label: 'Bấm một giờ để đặt lịch:',
      action: 'book_slot',
      payload: { serviceId: service.id, date: plan.date },
      items: shown.map((t) => ({ value: t, label: t, disabled: false })),
    },
    ...more,
  ]
}

async function orders(data) {
  if (!data.loggedIn) return loginFirst('đơn hàng')
  const list = await data.orders()
  if (!list.length) return [text('Bạn chưa có đơn hàng nào.'), link('Mua sắm ngay', '/san-pham')]
  return [
    {
      type: 'guide',
      title: 'Đơn hàng gần đây',
      tone: 'info',
      sections: [{ title: '', items: list.slice(0, 3).map((o) => `${o.id}: ${ORDER_STATUS[o.status] || o.status}, ${money(o.totalPrice)}`) }],
    },
    link('Xem đơn hàng', '/tai-khoan/don-hang'),
  ]
}

async function appointments(data) {
  if (!data.loggedIn) return loginFirst('lịch hẹn')
  const list = await data.appointments()
  if (!list.length) return [text('Bạn chưa có lịch hẹn nào sắp tới.'), quick(['Đặt lịch'])]
  return [
    {
      type: 'guide',
      title: 'Lịch hẹn sắp tới',
      tone: 'info',
      sections: [
        {
          title: '',
          items: list.slice(0, 3).map((a) => {
            const when = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' }).format(new Date(a.startTime))
            return `${when}: ${a.serviceName}${a.petName ? ` cho ${a.petName}` : ''} (${APPOINTMENT_STATUS[a.status] || a.status})`
          }),
        },
      ],
    },
    link('Quản lý lịch hẹn', '/tai-khoan/lich-hen'),
  ]
}

// Tra ve danh sach khoi noi dung cho khung chat
export async function composeReply(plan, data, message = '') {
  switch (plan.intent) {
    case 'care':
      return withNeeds(plan, data)
    case 'hello':
      return [
        text('Xin chào! Mình là trợ lý PawCare. Mình tư vấn được cách chăm sóc chó mèo, dấu hiệu bệnh, sơ cứu, khẩu phần ăn, và hỗ trợ đặt lịch, xem giá. Bạn cần mình giúp gì?'),
        quick(MAIN_SUGGESTIONS),
      ]
    case 'thanks':
      return [text('Không có gì ạ! Chúc bé luôn khỏe mạnh. Cần gì bạn cứ nhắn mình nhé.')]
    case 'bye':
      return [text('Tạm biệt bạn, hẹn gặp lại bạn và bé tại PawCare!')]
    case 'contact': {
      const s = await data.settings()
      return [
        text(`Giờ mở cửa của PawCare: ${s.openTime} - ${s.closeTime} tất cả các ngày trong tuần.\nĐịa chỉ: ${s.address}.\nHotline / Zalo: ${s.phone}.`),
        callBlock(s),
        link('Trang liên hệ', '/lien-he'),
      ]
    }
    case 'prices':
      return prices(plan, data)
    case 'products':
      return products(plan, data, message)
    case 'availability':
      return availability(plan, data, message)
    case 'orders':
      return orders(data)
    case 'appointments':
      return appointments(data)
    case 'change_booking':
      return [
        text('Bạn có thể tự hủy hoặc đổi lịch ở trang Lịch hẹn, trước giờ hẹn ít nhất 2 giờ. Sát giờ hơn thì gọi hotline để được hỗ trợ.'),
        link('Quản lý lịch hẹn', '/tai-khoan/lich-hen'),
        callBlock(await data.settings()),
      ]
    case 'promotions': {
      const list = await data.promotions()
      return list.length
        ? [text('Ưu đãi mới nhất tại PawCare:'), articleBlock(list.slice(0, 3)), link('Xem tất cả ưu đãi', '/tin-tuc?type=promotion')]
        : [text('Hiện chưa có chương trình ưu đãi. Bạn theo dõi trang Tin tức nhé.')]
    }
    case 'payment':
      return [
        text('PawCare miễn phí vận chuyển. Bạn chọn thanh toán khi nhận hàng (COD) hoặc chuyển khoản bằng mã QR ở bước thanh toán. Bạn có thể hủy đơn khi đơn còn ở trạng thái “Chờ xử lý”.'),
        link('Xem giỏ hàng', '/gio-hang'),
        quick(['Đơn hàng của tôi']),
      ]
    default: {
      // Khong hieu: thu tim bai viet lien quan truoc khi noi "chua biet"
      const related = rankByWords(message, await data.allArticles(), (a) => a.title, 2).slice(0, 2)
      if (related.length) {
        return [
          text('Mình chưa có câu trả lời ngắn cho câu này, nhưng có bài viết có thể giúp bạn:'),
          articleBlock(related),
          quick(['Chăm sóc thú cưng', 'Liên hệ PawCare']),
        ]
      }
      return [
        text('Mình chưa có thông tin chắc chắn cho câu này. Mình có thể tư vấn chăm sóc chó mèo, dấu hiệu bệnh, đồ ăn, và dịch vụ của PawCare. Bạn thử hỏi ngắn gọn hơn hoặc chọn một mục nhé:'),
        quick([...MAIN_SUGGESTIONS.slice(0, 5), 'Liên hệ PawCare']),
      ]
    }
  }
}
