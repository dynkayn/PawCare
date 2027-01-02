import { z } from 'zod'

export const emailSchema = z
  .string()
  .min(1, 'Vui lòng nhập email')
  .email('Email không hợp lệ')

export const passwordSchema = z
  .string()
  .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .regex(/[A-Za-z]/, 'Mật khẩu phải có chữ cái')
  .regex(/[0-9]/, 'Mật khẩu phải có chữ số')

export const phoneSchema = z
  .string()
  .min(1, 'Vui lòng nhập số điện thoại')
  .regex(/^(0|\+84)\d{9,10}$/, 'Số điện thoại không hợp lệ')

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu nhập lại không khớp',
    path: ['confirmPassword'],
  })

export const profileSchema = z.object({
  name: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  phone: phoneSchema,
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu nhập lại không khớp',
    path: ['confirmPassword'],
  })

export const petSchema = z.object({
  name: z.string().min(1, 'Vui lòng nhập tên thú cưng'),
  species: z.enum(['dog', 'cat', 'other'], { message: 'Vui lòng chọn loài thú cưng' }),
  breed: z.string().min(1, 'Vui lòng nhập giống'),
  birthDate: z.string().min(1, 'Vui lòng chọn ngày sinh'),
  weight: z.coerce
    .number({ message: 'Cân nặng không hợp lệ' })
    .positive('Cân nặng phải lớn hơn 0')
    .max(100, 'Cân nặng tối đa 100 kg'),
  note: z.string().optional(),
})

export const checkoutSchema = z.object({
  name: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  phone: phoneSchema,
  address: z.string().min(5, 'Vui lòng nhập địa chỉ nhận hàng'),
  note: z.string().optional(),
  paymentMethod: z.enum(['cod', 'bank_transfer']).default('cod'),
})

export const serviceSchema = z.object({
  name: z.string().min(2, 'Tên dịch vụ phải có ít nhất 2 ký tự'),
  type: z.enum(['grooming', 'checkup', 'vaccine', 'boarding'], {
    message: 'Vui lòng chọn loại dịch vụ',
  }),
  description: z.string().min(10, 'Mô tả phải có ít nhất 10 ký tự'),
  duration: z.coerce.number({ message: 'Thời lượng không hợp lệ' }).positive('Thời lượng phải lớn hơn 0'),
  image: z.string().optional().or(z.literal('')),
  // Form nhap moi dong mot y, trang quan tri doi thanh mang truoc khi luu
  suitableFor: z.string().max(300, 'Tối đa 300 ký tự').optional(),
  includes: z.string().optional(),
  steps: z.string().optional(),
  notes: z.string().optional(),
  priceTiers: z
    .array(
      z.object({
        minKg: z.coerce.number().min(0),
        maxKg: z.coerce.number().min(0),
        price: z.coerce.number().min(0),
      })
    )
    .min(1, 'Cần ít nhất một khoảng cân nặng'),
})

export const productSchema = z.object({
  name: z.string().min(2, 'Tên sản phẩm phải có ít nhất 2 ký tự'),
  subcategory: z.enum(['', 'dieu-tri', 'ky-sinh-trung', 'ngoai-da', 'tieu-hoa', 'vac-xin']).optional(),
  categoryId: z.string().min(1, 'Vui lòng chọn danh mục'),
  petType: z.enum(['dog', 'cat', 'other', 'both'], { message: 'Vui lòng chọn loài thú cưng' }),
  brand: z.string().min(1, 'Vui lòng nhập thương hiệu'),
  description: z.string().min(10, 'Mô tả phải có ít nhất 10 ký tự'),
  price: z.coerce.number().positive('Giá phải lớn hơn 0'),
  salePrice: z.preprocess(
    (value) => (value === '' || value === null ? undefined : value),
    z.coerce.number().min(0, 'Giá khuyến mại không được âm').optional()
  ),
  stock: z.coerce.number().min(0, 'Tồn kho không được âm'),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
}).refine((data) => data.salePrice === undefined || data.salePrice < data.price, {
  message: 'Giá khuyến mại phải nhỏ hơn giá gốc',
  path: ['salePrice'],
})

export const categorySchema = z.object({
  name: z.string().min(2, 'Tên danh mục phải có ít nhất 2 ký tự'),
})

export const contactSchema = z.object({
  name: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  phone: phoneSchema,
  message: z.string().min(5, 'Vui lòng nhập lời nhắn'),
})

export const settingsSchema = z.object({
  storeName: z.string().min(2, 'Tên cửa hàng phải có ít nhất 2 ký tự'),
  address: z.string().min(5, 'Vui lòng nhập địa chỉ'),
  phone: z.string().min(9, 'Số điện thoại không hợp lệ'),
  openTime: z.string().min(4, 'Vui lòng nhập giờ mở cửa'),
  closeTime: z.string().min(4, 'Vui lòng nhập giờ đóng cửa'),
  capacity: z.coerce.number().int().min(1, 'Số chỗ làm việc tối thiểu là 1'),
  slotStep: z.coerce.number().int().min(15, 'Độ dài khung giờ tối thiểu 15 phút'),
  email: z.string().trim().email('Email không hợp lệ').optional(),
  bankBin: z.string().optional(),
  bankAccount: z
    .string()
    .transform((v) => v.replace(/\s/g, ''))
    .pipe(z.string().regex(/^(\d{6,19})?$/, 'Số tài khoản gồm 6 đến 19 chữ số'))
    .optional(),
  bankHolder: z.string().trim().max(60, 'Tên chủ tài khoản tối đa 60 ký tự').optional(),
}).refine((s) => !s.bankAccount || s.bankHolder, {
  path: ['bankHolder'],
  message: 'Vui lòng nhập tên chủ tài khoản',
})

// Form lien he / dang ky dich vu: tra ve { error } hoac { data } da chuan hoa de gui API
export function parseContactForm(form) {
  const name = form.name.trim()
  const phone = form.phone.replace(/[\s.-]/g, '')
  const message = form.message.trim()
  if (!name || !phone || message.length < 5) {
    return { error: 'Vui lòng nhập họ tên, số điện thoại và nội dung (ít nhất 5 ký tự)' }
  }
  if (!phoneSchema.safeParse(phone).success) return { error: 'Số điện thoại không hợp lệ' }
  return { data: { name, phone, email: '', message } }
}
