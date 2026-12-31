import { describe, it, expect } from 'vitest'
import { computeAvailability, isSlotFull, peakConcurrency } from './availability'

const settings = { openTime: '08:00', closeTime: '20:00', capacity: 2, slotStep: 30 }
const services = [
  { id: 'spa', type: 'grooming', duration: 60 },
  { id: 'kham', type: 'checkup', duration: 30 },
  { id: 'dai', type: 'grooming', duration: 90 },
  { id: 'luutru', type: 'boarding', duration: 1440 },
]
const DATE = '2026-06-20'
// Truoc ngay DATE nen moi khung deu chua qua
const NOW = Date.parse('2026-06-19T00:00:00.000Z')

// Gio VN (UTC+7) -> ISO UTC
const at = (time) => new Date(`${DATE}T${time}:00+07:00`).toISOString()
function apt(id, serviceId, start, minutes, status = 'pending') {
  const s = new Date(at(start))
  return {
    id,
    serviceId,
    status,
    startTime: s.toISOString(),
    endTime: new Date(s.getTime() + minutes * 60000).toISOString(),
  }
}
const slotsFor = (serviceId, appointments = [], extra = {}) =>
  computeAvailability({ date: DATE, settings, services, appointments, serviceId, now: NOW, ...extra })
const slot = (slots, time) => slots.find((s) => s.time === time)

describe('computeAvailability', () => {
  it('chay tu gio mo cua theo slotStep, dich vu phai xong truoc gio dong cua', () => {
    const slots = slotsFor('spa')
    expect(slots[0].time).toBe('08:00')
    expect(slots.at(-1).time).toBe('19:00') // 19:00 + 60 phut = 20:00
    expect(slot(slots, '20:00')).toBeUndefined()
    expect(slots).toHaveLength(23)
    expect(slots.every((s) => s.available)).toBe(true)
  })

  it('dich vu 90 phut: khung cuoi la 18:30', () => {
    expect(slotsFor('dai').at(-1).time).toBe('18:30')
  })

  it('du capacity lich trung gio thi khung bi khoa', () => {
    const appointments = [apt('a1', 'kham', '09:00', 30), apt('a2', 'kham', '09:00', 30)]
    const slots = slotsFor('kham', appointments)
    expect(slot(slots, '09:00').available).toBe(false)
    expect(slot(slots, '08:30').available).toBe(true)
    expect(slot(slots, '09:30').available).toBe(true)
  })

  it('lich dai chiem cho ca cac khung phia sau', () => {
    const appointments = [apt('a1', 'dai', '10:00', 90), apt('a2', 'dai', '10:00', 90)]
    const slots = slotsFor('kham', appointments)
    expect(slot(slots, '10:00').available).toBe(false)
    expect(slot(slots, '11:00').available).toBe(false)
    expect(slot(slots, '11:30').available).toBe(true)
    // Dich vu 60 phut bat dau 09:30 se cham vao 10:00 -> cung bi khoa
    expect(slot(slotsFor('spa', appointments), '09:30').available).toBe(false)
  })

  it('lich da huy khong chiem cho', () => {
    const appointments = [apt('a1', 'kham', '09:00', 30, 'cancelled'), apt('a2', 'kham', '09:00', 30, 'cancelled')]
    expect(slot(slotsFor('kham', appointments), '09:00').available).toBe(true)
  })

  it('lich luu tru khong tinh vao capacity cua dich vu thuong', () => {
    const appointments = [apt('a1', 'luutru', '09:00', 1440), apt('a2', 'luutru', '09:00', 1440)]
    expect(slot(slotsFor('kham', appointments), '09:00').available).toBe(true)
  })

  it('luu tru: moi khung trong gio mo cua, khong gioi han capacity', () => {
    const slots = slotsFor('luutru', [apt('a1', 'kham', '09:00', 30), apt('a2', 'kham', '09:00', 30)])
    expect(slots[0].time).toBe('08:00')
    expect(slots.at(-1).time).toBe('19:30')
    expect(slots.every((s) => s.available)).toBe(true)
  })

  it('khung da qua thi khong chon duoc', () => {
    const now = Date.parse(at('12:10'))
    const slots = slotsFor('kham', [], { now })
    expect(slot(slots, '12:00').available).toBe(false)
    expect(slot(slots, '12:30').available).toBe(true)
  })

  it('doi capacity / slotStep thi luoi gio doi theo', () => {
    const appointments = [apt('a1', 'kham', '09:00', 30)]
    const one = { ...settings, capacity: 1 }
    expect(slot(slotsFor('kham', appointments, { settings: one }), '09:00').available).toBe(false)
    const step60 = { ...settings, slotStep: 60 }
    const slots = slotsFor('spa', [], { settings: step60 })
    expect(slots.map((s) => s.time).slice(0, 3)).toEqual(['08:00', '09:00', '10:00'])
    expect(slots).toHaveLength(12)
  })
})

describe('isSlotFull / peakConcurrency', () => {
  it('kiem tra khi tao lich, bo qua chinh lich dang doi', () => {
    const appointments = [apt('a1', 'kham', '09:00', 30), apt('a2', 'kham', '09:00', 30)]
    const kham = services[1]
    expect(isSlotFull({ startIso: at('09:00'), service: kham, settings, services, appointments })).toBe(true)
    expect(
      isSlotFull({ startIso: at('09:00'), service: kham, settings, services, appointments, excludeId: 'a1' })
    ).toBe(false)
    expect(isSlotFull({ startIso: at('09:00'), service: services[3], settings, services, appointments })).toBe(false)
  })

  it('dem so lich dong thoi lon nhat', () => {
    const list = [apt('a1', 'dai', '10:00', 90), apt('a2', 'kham', '11:00', 30)]
    expect(peakConcurrency(list, Date.parse(at('10:00')), Date.parse(at('12:00')), 30)).toBe(2)
    expect(peakConcurrency(list, Date.parse(at('08:00')), Date.parse(at('10:00')), 30)).toBe(0)
  })
})
