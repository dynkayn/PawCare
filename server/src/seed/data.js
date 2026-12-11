// Du lieu mau tinh, giong het client/src/mocks/seed
import { slugify } from '../utils/slugify.js'

const IMG = (n) => `https://placehold.co/600x400/orange/white?text=${n}`
const T = (a, b, c, d) => [
  { minKg: 0, maxKg: 5, price: a },
  { minKg: 5, maxKg: 10, price: b },
  { minKg: 10, maxKg: 20, price: c },
  { minKg: 20, maxKg: 60, price: d },
]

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
  { _id: 'cat-3', name: 'Pate & Sữa', slug: 'pate' },
  { _id: 'cat-4', name: 'Đồ chơi', slug: 'do-choi' },
  { _id: 'cat-5', name: 'Phụ kiện', slug: 'phu-kien' },
  { _id: 'cat-6', name: 'Vệ sinh', slug: 've-sinh' },
]

export const SEED_SERVICES = [
  {
    _id: 'srv-1',
    name: 'Tắm & Grooming cơ bản',
    type: 'grooming',
    description:
      'Tắm bằng sữa tắm chuyên dụng, sấy lông, chải lông và cắt tỉa móng chân cho thú cưng.',
    duration: 90,
    image: IMG('Spa+Grooming'),
    priceTiers: T(180000, 250000, 320000, 420000),
    isActive: true,
  },
  {
    _id: 'srv-2',
    name: 'Tắm trắng & Chăm sóc da lông',
    type: 'grooming',
    description: 'Tắm trắng sâu, chăm sóc da lông, massage và dưỡng da cho lông mượt và bền.',
    duration: 120,
    image: IMG('Cham+soc+da+long'),
    priceTiers: T(320000, 420000, 540000, 680000),
    isActive: true,
  },
  {
    _id: 'srv-3',
    name: 'Cắt tỉa lông kiểu lông cục',
    type: 'grooming',
    description:
      'Cắt tỉa lông theo kiểu lông cục cho mèo, xử lý lông rối và tạo kiểu đẹp cho chó.',
    duration: 120,
    image: IMG('Cat+tia+long'),
    priceTiers: T(300000, 380000, 460000, 560000),
    isActive: true,
  },
  {
    _id: 'srv-4',
    name: 'Tắm khô & Chải xù',
    type: 'grooming',
    description: 'Dành cho chó lông xù hoặc lông dài, chải xù kỹ và tắm khô thảo dược.',
    duration: 150,
    image: IMG('Chai+xu'),
    priceTiers: T(380000, 460000, 560000, 700000),
    isActive: true,
  },
  {
    _id: 'srv-5',
    name: 'Khám sức khỏe tổng quát',
    type: 'checkup',
    description: 'Bác sĩ thú y khám tổng quát, kiểm tra da lông, răng miệng và hệ tiêu hóa.',
    duration: 45,
    image: IMG('Kham+suc+khoe'),
    priceTiers: T(250000, 250000, 300000, 300000),
    isActive: true,
  },
  {
    _id: 'srv-6',
    name: 'Khám da lông & ký sinh trùng',
    type: 'checkup',
    description:
      'Kiểm tra chuyên sâu da lông, phát hiện ve bò và ký sinh trùng kèm phương pháp điều trị.',
    duration: 60,
    image: IMG('Kham+da+long'),
    priceTiers: T(350000, 350000, 400000, 400000),
    isActive: true,
  },
  {
    _id: 'srv-7',
    name: 'Tiêm phòng dại',
    type: 'vaccine',
    description: 'Tiêm vaccine phòng bệnh dại cho chó mèo từ 3 tháng tuổi, có giấy chứng nhận.',
    duration: 30,
    image: IMG('Tiem+phong+dai'),
    priceTiers: T(280000, 280000, 280000, 280000),
    isActive: true,
  },
  {
    _id: 'srv-8',
    name: 'Tiêm vaccine tổng hợp',
    type: 'vaccine',
    description: 'Tiêm vaccine phòng bệnh tổng hợp cho chó hoặc mèo, nhắc lịch tự động.',
    duration: 30,
    image: IMG('Tiem+vaccine'),
    priceTiers: T(420000, 420000, 480000, 480000),
    isActive: true,
  },
  {
    _id: 'srv-9',
    name: 'Lưu trú qua đêm',
    type: 'boarding',
    description: 'Suất lưu trú qua đêm gồm chăm sóc, ăn uống và vui chơi cho thú cưng.',
    duration: 1440,
    image: IMG('Luu+tru'),
    priceTiers: T(250000, 320000, 400000, 480000),
    isActive: true,
  },
  {
    _id: 'srv-10',
    name: 'Lưu trú theo giờ',
    type: 'boarding',
    description: 'Gửi thú cưng theo giờ trong ngày, có phòng riêng và nhân viên trông nom.',
    duration: 480,
    image: IMG('Luu+tru+theo+gio'),
    priceTiers: T(150000, 180000, 220000, 260000),
    isActive: true,
  },
]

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

