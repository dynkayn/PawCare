import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { getDb } from './db'
import { delay } from './helpers'

dayjs.extend(utc)
dayjs.extend(timezone)

const TZ = 'Asia/Ho_Chi_Minh'

function rangeFrom(params = {}) {
  const now = dayjs().tz(TZ)
  const preset = params.preset || 'month'
  let from = now.startOf('month')
  let to = now.endOf('day')
  if (preset === 'today') {
    from = now.startOf('day')
  } else if (preset === 'week') {
    from = now.subtract(6, 'day').startOf('day')
  } else if (preset === 'month') {
    from = now.startOf('month')
  } else if (preset === 'custom') {
    from = params.from ? dayjs(params.from).startOf('day') : now.startOf('month')
    to = params.to ? dayjs(params.to).endOf('day') : now.endOf('day')
  }
  return { from, to }
}

function inRange(value, from, to) {
  const d = dayjs(value).tz(TZ)
  return !d.isBefore(from) && !d.isAfter(to)
}

function previousRange(from, to) {
  const span = to.diff(from, 'day') + 1
  return { from: from.subtract(span, 'day'), to: from.subtract(1, 'millisecond') }
}

export async function mockGetSummary(params = {}) {
  await delay()
  const db = getDb()
  const { from, to } = rangeFrom(params)
  const prev = previousRange(from, to)

  const build = (range) => {
    const appointments = db.appointments.filter((a) => inRange(a.startTime, range.from, range.to))
    const orders = db.orders.filter((o) => inRange(o.createdAt, range.from, range.to))
    const serviceRevenue = appointments
      .filter((a) => a.status !== 'cancelled')
      .reduce((sum, a) => sum + a.totalPrice, 0)
    const productRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalPrice, 0)
    const newUsers = db.users.filter((u) => inRange(u.createdAt, range.from, range.to))
    const cancelled = appointments.filter((a) => a.status === 'cancelled').length
    return {
      totalRevenue: serviceRevenue + productRevenue,
      serviceRevenue,
      productRevenue,
      appointmentsTotal: appointments.length,
      appointmentsCompleted: appointments.filter((a) => a.status === 'completed').length,
      appointmentsPending: appointments.filter((a) => a.status === 'pending').length,
      appointmentsCancelled: cancelled,
      cancelRate: appointments.length ? Math.round((cancelled / appointments.length) * 100) : 0,
      ordersTotal: orders.length,
      newCustomers: newUsers.length,
    }
  }

  const current = build({ from, to })
  const previous = build(prev)
  const delta = (key) => {
    const a = previous[key] || 0
    const b = current[key] || 0
    if (a === 0) return b === 0 ? 0 : 100
    return Math.round(((b - a) / a) * 100)
  }
  return {
    ...current,
    comparison: Object.keys(current).reduce((acc, key) => {
      acc[key] = delta(key)
      return acc
    }, {}),
  }
}

export async function mockGetRevenue(params = {}) {
  await delay()
  const db = getDb()
  const { from, to } = rangeFrom(params)
  const days = []
  let cursor = from.startOf('day')
  while (!cursor.isAfter(to, 'day')) {
    const key = cursor.format('YYYY-MM-DD')
    const serviceSum = db.appointments
      .filter((a) => a.startTime.slice(0, 10) === key && a.status !== 'cancelled')
      .reduce((sum, a) => sum + a.totalPrice, 0)
    const productSum = db.orders
      .filter((o) => o.createdAt.slice(0, 10) === key && o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalPrice, 0)
    days.push({ date: key, label: cursor.format('DD/MM'), service: serviceSum, product: productSum })
    cursor = cursor.add(1, 'day')
  }
  return days
}

export async function mockGetByService(params = {}) {
  await delay()
  const db = getDb()
  const { from, to } = rangeFrom(params)
  const map = new Map()
  db.appointments
    .filter((a) => inRange(a.startTime, from, to) && a.status !== 'cancelled')
    .forEach((a) => {
      const service = db.services.find((s) => s.id === a.serviceId)
      if (!service) return
      map.set(service.name, (map.get(service.name) || 0) + a.totalPrice)
    })
  const serviceTotal = [...map.values()].reduce((s, v) => s + v, 0)
  return [...map.entries()].map(([name, value]) => ({
    name,
    value,
    percent: serviceTotal ? Math.round((value / serviceTotal) * 100) : 0,
  }))
}

export async function mockGetTopProducts(params = {}) {
  await delay()
  const db = getDb()
  const { from, to } = rangeFrom(params)
  const map = new Map()
  db.orders
    .filter((o) => inRange(o.createdAt, from, to) && o.status !== 'cancelled')
    .forEach((o) =>
      o.items.forEach((item) => {
        const entry = map.get(item.name) || { name: item.name, qty: 0, revenue: 0 }
        entry.qty += item.qty
        entry.revenue += item.price * item.qty
        map.set(item.name, entry)
      })
    )
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 5)
}

export async function mockGetPeakHours(params = {}) {
  await delay()
  const db = getDb()
  const { from, to } = rangeFrom(params)
  const buckets = new Map()
  db.appointments
    .filter((a) => inRange(a.startTime, from, to) && a.status !== 'cancelled')
    .forEach((a) => {
      const hour = dayjs(a.startTime).tz(TZ).format('HH:00')
      buckets.set(hour, (buckets.get(hour) || 0) + 1)
    })
  return [...buckets.entries()]
    .map(([hour, count]) => ({ hour, count }))
    .sort((a, b) => a.hour.localeCompare(b.hour))
}

export async function mockGetLowStock(params = {}) {
  await delay()
  const db = getDb()
  const threshold = Number(params.threshold) || 10
  return db.products
    .filter((p) => p.isActive && p.stock <= threshold)
    .map((p) => ({ id: p.id, name: p.name, stock: p.stock, price: p.price }))
    .sort((a, b) => a.stock - b.stock)
}

export async function mockGetRecentTransactions(params = {}) {
  await delay()
  const db = getDb()
  const rows = []
  db.orders.forEach((o) => {
    const user = db.users.find((u) => u.id === o.userId)
    rows.push({
      id: o.id,
      type: 'order',
      customer: user ? user.name : 'Khách lạ',
      amount: o.totalPrice,
      status: o.status,
      time: o.createdAt,
    })
  })
  db.appointments.forEach((a) => {
    const user = db.users.find((u) => u.id === a.userId)
    rows.push({
      id: a.id,
      type: 'appointment',
      customer: user ? user.name : 'Khách lạ',
      amount: a.totalPrice,
      status: a.status,
      time: a.startTime,
    })
  })
  rows.sort((a, b) => new Date(b.time) - new Date(a.time))
  return rows.slice(0, Number(params.limit) || 8)
}
