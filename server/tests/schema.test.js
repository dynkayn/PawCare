import { describe, it, expect } from 'vitest'
import { productSchema, serviceSchema } from '../src/schemas/index.js'

// Truong de trong phai giu la null, khong duoc bi ep thanh 0
const product = {
  name: 'Sản phẩm thử',
  categoryId: 'c1',
  petType: 'dog',
  brand: 'PawCare',
  description: 'Mô tả đủ mười ký tự',
  price: 120000,
  stock: 10,
}

describe('productSchema.salePrice', () => {
  it.each([null, '', undefined])('de trong (%j) thi la null', (salePrice) => {
    expect(productSchema.parse({ ...product, salePrice }).salePrice).toBeNull()
  })

  it('co gia thi giu nguyen', () => {
    expect(productSchema.parse({ ...product, salePrice: '90000' }).salePrice).toBe(90000)
  })
})

describe('serviceSchema.priceTiers.maxKg', () => {
  const tier = serviceSchema.shape.priceTiers.element

  it.each([null, '', undefined])('de trong (%j) thi la null', (value) => {
    expect(tier.parse({ minKg: 10, maxKg: value, price: 1000 }).maxKg).toBeNull()
  })

  it('co so thi giu nguyen', () => {
    expect(tier.parse({ minKg: 0, maxKg: '5', price: 1000 }).maxKg).toBe(5)
  })
})
