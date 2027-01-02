import { z } from 'zod'
import './errorMap.js'

// Giong het client/src/utils/validators.js
const nameField = (label) =>
  z.string().trim().min(2, `${label} phải có ít nhất 2 ký tự`)

export const phoneRegex = /^(0|\+84)\d{9,10}$/

export const passwordSchema = z
  .string()
  .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .regex(/[a-zA-Z]/, 'Mật khẩu phải có chữ cái')
  .regex(/\d/, 'Mật khẩu phải có chữ số')

export const registerSchema = z.object({
  name: nameField('Họ tên'),
  email: z.string().trim().email('Email không hợp lệ'),
  phone: z.string().trim().regex(phoneRegex, 'Số điện thoại không hợp lệ'),
  password: passwordSchema,
})

// Admin tao tai khoan nhan vien: cung rang buoc nhu dang ky
export const staffSchema = registerSchema

export const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

export const updateProfileSchema = z.object({
  name: nameField('Họ tên'),
  phone: z.string().trim().regex(phoneRegex, 'Số điện thoại không hợp lệ'),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  newPassword: passwordSchema,
})

export const resetPasswordSchema = z.object({
  newPassword: passwordSchema,
})

export const petSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên thú cưng'),
  species: z.enum(['dog', 'cat', 'other'], {
    error: 'Vui lòng chọn loài thú cưng',
  }),
  breed: z.string().trim().min(1, 'Vui lòng nhập giống'),
  birthDate: z.string().min(1, 'Vui lòng chọn ngày sinh'),
  weight: z.coerce
    .number({ error: (issue) => (issue.input === undefined ? undefined : 'Cân nặng phải là số') })
    .gt(0, 'Cân nặng phải lớn hơn 0')
    .max(100, 'Cân nặng tối đa 100 kg'),
  note: z.string().optional().default(''),
})

const priceTierSchema = z.object({
  minKg: z.coerce.number().min(0, 'Cân nặng tối thiểu không được âm'),
  // Rong = khong gioi han. Xu ly truoc khi coerce, vi Number(null) va Number('') deu ra 0
  maxKg: z.preprocess(
    (v) => (v === '' || v === undefined ? null : v),
    z.union([z.null(), z.coerce.number()])
  ),
  price: z.coerce.number().min(0, 'Giá không được âm'),
})

const textLines = z.array(z.string().trim().min(1)).max(30).optional()

export const serviceSchema = z.object({
  name: nameField('Tên dịch vụ'),
  type: z.enum(['grooming', 'checkup', 'vaccine', 'boarding'], {
    error: 'Vui lòng chọn loại dịch vụ',
  }),
  description: z.string().trim().min(10, 'Mô tả phải có ít nhất 10 ký tự'),
  duration: z.coerce.number().gt(0, 'Thời lượng phải lớn hơn 0'),
  image: z.string().optional().default(''),
  gallery: z.array(z.string()).max(6, 'Tối đa 6 ảnh phụ').optional(),
  suitableFor: z.string().trim().max(300).optional(),
  includes: textLines,
  steps: textLines,
  notes: textLines,
  priceTiers: z.array(priceTierSchema).min(1, 'Cần ít nhất một khoảng cân nặng'),
})

export const productSchema = z.object({
  name: nameField('Tên sản phẩm'),
  subcategory: z.enum(['', 'dieu-tri', 'ky-sinh-trung', 'ngoai-da', 'tieu-hoa', 'vac-xin']).optional(),
  categoryId: z.string().min(1, 'Vui lòng chọn danh mục'),
  petType: z.enum(['dog', 'cat', 'other', 'both'], {
    error: 'Vui lòng chọn loài thú cưng',
  }),
  brand: z.string().trim().min(1, 'Vui lòng nhập thương hiệu'),
  description: z.string().trim().min(10, 'Mô tả phải có ít nhất 10 ký tự'),
  price: z.coerce.number().gt(0, 'Giá phải lớn hơn 0'),
  // Gia rong ("") = khong khuyen mai
  salePrice: z.preprocess(
    (v) => (v === '' || v === undefined || v === null ? null : v),
    z.union([z.null(), z.coerce.number().min(0, 'Giá khuyến mại không được âm')])
  ),
  stock: z.coerce.number().min(0, 'Tồn kho không được âm'),
  images: z.array(z.object({ url: z.string() })).optional().default([]),
  isActive: z.coerce.boolean().optional(),
  isFeatured: z.coerce.boolean().optional(),
})

export const categorySchema = z.object({
  name: nameField('Tên danh mục'),
})

