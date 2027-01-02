// Du lieu mau tinh, giong het client/src/mocks/seed
import { PRODUCT_CATALOG } from './catalog.js'
import { SERVICE_CATALOG } from './serviceCatalog.js'
import { NEWS_ARTICLES } from './newsArticles.js'
import { NEWS_CONTENT } from './newsContent.js'
import { slugify } from '../utils/slugify.js'

export const SEED_USERS = [
  {
    _id: 'usr-admin-1',
    name: 'Nguyễn Quản Trị',
    email: 'admin@pawcare.vn',
    phone: '0901000001',
    password: 'admin123',
    role: 'admin',
    createdAt: new Date('2024-01-05T02:00:00.000Z'),
  },
  {
    _id: 'usr-staff-1',
    name: 'Võ Thị Hoa',
    email: 'nhanvien@pawcare.vn',
    phone: '0901000002',
    password: 'nhanvien123',
    role: 'staff',
    createdAt: new Date('2024-01-10T02:00:00.000Z'),
  },
  {
    _id: 'usr-cus-1',
    name: 'Trần Minh Anh',
    email: 'anh@gmail.com',
    phone: '0902000001',
    password: 'khach123',
    role: 'customer',
    createdAt: new Date('2024-02-11T02:00:00.000Z'),
  },
  {
    _id: 'usr-cus-2',
    name: 'Lê Thị Bích Ngọc',
    email: 'ngoc@gmail.com',
    phone: '0902000002',
    password: 'khach123',
    role: 'customer',
    createdAt: new Date('2024-04-03T02:00:00.000Z'),
  },
  {
    _id: 'usr-cus-3',
    name: 'Phạm Hoàng Long',
    email: 'long@gmail.com',
    phone: '0902000003',
    password: 'khach123',
    role: 'customer',
    createdAt: new Date('2024-06-19T02:00:00.000Z'),
  },
]

export const SEED_CATEGORIES = [
  { _id: 'cat-1', name: 'Thức ăn hạt', slug: 'thuc-an' },
  { _id: 'cat-2', name: 'Cát vệ sinh', slug: 'cat-san' },
  { _id: 'cat-3', name: 'Pate & Thức ăn ướt', slug: 'pate' },
  { _id: 'cat-4', name: 'Thuốc & Chăm sóc sức khỏe', slug: 'thuoc' },
  { _id: 'cat-5', name: 'Chăm sóc da & lông', slug: 'cham-soc-da-long' },
  { _id: 'cat-6', name: 'Thiết bị thú cưng', slug: 'thiet-bi' },
]

export const SEED_SERVICES = SERVICE_CATALOG.map(({ id, ...service }) => ({ _id: id, ...service }))

export const SEED_PETS = [
  {
    _id: 'pet-1',
    ownerId: 'usr-cus-1',
    name: 'Milo',
    species: 'dog',
    breed: 'Corgi',
    birthDate: '2022-03-15',
    weight: 11.5,
    note: 'Rất ngoan, thích sủa tai.',
  },
  {
    _id: 'pet-2',
    ownerId: 'usr-cus-1',
    name: 'Bella',
    species: 'cat',
    breed: 'Mèo vàng',
    birthDate: '2021-08-02',
    weight: 4.2,
    note: 'Sợ tiếng ồn.',
  },
  {
    _id: 'pet-3',
    ownerId: 'usr-cus-1',
    name: 'Đậu',
    species: 'dog',
    breed: 'Shiba',
    birthDate: '2023-01-20',
    weight: 7.8,
    note: '',
  },
  {
    _id: 'pet-4',
    ownerId: 'usr-cus-2',
    name: 'Mochi',
    species: 'cat',
    breed: 'Mèo Ragdoll',
    birthDate: '2020-11-10',
    weight: 5.1,
    note: 'Lười, thích nằm.',
  },
  {
    _id: 'pet-5',
    ownerId: 'usr-cus-2',
    name: 'Bánh',
    species: 'dog',
    breed: 'Pomeranian',
    birthDate: '2022-05-05',
    weight: 3.4,
    note: 'Sủa nhiều.',
  },
  {
    _id: 'pet-6',
    ownerId: 'usr-cus-3',
    name: 'Mập',
    species: 'dog',
    breed: 'Bulldog',
    birthDate: '2019-02-14',
    weight: 24,
    note: 'Nhạy cảm với thức ăn.',
  },
  {
    _id: 'pet-7',
    ownerId: 'usr-cus-3',
    name: 'Sushi',
    species: 'cat',
    breed: 'Mèo tai xoay',
    birthDate: '2023-07-07',
    weight: 3.1,
    note: '',
  },
]

