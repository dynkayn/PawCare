import { describe, it, expect } from 'vitest'
import { findPriceTier, calcServicePrice, tierLabel } from './pricing'

const TIERS = [
  { minKg: 0, maxKg: 5, price: 150000 },
  { minKg: 5.01, maxKg: 10, price: 200000 },
  { minKg: 10.01, maxKg: 20, price: 280000 },
  { minKg: 20.01, maxKg: null, price: 350000 },
]
const service = { id: 'srv-1', priceTiers: TIERS }

describe('findPriceTier', () => {
  it('chon dung khoang theo can nang, tinh ca 2 dau mut', () => {
    expect(findPriceTier(TIERS, 0).price).toBe(150000)
    expect(findPriceTier(TIERS, 5).price).toBe(150000)
    expect(findPriceTier(TIERS, 7.5).price).toBe(200000)
    expect(findPriceTier(TIERS, 10).price).toBe(200000)
    expect(findPriceTier(TIERS, 15).price).toBe(280000)
  })

  it('khoang cuoi khong gioi han tren (maxKg = null)', () => {
    expect(findPriceTier(TIERS, 45).price).toBe(350000)
  })

  it('khong khop khoang nao thi lay khoang cuoi', () => {
    const gap = [
      { minKg: 0, maxKg: 5, price: 100 },
      { minKg: 10, maxKg: 20, price: 300 },
    ]
    expect(findPriceTier(gap, 7).price).toBe(300)
    expect(findPriceTier(gap, 99).price).toBe(300)
  })

  it('can nang khong hop le duoc coi la 0', () => {
    expect(findPriceTier(TIERS, undefined).price).toBe(150000)
    expect(findPriceTier(TIERS, 'abc').price).toBe(150000)
  })

  it('khong co bang gia thi tra ve null', () => {
    expect(findPriceTier([], 5)).toBeNull()
    expect(findPriceTier(undefined, 5)).toBeNull()
  })
})

describe('calcServicePrice', () => {
  it('tinh gia theo can nang thu cung', () => {
    expect(calcServicePrice(service, { weight: 12 })).toBe(280000)
  })

  it('chua chon thu cung thi lay khoang dau', () => {
    expect(calcServicePrice(service, null)).toBe(150000)
  })

  it('chua chon dich vu hoac dich vu khong co gia thi bang 0', () => {
    expect(calcServicePrice(null, { weight: 3 })).toBe(0)
    expect(calcServicePrice({ priceTiers: [] }, { weight: 3 })).toBe(0)
  })
})

describe('tierLabel', () => {
  it('hien thi khoang can nang', () => {
    expect(tierLabel({ minKg: 0, maxKg: 5 })).toBe('0 - 5 kg')
    expect(tierLabel({ minKg: 20, maxKg: null })).toBe('Từ 20 kg')
    expect(tierLabel({ minKg: 3, maxKg: 3 })).toBe('3 kg')
    expect(tierLabel(null)).toBe('')
  })
})
