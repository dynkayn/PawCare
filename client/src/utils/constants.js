export const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'PawCare'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const TIMEZONE = 'Asia/Ho_Chi_Minh'

export const SERVICE_TYPES = [
  { value: 'grooming', label: 'Spa & Grooming' },
  { value: 'checkup', label: 'Khám sức khỏe' },
  { value: 'vaccine', label: 'Tiêm phòng' },
  { value: 'boarding', label: 'Lưu trú' },
]

export const SERVICE_TYPE_LABELS = Object.fromEntries(
  SERVICE_TYPES.map((item) => [item.value, item.label])
)

export const PET_TYPES = [
  { value: 'dog', label: 'Chó' },
  { value: 'cat', label: 'Mèo' },
  { value: 'other', label: 'Khác' },
]

export const HEALTH_GROUPS = [
  { value: 'dieu-tri', label: 'Thuốc điều trị bệnh' },
  { value: 'ky-sinh-trung', label: 'Thuốc phòng và trị ký sinh trùng' },
  { value: 'ngoai-da', label: 'Thuốc điều trị bệnh ngoài da' },
  { value: 'tieu-hoa', label: 'Men vi sinh & hỗ trợ tiêu hóa' },
  { value: 'vac-xin', label: 'Vắc-xin thú y' },
]

export const PRODUCT_PET_TYPES = [...PET_TYPES, { value: 'both', label: 'Chó và mèo' }]
export const PET_TYPE_LABELS = Object.fromEntries(PRODUCT_PET_TYPES.map((item) => [item.value, item.label]))

export const APPOINTMENT_STATUS = {
  pending: { label: 'Chờ xử lý', color: 'warning' },
  confirmed: { label: 'Đã xác nhận', color: 'info' },
  completed: { label: 'Hoàn thành', color: 'success' },
  cancelled: { label: 'Đã hủy', color: 'danger' },
}

export const ORDER_STATUS = {
  pending: { label: 'Chờ xử lý', color: 'warning' },
  shipping: { label: 'Đang giao', color: 'info' },
  completed: { label: 'Hoàn thành', color: 'success' },
  cancelled: { label: 'Đã hủy', color: 'danger' },
}

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá: thấp đến cao' },
  { value: 'price-desc', label: 'Giá: cao đến thấp' },
  { value: 'name-asc', label: 'Tên: A đến Z' },
]

export const NEWS_TYPES = [
  { value: 'promotion', label: 'Khuyến mãi' },
  { value: 'tip', label: 'Mẹo chăm sóc' },
  { value: 'service', label: 'Dịch vụ' },
  { value: 'company', label: 'Tin PawCare' },
]

export const NEWS_TYPE_LABELS = Object.fromEntries(NEWS_TYPES.map((item) => [item.value, item.label]))

export const PRODUCT_PAGE_SIZE = 12

export const ADMIN_PAGE_SIZE = 10

export const LOW_STOCK_THRESHOLD = 10

export const CANCEL_WINDOW_HOURS = 2

export const CHAT_RATE_LIMIT_PER_MIN = 12

export const CHAT_MAX_LENGTH = 500

export const IMAGE_MAX_SIZE_MB = 2

export const IMAGE_MAX_COUNT = 5

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const ROUTES = {
  home: '/',
  services: '/dich-vu',
  products: '/san-pham',
  cart: '/gio-hang',
  news: '/tin-tuc',
  contact: '/lien-he',
  login: '/dang-nhap',
  register: '/dang-ky',
  booking: '/dat-lich',
  checkout: '/thanh-toan',
  account: '/tai-khoan',
  pets: '/tai-khoan/thu-cung',
  appointments: '/tai-khoan/lich-hen',
  orders: '/tai-khoan/don-hang',
  favorites: '/tai-khoan/yeu-thich',
  admin: '/admin',
}

export const PLACEHOLDER_IMAGES = {
  service: 'https://placehold.co/600x400/orange/white?text=Dich+vu',
  product: 'https://placehold.co/600x600/teal/white?text=San+pham',
  pet: 'https://placehold.co/400x400/amber/white?text=Thu+cung',
  banner: 'https://placehold.co/1200x600/F97316/white?text=PawCare',
  gallery: 'https://placehold.co/800x600/0D9488/white?text=PawCare',
}
