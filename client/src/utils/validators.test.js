import { describe, it, expect } from 'vitest'
import {
  emailSchema,
  passwordSchema,
  phoneSchema,
  registerSchema,
  changePasswordSchema,
  petSchema,
  checkoutSchema,
  productSchema,
  settingsSchema,
} from './validators'

// Lay thong bao loi dau tien cua 1 truong
function errorOf(schema, data, path) {
  const result = schema.safeParse(data)
  if (result.success) return null
  const issue = result.error.issues.find((i) => (path ? i.path.join('.') === path : true))
  return issue ? issue.message : null
}

describe('email, mat khau, so dien thoai', () => {
  it('email', () => {
    expect(emailSchema.safeParse('anh@gmail.com').success).toBe(true)
    expect(errorOf(emailSchema, '')).toBe('Vui lòng nhập email')
    expect(errorOf(emailSchema, 'anh@')).toBe('Email không hợp lệ')
  })

  it('mat khau toi thieu 8 ky tu, co chu va so', () => {
    expect(passwordSchema.safeParse('khach123').success).toBe(true)
    expect(errorOf(passwordSchema, 'ab12')).toBe('Mật khẩu phải có ít nhất 8 ký tự')
    expect(errorOf(passwordSchema, '12345678')).toBe('Mật khẩu phải có chữ cái')
    expect(errorOf(passwordSchema, 'abcdefgh')).toBe('Mật khẩu phải có chữ số')
  })

  it('so dien thoai Viet Nam', () => {
    expect(phoneSchema.safeParse('0901234567').success).toBe(true)
    expect(phoneSchema.safeParse('+84901234567').success).toBe(true)
    expect(errorOf(phoneSchema, '')).toBe('Vui lòng nhập số điện thoại')
    expect(errorOf(phoneSchema, '12345')).toBe('Số điện thoại không hợp lệ')
    expect(errorOf(phoneSchema, '090123456a')).toBe('Số điện thoại không hợp lệ')
  })
})

describe('form dang ky / doi mat khau', () => {
  const valid = {
    name: 'Trần Minh Anh',
    email: 'anh@gmail.com',
    phone: '0901234567',
    password: 'khach123',
    confirmPassword: 'khach123',
  }

  it('hop le', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true)
  })

  it('mat khau nhap lai khong khop bao loi o confirmPassword', () => {
    expect(errorOf(registerSchema, { ...valid, confirmPassword: 'khac1234' }, 'confirmPassword')).toBe(
      'Mật khẩu nhập lại không khớp'
    )
  })

  it('doi mat khau: mat khau moi phai du manh va khop', () => {
    const base = { currentPassword: 'cu', newPassword: 'moi12345', confirmPassword: 'moi12345' }
    expect(changePasswordSchema.safeParse(base).success).toBe(true)
    expect(errorOf(changePasswordSchema, { ...base, newPassword: 'yeu', confirmPassword: 'yeu' }, 'newPassword')).toBe(
      'Mật khẩu phải có ít nhất 8 ký tự'
    )
  })
})

describe('thu cung va dat hang', () => {
  it('can nang lay tu o nhap (chuoi) va phai trong (0, 100]', () => {
    const pet = { name: 'Milo', species: 'dog', breed: 'Poodle', birthDate: '2023-01-01', weight: '4.5' }
    const parsed = petSchema.safeParse(pet)
    expect(parsed.success).toBe(true)
    expect(parsed.data.weight).toBe(4.5)
    expect(errorOf(petSchema, { ...pet, weight: '0' }, 'weight')).toBe('Cân nặng phải lớn hơn 0')
    expect(errorOf(petSchema, { ...pet, weight: '120' }, 'weight')).toBe('Cân nặng tối đa 100 kg')
    expect(errorOf(petSchema, { ...pet, species: 'fish' }, 'species')).toBe('Vui lòng chọn loài thú cưng')
  })

  it('dat hang can dia chi', () => {
    expect(
      errorOf(checkoutSchema, { name: 'Anh', phone: '0901234567', address: 'Q7' }, 'address')
    ).toBe('Vui lòng nhập địa chỉ nhận hàng')
  })
})

describe('form san pham (admin)', () => {
  const product = {
    name: 'Hạt cho mèo',
    categoryId: 'cat-1',
    petType: 'cat',
    brand: 'Royal Canin',
    description: 'Thức ăn hạt cho mèo trưởng thành',
    price: '200000',
    salePrice: '',
    stock: '10',
  }

  it('de trong gia khuyen mai thi la undefined, khong bi ep thanh 0', () => {
    const parsed = productSchema.safeParse(product)
    expect(parsed.success).toBe(true)
    expect(parsed.data.salePrice).toBeUndefined()
  })

  it('gia khuyen mai phai nho hon gia goc', () => {
    expect(errorOf(productSchema, { ...product, salePrice: '250000' }, 'salePrice')).toBe(
      'Giá khuyến mại phải nhỏ hơn giá gốc'
    )
    expect(productSchema.safeParse({ ...product, salePrice: '150000' }).success).toBe(true)
  })
})

describe('cai dat cua hang', () => {
  it('capacity >= 1 va slotStep >= 15 phut', () => {
    const settings = {
      storeName: 'PawCare',
      address: '123 Nguyễn Văn Linh',
      phone: '0909123456',
      openTime: '08:00',
      closeTime: '20:00',
      capacity: '3',
      slotStep: '30',
    }
    expect(settingsSchema.safeParse(settings).success).toBe(true)
    expect(errorOf(settingsSchema, { ...settings, capacity: '0' }, 'capacity')).toBe(
      'Số chỗ làm việc tối thiểu là 1'
    )
    expect(errorOf(settingsSchema, { ...settings, slotStep: '10' }, 'slotStep')).toBe(
      'Độ dài khung giờ tối thiểu 15 phút'
    )
  })
})