const PRODUCT_NAMES = [
  ['Thức ăn hạt cho chó vị thịt', 'cat-1', 'dog'],
  ['Thức ăn hạt cho chó vị gà', 'cat-1', 'dog'],
  ['Thức ăn hạt cho mèo hải sản', 'cat-1', 'cat'],
  ['Thức ăn hạt mèo giàu canxi', 'cat-1', 'cat'],
  ['Thức ăn hạt cho mèo con', 'cat-1', 'cat'],
  ['Cát vệ sinh hạt mịn cho mèo', 'cat-2', 'cat'],
  ['Cát vệ sinh gỗ tự nhiên', 'cat-2', 'cat'],
  ['Cát vệ sinh hút mùi cao cấp', 'cat-2', 'cat'],
  ['Cát vệ sinh cho mèo nhạy cảm', 'cat-2', 'cat'],
  ['Pate gà cho mèo mọi lứa tuổi', 'cat-3', 'cat'],
  ['Pate cá hồi cho mèo lưỡi', 'cat-3', 'cat'],
  ['Sữa tắm cho mèo con', 'cat-3', 'cat'],
  ['Sữa bột cho mèo mới sinh', 'cat-3', 'cat'],
  ['Pate bò cho chó lớn', 'cat-3', 'dog'],
  ['Bóng cao su chịu bền', 'cat-4', 'dog'],
  ['Cần gậy mèo có lông', 'cat-4', 'cat'],
  ['Bóng tennis cho chó', 'cat-4', 'dog'],
  ['Đồ chơi gặm xương', 'cat-4', 'dog'],
  ['Cào mèo hình cá', 'cat-4', 'cat'],
  ['Dây dắt chó có đèn led', 'cat-5', 'dog'],
  ['Đai yên thời trang cho chó', 'cat-5', 'dog'],
  ['Áo khoác cho chó mùa đông', 'cat-5', 'dog'],
  ['Giường nệm êm cho mèo', 'cat-5', 'cat'],
  ['Bình nước cho chó di động', 'cat-5', 'dog'],
  ['Dầu gội dịu cho chó nhạy cảm', 'cat-6', 'dog'],
  ['Khăn lau tai cho mèo', 'cat-6', 'cat'],
  ['Găng tay chải lông cho chó', 'cat-6', 'dog'],
  ['Bột hút mùi chuồng nuôi', 'cat-6', 'other'],
  ['Bàn chải đánh răng cho chó', 'cat-6', 'dog'],
]

const BRANDS = ['PawCare', 'NutriMax', 'FreshPet', 'HappyPaw', 'PurePet']