export function buildProducts() {
  return PRODUCT_CATALOG.map((item, index) => {
    const { price } = item
    const hasSale = item.stock == null && index % 4 === 0
    const outOfStock = index === 7 || index === 22
    const lowStock = index % 5 === 0 && !outOfStock
    const stock = outOfStock ? 0 : lowStock ? 4 + (index % 5) : 25 + index * 3
    const salePrice = hasSale ? Math.round((price * 0.9) / 1000) * 1000 : null
    return {
      _id: `prd-${index + 1}`,
      name: item.name,
      slug: slugify(item.name),
      description: item.description,
      categoryId: item.categoryId,
      subcategory: item.subcategory || '',
      petType: item.petType,
      brand: item.brand,
      price,
      salePrice,
      stock: item.stock ?? stock,
      images: item.images.map((url) => ({ url })),
      isActive: index !== 9,
      isFeatured: index % 3 === 0,
    }
  })
}

// Asia/Ho_Chi_Minh luon la UTC+7, khong co gio mua he
const TZ_OFFSET_MS = 7 * 60 * 60 * 1000

function nowInTz() {
  return new Date(Date.now() + TZ_OFFSET_MS)
}

function toTzDate(localMs) {
  return new Date(localMs - TZ_OFFSET_MS)
}

// Moi lich hen mau phai khop voi du lieu that: thu cung thuoc dung khach,
// gia lay theo bac can nang cua be, thoi luong lay theo dich vu.
const APPOINTMENT_SERVICES = ['srv-1', 'srv-2', 'srv-3', 'srv-4', 'srv-5', 'srv-6', 'srv-7', 'srv-8', 'srv-9']
const APPOINTMENT_COUNT = 60
// Lich rai tu 75 ngay truoc den khoang 2 tuan toi
const APPOINTMENT_PAST_DAYS = 75

function tierPrice(service, weight) {
  const tiers = service.priceTiers || []
  const found = tiers.find((t) => weight >= t.minKg && (t.maxKg == null || weight <= t.maxKg))
  return (found || tiers[tiers.length - 1] || { price: 0 }).price
}

// Lich da qua: phan lon hoan thanh, mot phan bi huy.
// Lich sap toi: cho xac nhan / da xac nhan, thinh thoang bi huy.
function seedStatus(i, isPast) {
  if (i % 4 === 3) return 'cancelled'
  if (isPast) return 'completed'
  return i % 2 === 0 ? 'pending' : 'confirmed'
}

export function buildAppointments() {
  const now = nowInTz()
  const items = []
  for (let i = 0; i < APPOINTMENT_COUNT; i += 1) {
    const dayOffset = Math.floor((i * 90) / APPOINTMENT_COUNT) - APPOINTMENT_PAST_DAYS
    const slot = 9 + ((i * 3) % 9)
    // now da duoc dich +7h nen cac truong UTC chinh la gio dia phuong VN
    const base = new Date(now.getTime() + dayOffset * 86400000)
    base.setUTCHours(slot, i % 2 === 0 ? 0 : 30, 0, 0)
    const start = toTzDate(base.getTime())
    const pet = SEED_PETS[i % SEED_PETS.length]
    const service = SEED_SERVICES.find((s) => s._id === APPOINTMENT_SERVICES[i % APPOINTMENT_SERVICES.length])
    const end = new Date(start.getTime() + service.duration * 60000)
    const status = seedStatus(i, end.getTime() < Date.now())
    items.push({
      _id: `apt-${i + 1}`,
      userId: pet.ownerId,
      petId: pet._id,
      serviceId: service._id,
      startTime: start,
      endTime: end,
      status,
      note: i % 5 === 0 ? 'Vui lòng gọi trước khi đến.' : '',
      totalPrice: tierPrice(service, pet.weight),
      paymentStatus: status === 'completed' ? 'paid' : 'unpaid',
      paidAt: status === 'completed' ? end : null,
    })
  }
  return items
}

const ORDER_USERS = ['usr-cus-1', 'usr-cus-2', 'usr-cus-3']
const ORDER_STATUSES = ['pending', 'shipping', 'completed', 'cancelled']

export function buildOrders() {
  const now = nowInTz()
  const items = []
  for (let i = 0; i < 40; i += 1) {
    const created = toTzDate(now.getTime() - Math.floor((i * 90) / 40) * 86400000)
    const qty = 1 + (i % 3)
    const orderItems = [
      { productId: `prd-${(i % 30) + 1}`, name: PRODUCT_CATALOG[i % 30].name, price: PRODUCT_CATALOG[i % 30].price, qty },
    ]
    const total = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0)
    const status = ORDER_STATUSES[i % ORDER_STATUSES.length]
    items.push({
      _id: `ord-${i + 1}`,
      userId: ORDER_USERS[i % ORDER_USERS.length],
      items: orderItems,
      totalPrice: total,
      status,
      address: '123 Nguyễn Văn Linh, Quận 5, TP. Hồ Chí Minh',
      phone: `090200000${(i % 3) + 1}`,
      name: `Khách hàng ${(i % 3) + 1}`,
      note: '',
      paymentStatus: status === 'completed' ? 'paid' : 'unpaid',
      createdAt: created,
    })
  }
  return items
}

