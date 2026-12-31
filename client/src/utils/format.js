import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)

export const TZ = 'Asia/Ho_Chi_Minh'

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('vi-VN')

export function formatPrice(value) {
  const amount = Number(value) || 0
  // Intl tra ve "350.000 ₫" -> bo ky hieu tien te de noi " d" thong nhat toan app
  const raw = currencyFormatter.format(amount).replace(/\u00a0/g, ' ')
  return `${raw.replace(/\s*₫$/, '').trim()} đ`
}

export function formatNumber(value) {
  return numberFormatter.format(Number(value) || 0)
}

export function toDate(value) {
  if (!value) return null
  const d = dayjs(value)
  return d.isValid() ? d : null
}

export function formatDate(value, pattern = 'DD/MM/YYYY') {
  const d = toDate(value)
  return d ? d.tz(TZ).format(pattern) : ''
}

export function formatDateTime(value) {
  return formatDate(value, 'DD/MM/YYYY HH:mm')
}

export function formatTime(value) {
  return formatDate(value, 'HH:mm')
}

export function formatRelative(value) {
  const d = toDate(value)
  if (!d) return ''
  const now = dayjs().tz(TZ)
  const diffMinutes = now.diff(d, 'minute')
  if (diffMinutes < 1) return 'vừa xong'
  if (diffMinutes < 60) return `${diffMinutes} phút trước`
  const diffHours = now.diff(d, 'hour')
  if (diffHours < 24) return `${diffHours} giờ trước`
  const diffDays = now.diff(d, 'day')
  if (diffDays < 30) return `${diffDays} ngày trước`
  return formatDate(d, 'DD/MM/YYYY')
}

export function formatDuration(minutes) {
  const mins = Number(minutes) || 0
  if (mins < 60) return `${mins} phút`
  const hours = Math.floor(mins / 60)
  const rest = mins % 60
  return rest ? `${hours} giờ ${rest} phút` : `${hours} giờ`
}

export function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/Đ/gi, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function calculateAge(birthDate) {
  const d = toDate(birthDate)
  if (!d) return ''
  const months = dayjs().tz(TZ).diff(d, 'month')
  if (months < 12) return `${months} tháng`
  const years = Math.floor(months / 12)
  const rest = months % 12
  return rest ? `${years} năm ${rest} tháng` : `${years} năm`
}

export function isPast(value) {
  const d = toDate(value)
  if (!d) return false
  return d.isBefore(dayjs().tz(TZ))
}

// So gio con lai den moc `value` (am neu da qua)
export function hoursUntil(value) {
  const d = toDate(value)
  if (!d) return 0
  return d.diff(dayjs(), 'hour', true)
}

export { dayjs }
