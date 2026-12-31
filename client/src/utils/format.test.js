import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  formatPrice,
  formatNumber,
  formatDate,
  formatDateTime,
  formatTime,
  formatDuration,
  formatRelative,
  slugify,
  calculateAge,
  isPast,
  hoursUntil,
} from './format'

describe('tien te va so', () => {
  it('formatPrice dung dinh dang vi-VN kem " đ"', () => {
    expect(formatPrice(350000)).toBe('350.000 đ')
    expect(formatPrice(1250000)).toBe('1.250.000 đ')
    expect(formatPrice(0)).toBe('0 đ')
    expect(formatPrice('abc')).toBe('0 đ')
  })

  it('formatNumber', () => {
    expect(formatNumber(1234567)).toBe('1.234.567')
  })
})

describe('ngay gio theo mui gio Asia/Ho_Chi_Minh', () => {
  // Test chay voi TZ=UTC (vite.config.js) de chac chan khong phu thuoc gio may
  it('doi tu UTC sang gio Viet Nam', () => {
    expect(formatDateTime('2024-11-25T02:00:00.000Z')).toBe('25/11/2024 09:00')
    expect(formatTime('2024-11-25T02:30:00.000Z')).toBe('09:30')
  })

  it('qua nua dem theo gio VN thi sang ngay moi', () => {
    expect(formatDate('2024-11-25T18:00:00.000Z')).toBe('26/11/2024')
  })

  it('gia tri rong / sai tra ve chuoi rong', () => {
    expect(formatDate('')).toBe('')
    expect(formatDate(null)).toBe('')
    expect(formatDate('khong-phai-ngay')).toBe('')
  })
})

describe('formatDuration', () => {
  it('phut va gio', () => {
    expect(formatDuration(45)).toBe('45 phút')
    expect(formatDuration(60)).toBe('1 giờ')
    expect(formatDuration(90)).toBe('1 giờ 30 phút')
    expect(formatDuration(1440)).toBe('24 giờ')
  })
})

describe('slugify', () => {
  it('bo dau tieng Viet, ke ca chu đ', () => {
    expect(slugify('Thức ăn hạt cho mèo')).toBe('thuc-an-hat-cho-meo')
    expect(slugify('Đồ chơi & Phụ kiện!')).toBe('do-choi-phu-kien')
    expect(slugify('  --Cát vệ sinh--  ')).toBe('cat-ve-sinh')
  })
})

describe('ham phu thuoc thoi gian hien tai', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-15T03:00:00.000Z')) // 10:00 gio VN
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('hoursUntil duong voi moc tuong lai, am voi moc da qua', () => {
    expect(hoursUntil('2026-06-15T06:00:00.000Z')).toBeCloseTo(3)
    expect(hoursUntil('2026-06-15T04:30:00.000Z')).toBeCloseTo(1.5)
    expect(hoursUntil('2026-06-15T01:00:00.000Z')).toBeCloseTo(-2)
    expect(hoursUntil(null)).toBe(0)
  })

  it('isPast', () => {
    expect(isPast('2026-06-15T02:59:00.000Z')).toBe(true)
    expect(isPast('2026-06-15T03:01:00.000Z')).toBe(false)
  })

  it('calculateAge theo thang / nam', () => {
    expect(calculateAge('2026-01-15')).toBe('5 tháng')
    expect(calculateAge('2024-06-01')).toBe('2 năm')
    expect(calculateAge('2023-03-01')).toBe('3 năm 3 tháng')
  })

  it('formatRelative', () => {
    expect(formatRelative('2026-06-15T02:59:40.000Z')).toBe('vừa xong')
    expect(formatRelative('2026-06-15T02:45:00.000Z')).toBe('15 phút trước')
    expect(formatRelative('2026-06-15T00:00:00.000Z')).toBe('3 giờ trước')
    expect(formatRelative('2026-06-12T03:00:00.000Z')).toBe('3 ngày trước')
  })
})
