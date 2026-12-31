// Tien ich ngay gio theo mui gio Asia/Ho_Chi_Minh (UTC+7, khong co gio mua he)
export const TZ = 'Asia/Ho_Chi_Minh'
const OFFSET_MS = 7 * 60 * 60 * 1000

// Doi Date (UTC) sang cac thanh phan gio dia phuong VN
export function toLocal(date) {
  const d = new Date(date)
  const shifted = new Date(d.getTime() + OFFSET_MS)
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    dateKey: `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-${String(shifted.getUTCDate()).padStart(2, '0')}`,
    timeKey: `${String(shifted.getUTCHours()).padStart(2, '0')}:${String(shifted.getUTCMinutes()).padStart(2, '0')}`,
  }
}

// Tu 'YYYY-MM-DD' + 'HH:mm' (gio VN) ra Date UTC
export function fromLocal(dateStr, timeStr) {
  const [y, m, d] = String(dateStr).split('-').map(Number)
  const [hh, mm] = String(timeStr).split(':').map(Number)
  return new Date(Date.UTC(y, m - 1, d, hh, mm, 0, 0) - OFFSET_MS)
}

// Dau ngay / cuoi ngay theo gio VN
export function startOfLocalDay(dateStr) {
  return fromLocal(dateStr, '00:00')
}

export function endOfLocalDay(dateStr) {
  return new Date(startOfLocalDay(dateStr).getTime() + 86400000 - 1)
}

// Cong/phut tren chuoi 'HH:mm'
export function minutesOf(timeStr) {
  const [h, m] = String(timeStr).split(':').map(Number)
  return h * 60 + m
}

export function formatMinutes(total) {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// Dung dang 'YYYY-MM-DD' va la ngay co that (30/02 thi khong)
export function isDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false
  const d = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
}

export function todayLocal() {
  return toLocal(new Date()).dateKey
}