export const SEED_NEWS = NEWS_ARTICLES.map(({ id, publishedAt, ...article }) => ({
  _id: id,
  ...article,
  content: NEWS_CONTENT[id] || '',
  publishedAt: new Date(publishedAt),
}))

export const SEED_SETTINGS = {
  _id: 'settings',
  storeName: 'PawCare',
  address: '123 Nguyễn Văn Linh, Phường 7, Quận 5, TP. Hồ Chí Minh',
  phone: '0909 123 456',
  email: 'contact@pawcare.vn',
  openTime: '08:00',
  closeTime: '20:00',
  capacity: 3,
  slotStep: 30,
}

export const SEED_HOME = {
  _id: 'home',
  banners: [
    {
      id: 'banner-1',
      title: 'Chăm sóc thú cưng chu đáo',
      subtitle: 'Spa, Grooming, Khám bệnh, Tiêm phòng và Lưu trú tại PawCare',
      image: '/images/pawcare/trangchu/banner-1.webp',
      buttonText: 'Đặt lịch ngay',
      buttonLink: '/dat-lich',
      secondaryText: 'Xem sản phẩm',
      secondaryLink: '/san-pham',
      showText: false,
      isActive: true,
    },
    {
      id: 'banner-2',
      title: 'PawCare Daycare: nơi các bé được yêu thương mỗi ngày',
      subtitle: 'Trông bé trong ngày, vui chơi có nhân viên theo dõi',
      image: '/images/pawcare/trangchu/banner-2.webp',
      buttonText: 'Xem dịch vụ',
      buttonLink: '/dich-vu/srv-10',
      secondaryText: 'Đặt lịch ngay',
      secondaryLink: '/dat-lich',
      showText: false,
      isActive: true,
    },
    {
      id: 'banner-3',
      title: 'Khách sạn cho bé cưng',
      subtitle: 'Phòng nghỉ riêng, camera 24/7, cập nhật ảnh và video mỗi ngày để ba mẹ yên tâm đi xa.',
      image: '/images/pawcare/trangchu/banner-3.webp',
      buttonText: 'Xem phòng',
      buttonLink: '/dich-vu/srv-9',
      secondaryText: 'Đặt lịch ngay',
      secondaryLink: '/dat-lich',
      showText: true,
      isActive: true,
    },
    {
      id: 'banner-4',
      title: 'Cắt tỉa tạo kiểu cho từng bé',
      subtitle: 'Tắm sấy, vệ sinh và tạo kiểu với quy trình rõ ràng, sản phẩm Hyponic và Davis dịu nhẹ.',
      image: '/images/pawcare/trangchu/banner-4.webp',
      buttonText: 'Đặt lịch ngay',
      buttonLink: '/dat-lich',
      secondaryText: 'Xem các gói',
      secondaryLink: '/dich-vu?type=grooming',
      showText: true,
      isActive: true,
    },
  ],
  intro: {
    title: 'Về PawCare',
    description:
      'PawCare là tiệm chăm sóc thú cưng tận tâm, nơi mỗi bé cưng đều được chăm sóc như một thành viên gia đình. Chúng tôi không chỉ cung cấp dịch vụ spa và grooming, mà còn theo dõi sức khỏe định kỳ, tư vấn chế độ dinh dưỡng và giúp bạn xây dựng thói quen chăm sóc tốt nhất cho bé.',
  },
  contactTitle: 'Liên hệ nhanh',
  contactSubtitle: 'Để lại thông tin, đội ngũ PawCare sẽ gọi cho bạn',
  galleryTitle: 'Không gian cửa hàng',
  gallerySubtitle: 'Những khoảnh khắc dịu dàng cùng bé cưng tại PawCare',
  galleryImages: [
    '/images/pawcare/trangchu/khong-gian-1.webp',
    '/images/pawcare/trangchu/khong-gian-2.webp',
    '/images/pawcare/trangchu/khong-gian-3.webp',
    '/images/pawcare/trangchu/khong-gian-4.webp',
    '/images/pawcare/trangchu/khong-gian-5.webp',
  ],
  featuredServicesTitle: 'Dịch vụ nổi bật',
  featuredServicesSubtitle: 'Dịch vụ chăm sóc trọn gói cho mọi nhu cầu của bé cưng',
  featuredProductsTitle: 'Sản phẩm bán chạy',
  featuredProductsSubtitle: 'Thức ăn hạt, pate, cát vệ sinh và thuốc thú y chính hãng',
  promoTitle: 'Khuyến mãi & Phản hồi',
}