export const appointmentSchema = z.object({
  serviceId: z.string().min(1, 'Vui lòng chọn dịch vụ'),
  petId: z.string().min(1, 'Vui lòng chọn thú cưng'),
  startTime: z.string().min(1, 'Vui lòng chọn giờ hẹn'),
  note: z.string().optional().default(''),
})

export const rescheduleSchema = z.object({
  startTime: z.string().min(1, 'Vui lòng chọn giờ hẹn'),
})

export const appointmentStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
})

export const orderSchema = z.object({
  name: nameField('Họ tên'),
  phone: z.string().trim().regex(phoneRegex, 'Số điện thoại không hợp lệ'),
  address: z.string().trim().min(5, 'Vui lòng nhập địa chỉ nhận hàng'),
  note: z.string().optional().default(''),
  paymentMethod: z.enum(['cod', 'bank_transfer']).optional().default('cod'),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        qty: z.coerce.number().int().min(1, 'Số lượng tối thiểu là 1'),
      })
    )
    .min(1, 'Giỏ hàng đang trống'),
})

const cartQty = z.coerce
  .number({ error: (issue) => (issue.input === undefined ? undefined : 'Số lượng phải là số') })
  .int('Số lượng phải là số nguyên')
  .min(1, 'Số lượng tối thiểu là 1')
  .max(999, 'Số lượng tối đa là 999')

export const cartItemSchema = z.object({
  productId: z.string().min(1, 'Thiếu mã sản phẩm'),
  qty: cartQty.default(1),
})

export const cartQtySchema = z.object({
  qty: cartQty,
  index: z.number().int().min(0).optional(),
})

export const cartMergeSchema = z.object({
  items: z.array(cartItemSchema).max(100, 'Giỏ hàng chỉ chứa tối đa 100 loại sản phẩm'),
  mergeId: z.string().max(64).optional(),
})

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'shipping', 'completed', 'cancelled']),
})

export const settingsSchema = z.object({
  storeName: nameField('Tên cửa hàng'),
  address: z.string().trim().min(5, 'Vui lòng nhập địa chỉ'),
  phone: z.string().trim().min(1, 'Vui lòng nhập số điện thoại'),
  email: z.string().trim().email('Email không hợp lệ'),
  openTime: z.string().regex(/^\d{2}:\d{2}$/, 'Giờ mở cửa không hợp lệ'),
  closeTime: z.string().regex(/^\d{2}:\d{2}$/, 'Giờ đóng cửa không hợp lệ'),
  capacity: z.coerce.number().int().min(1, 'Số chỗ làm việc tối thiểu là 1'),
  slotStep: z.coerce.number().int().min(15, 'Độ dài khung giờ tối thiểu 15 phút'),
  bankBin: z.string().regex(/^\d{6}$/, 'Vui lòng chọn ngân hàng'),
  bankAccount: z.string().trim().regex(/^(\d{6,19})?$/, 'Số tài khoản gồm 6 đến 19 chữ số'),
  bankHolder: z.string().trim().max(60, 'Tên chủ tài khoản tối đa 60 ký tự'),
})

export const chatSchema = z.object({
  message: z.string().max(500, 'Tin nhắn tối đa 500 ký tự').optional().default(''),
  sessionId: z.string().optional(),
  // Vai tin gan nhat de AI hieu cau hoi noi tiep
  history: z
    .array(z.object({ role: z.enum(['user', 'bot']), text: z.string().max(2000) }))
    .max(8)
    .optional(),
  // Chu de cua cau tra loi truoc, de hieu cau hoi noi tiep
  context: z
    .object({
      kind: z.string().max(30).optional(),
      topic: z.string().max(40).optional(),
      species: z.string().max(10).optional(),
      date: z.string().max(10).optional(),
    })
    .nullish(),
  action: z
    .object({
      name: z.string(),
      payload: z.any().optional(),
    })
    .optional(),
})

// Form lien he nhanh: email khong bat buoc
export const contactRequestSchema = z.object({
  name: nameField('Họ tên'),
  phone: z.string().trim().regex(phoneRegex, 'Số điện thoại không hợp lệ'),
  email: z
    .union([z.string().trim().email('Email không hợp lệ'), z.literal('')])
    .optional()
    .default(''),
  message: z
    .string()
    .trim()
    .min(5, 'Lời nhắn phải có ít nhất 5 ký tự')
    .max(1000, 'Lời nhắn tối đa 1000 ký tự'),
})

export const contactStatusSchema = z.object({
  status: z.enum(['new', 'done']),
})

// Dang ky nhan tin khuyen mai
export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ'),
})