export function buildProducts() {
  return PRODUCT_NAMES.map(([name, categoryId, petType], index) => {
    const base = 45000 + index * 17000
    const hasSale = index % 4 === 0
    const outOfStock = index === 7 || index === 22
    const lowStock = index % 5 === 0 && !outOfStock
    const stock = outOfStock ? 0 : lowStock ? 4 + (index % 5) : 25 + index * 3
    const price = base + (index % 4) * 15000
    const salePrice = hasSale ? Math.round((price * 0.8) / 1000) * 1000 : null
    const label = name.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()
    return {
      _id: `prd-${index + 1}`,
      name,
      slug: slugify(name),
      description: `${name} - sản phẩm chất lượng cao, được PawCare tuyển chọn từ các thương hiệu uy tín. Phù hợp cho mọi giống và lứa tuổi.`,
      categoryId,
      petType,
      brand: BRANDS[index % BRANDS.length],
      price,
      salePrice,
      stock,
      images: [
        { url: `https://placehold.co/600x600/teal/white?text=${label.slice(0, 18)}` },
        { url: `https://placehold.co/600x600/orange/white?text=${label.slice(0, 18)}-2` },
      ],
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

const APPOINTMENT_USERS = ['usr-cus-1', 'usr-cus-2', 'usr-cus-3']
const APPOINTMENT_PETS = ['pet-1', 'pet-2', 'pet-3', 'pet-4', 'pet-5', 'pet-6', 'pet-7']
const APPOINTMENT_SERVICES = [
  'srv-1',
  'srv-2',
  'srv-3',
  'srv-4',
  'srv-5',
  'srv-6',
  'srv-7',
  'srv-8',
  'srv-9',
]
const APPOINTMENT_DURATIONS = [90, 120, 120, 150, 45, 60, 30, 30, 1440]
const APPOINTMENT_PRICES = [180000, 250000, 320000, 420000, 250000, 350000, 280000, 420000, 300000]
const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

export function buildAppointments() {
  const now = nowInTz()
  const items = []
  for (let i = 0; i < 60; i += 1) {
    const daysAgo = Math.floor((i * 90) / 60)
    const slot = 9 + ((i * 3) % 9)
    // now da duoc dich +7h nen cac truong UTC chinh la gio dia phuong VN
    const base = new Date(now.getTime() - daysAgo * 86400000)
    base.setUTCHours(slot, i % 2 === 0 ? 0 : 30, 0, 0)
    const start = toTzDate(base.getTime())
    const serviceIndex = i % APPOINTMENT_SERVICES.length
    const status = STATUSES[i % STATUSES.length]
    const duration = APPOINTMENT_DURATIONS[serviceIndex]
    const end = new Date(start.getTime() + duration * 60000)
    items.push({
      _id: `apt-${i + 1}`,
      userId: APPOINTMENT_USERS[i % APPOINTMENT_USERS.length],
      petId: APPOINTMENT_PETS[i % APPOINTMENT_PETS.length],
      serviceId: APPOINTMENT_SERVICES[serviceIndex],
      startTime: start,
      endTime: end,
      status,
      note: i % 5 === 0 ? 'Vui lòng gọi trước khi đến.' : '',
      totalPrice: APPOINTMENT_PRICES[serviceIndex],
      paymentStatus: status === 'completed' ? 'paid' : 'unpaid',
      paidAt: status === 'completed' ? end : null,
    })
  }
  return items
}

const ORDER_NAMES = ['Thức ăn hạt cho chó', 'Cát vệ sinh hạt mịn', 'Pate gà cho mèo']
const ORDER_PRICES = [180000, 95000, 75000]
const ORDER_STATUSES = ['pending', 'shipping', 'completed', 'cancelled']

export function buildOrders() {
  const now = nowInTz()
  const items = []
  for (let i = 0; i < 40; i += 1) {
    const created = toTzDate(now.getTime() - Math.floor((i * 90) / 40) * 86400000)
    const qty = 1 + (i % 3)
    const orderItems = [
      { productId: `prd-${(i % 30) + 1}`, name: ORDER_NAMES[i % 3], price: ORDER_PRICES[i % 3], qty },
    ]
    const total = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0)
    const status = ORDER_STATUSES[i % ORDER_STATUSES.length]
    items.push({
      _id: `ord-${i + 1}`,
      userId: APPOINTMENT_USERS[i % APPOINTMENT_USERS.length],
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

export const SEED_NEWS = [
  {
    _id: 'news-1',
    title: 'Ưu đãi 20% combo Tắm & Grooming cơ bản',
    excerpt: 'Áp dụng từ 01/12 đến 31/12 cho mọi khách hàng PawCare.',
    image: 'https://placehold.co/800x450/orange/white?text=Khuyen+mai+20%25',
    type: 'promotion',
    publishedAt: new Date('2024-11-25T02:00:00.000Z'),
  },
  {
    _id: 'news-2',
    title: 'Hướng dẫn tắm đúng cách cho chó con',
    excerpt: 'Nhiệt độ nước, loại sữa tắm và tần suất tắm phù hợp cho từng lứa tuổi.',
    image: 'https://placehold.co/800x450/0D9488/white?text=Huong+dan+tam',
    type: 'tip',
    publishedAt: new Date('2024-11-18T02:00:00.000Z'),
  },
  {
    _id: 'news-3',
    title: 'PawCare mở rộng dịch vụ lưu trú theo giờ',
    excerpt: 'Đặt giữ chỗ theo giờ, có phòng riêng và camera theo dõi.',
    image: 'https://placehold.co/800x450/7C2D12/white?text=Luu+tru',
    type: 'service',
    publishedAt: new Date('2024-11-10T02:00:00.000Z'),
  },
  {
    _id: 'news-4',
    title: '5 loại thức ăn mèo nên tránh',
    excerpt: 'Những món tưởng chừng an toàn nhưng lại nguy hiểm cho mèo.',
    image: 'https://placehold.co/800x450/EA580C/white?text=Thuc+an+meo',
    type: 'tip',
    publishedAt: new Date('2024-11-02T02:00:00.000Z'),
  },
  {
    _id: 'news-5',
    title: 'Mua 2 tặng 1 thức ăn hạt tháng 12',
    excerpt: 'Áp dụng cho toàn bộ thức ăn hạt tại cửa hàng, không giới hạn số lượng.',
    image: 'https://placehold.co/800x450/F97316/white?text=Mua+2+tang+1',
    type: 'promotion',
    publishedAt: new Date('2024-10-28T02:00:00.000Z'),
  },
  {
    _id: 'news-6',
    title: 'PawCare tuyển dụng nhân viên chăm sóc thú cưng',
    excerpt: 'Môi trường thân thiện, đào tạo bài bản, phúc lợi đầy đủ.',
    image: 'https://placehold.co/800x450/115E59/white?text=Tuyen+dung',
    type: 'company',
    publishedAt: new Date('2024-10-20T02:00:00.000Z'),
  },
]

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
      image: 'https://placehold.co/1200x600/F97316/ffffff?text=PawCare+Cham+soc+thu+cung',
      buttonText: 'Đặt lịch ngay',
      buttonLink: '/dat-lich',
      secondaryText: 'Xem sản phẩm',
      secondaryLink: '/san-pham',
      isActive: true,
    },
    {
      id: 'banner-2',
      title: 'Bác sĩ thú y tận tâm',
      subtitle: 'Đội ngũ bác sĩ giàu kinh nghiệm, tận tâm với sức khỏe bé cưng',
      image: 'https://placehold.co/1200x600/0D9488/ffffff?text=Cham+soc+chuyen+nghiep',
      buttonText: 'Đặt lịch ngay',
      buttonLink: '/dat-lich',
      secondaryText: 'Xem sản phẩm',
      secondaryLink: '/san-pham',
      isActive: true,
    },
    {
      id: 'banner-3',
      title: 'Cửa hàng phụ kiện cho bé',
      subtitle: 'Thức ăn, đồ chơi, phụ kiện chính hãng giá tốt',
      image: 'https://placehold.co/1200x600/7C2D12/ffffff?text=San+pham+cho+thu+cung',
      buttonText: 'Đặt lịch ngay',
      buttonLink: '/dat-lich',
      secondaryText: 'Xem sản phẩm',
      secondaryLink: '/san-pham',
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
    'https://placehold.co/800x600/0D9488/ffffff?text=Khong+gian+PawCare',
    'https://placehold.co/800x600/F97316/ffffff?text=Phong+tam',
    'https://placehold.co/800x600/7C2D12/ffffff?text=Phong+kham',
    'https://placehold.co/800x600/0F766E/ffffff?text=Khu+luu+tru',
    'https://placehold.co/800x600/EA580C/ffffff?text=Cua+hang+phu+kien',
    'https://placehold.co/800x600/115E59/ffffff?text=Doi+ngu+nhan+viem',
  ],
  featuredServicesTitle: 'Dịch vụ nổi bật',
  featuredServicesSubtitle: 'Dịch vụ chăm sóc trọn gói cho mọi nhu cầu của bé cưng',
  featuredProductsTitle: 'Sản phẩm bán chạy',
  featuredProductsSubtitle: 'Thức ăn, đồ chơi và phụ kiện được chọn lọc cho bé cưng',
  promoTitle: 'Khuyến mãi & Phản hồi',
}
