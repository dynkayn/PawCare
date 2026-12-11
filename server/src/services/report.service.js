import { Appointment } from '../models/Appointment.js'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { Service } from '../models/Service.js'
import { User } from '../models/User.js'
import { idOf } from '../utils/ids.js'
import { fromLocal, endOfLocalDay, todayLocal, toLocal } from '../utils/datetime.js'

// Khoang thoi gian theo preset, tinh bang gio VN
export function rangeFrom(params = {}) {
  const today = todayLocal()
  const now = new Date()
  let from
  let to = endOfLocalDay(today)

  const preset = params.preset || 'month'
  if (preset === 'today') {
    from = fromLocal(today, '00:00')
  } else if (preset === 'week') {
    const sixDaysAgo = toLocal(new Date(now.getTime() - 6 * 86400000)).dateKey
    from = fromLocal(sixDaysAgo, '00:00')
  } else if (preset === 'custom') {
    const fromKey = params.from || `${today.slice(0, 7)}-01`
    const toKey = params.to || today
    from = fromLocal(fromKey, '00:00')
    to = endOfLocalDay(toKey)
  } else {
    from = fromLocal(`${today.slice(0, 7)}-01`, '00:00')
  }
  return { from, to }
}

function previousRange(from, to) {
  const span = to.getTime() - from.getTime() + 1
  return { from: new Date(from.getTime() - span), to: new Date(from.getTime() - 1) }
}

function inRange(value, from, to) {
  const t = new Date(value).getTime()
  return t >= from.getTime() && t <= to.getTime()
}

async function loadRange({ from, to }) {
  const [appointments, orders, users] = await Promise.all([
    Appointment.find({ startTime: { $gte: from, $lte: to } }),
    Order.find({ createdAt: { $gte: from, $lte: to } }),
    User.find({ createdAt: { $gte: from, $lte: to } }),
  ])
  return { appointments, orders, users }
}

function buildSummary({ appointments, orders, users }) {
  const serviceRevenue = appointments
    .filter((a) => a.status !== 'cancelled')
    .reduce((sum, a) => sum + a.totalPrice, 0)
  const productRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalPrice, 0)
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
    newCustomers: users.length,
  }
}

export async function getSummary(params) {
  const range = rangeFrom(params)
  const prev = previousRange(range.from, range.to)
  const [currentData, prevData] = await Promise.all([loadRange(range), loadRange(prev)])
  const current = buildSummary(currentData)
  const previous = buildSummary(prevData)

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

// Doanh thu theo tung ngay trong khoang
export async function getRevenue(params) {
  const { from, to } = rangeFrom(params)
  const [appointments, orders] = await Promise.all([
    Appointment.find({ startTime: { $gte: from, $lte: to } }),
    Order.find({ createdAt: { $gte: from, $lte: to } }),
  ])

  const days = []
  let cursor = new Date(from.getTime())
  while (cursor.getTime() <= to.getTime()) {
    const key = toLocal(cursor).dateKey
    const dayEnd = new Date(cursor.getTime() + 86400000)
    const service = appointments
      .filter((a) => {
        const t = new Date(a.startTime).getTime()
        return t >= cursor.getTime() && t < dayEnd.getTime() && a.status !== 'cancelled'
      })
      .reduce((sum, a) => sum + a.totalPrice, 0)
    const product = orders
      .filter((o) => {
        const t = new Date(o.createdAt).getTime()
        return t >= cursor.getTime() && t < dayEnd.getTime() && o.status !== 'cancelled'
      })
      .reduce((sum, o) => sum + o.totalPrice, 0)
    const { day, month } = toLocal(cursor)
    days.push({
      date: key,
      label: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`,
      service,
      product,
    })
    cursor = dayEnd
  }
  return days
}

export async function getByService(params) {
  const { from, to } = rangeFrom(params)
  const appointments = await Appointment.find({
    startTime: { $gte: from, $lte: to },
    status: { $ne: 'cancelled' },
  })
  const services = await Service.find()
  const serviceMap = new Map(services.map((s) => [idOf(s), s.name]))

  const map = new Map()
  appointments.forEach((a) => {
    const name = serviceMap.get(String(a.serviceId))
    if (!name) return
    map.set(name, (map.get(name) || 0) + a.totalPrice)
  })
  const total = [...map.values()].reduce((s, v) => s + v, 0)
  return [...map.entries()].map(([name, value]) => ({
    name,
    value,
    percent: total ? Math.round((value / total) * 100) : 0,
  }))
}

export async function getTopProducts(params) {
  const { from, to } = rangeFrom(params)
  const orders = await Order.find({
    createdAt: { $gte: from, $lte: to },
    status: { $ne: 'cancelled' },
  })
  const map = new Map()
  orders.forEach((o) =>
    o.items.forEach((item) => {
      const entry = map.get(item.name) || { name: item.name, qty: 0, revenue: 0 }
      entry.qty += item.qty
      entry.revenue += item.price * item.qty
      map.set(item.name, entry)
    })
  )
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 5)
}

export async function getPeakHours(params) {
  const { from, to } = rangeFrom(params)
  const appointments = await Appointment.find({
    startTime: { $gte: from, $lte: to },
    status: { $ne: 'cancelled' },
  })
  const buckets = new Map()
  appointments.forEach((a) => {
    const hour = `${String(toLocal(a.startTime).hour).padStart(2, '0')}:00`
    buckets.set(hour, (buckets.get(hour) || 0) + 1)
  })
  return [...buckets.entries()]
    .map(([hour, count]) => ({ hour, count }))
    .sort((a, b) => a.hour.localeCompare(b.hour))
}

export async function getLowStock({ threshold } = {}) {
  const limit = Number(threshold) || 10
  const products = await Product.find({ isActive: true, stock: { $lte: limit } }).sort({ stock: 1 })
  return products.map((p) => ({
    id: idOf(p),
    name: p.name,
    stock: p.stock,
    price: p.price,
  }))
}

export async function getTransactions({ limit } = {}) {
  const [orders, appointments, users] = await Promise.all([
    Order.find().sort({ createdAt: -1 }).limit(50),
    Appointment.find().sort({ startTime: -1 }).limit(50),
    User.find(),
  ])
  const userMap = new Map(users.map((u) => [idOf(u), u.name]))
  const rows = [
    ...orders.map((o) => ({
      id: idOf(o),
      type: 'order',
      customer: userMap.get(String(o.userId)) || 'Khách lạ',
      amount: o.totalPrice,
      status: o.status,
      time: new Date(o.createdAt).toISOString(),
    })),
    ...appointments.map((a) => ({
      id: idOf(a),
      type: 'appointment',
      customer: userMap.get(String(a.userId)) || 'Khách lạ',
      amount: a.totalPrice,
      status: a.status,
      time: new Date(a.startTime).toISOString(),
    })),
  ]
  rows.sort((a, b) => new Date(b.time) - new Date(a.time))
  return rows.slice(0, Number(limit) || 8)
}
