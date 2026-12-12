import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import {
  sendMail,
  buildOrderMail,
  buildOrderStatusMail,
} from './mail.service.js'

const ORDER_FLOW = {
  pending: ['shipping', 'cancelled'],
  shipping: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

function serialize(order, extra = {}) {
  const o = typeof order.toObject === 'function' ? order.toObject() : order
  return {
    id: idOf(o),
    userId: String(o.userId),
    items: (o.items || []).map((i) => ({
      productId: String(i.productId),
      name: i.name,
      price: i.price,
      qty: i.qty,
    })),
    totalPrice: o.totalPrice,
    status: o.status,
    address: o.address,
    phone: o.phone,
    name: o.name,
    note: o.note || '',
    paymentStatus: o.paymentStatus,
    createdAt: new Date(o.createdAt).toISOString(),
    ...extra,
  }
}

// Tru kho ngay khi tao don; bao loi neu vuot ton kho
export async function createOrder(userId, payload) {
  const { name, phone, address, note = '', items } = payload
  if (!items || items.length === 0) throw ApiError.badRequest('Giỏ hàng đang trống')

  const snapshot = []
  for (const item of items) {
    // eslint-disable-next-line no-await-in-loop
    const product = await Product.findById(item.productId)
    if (!product) throw ApiError.notFound('Sản phẩm không tồn tại')
    if (product.stock < item.qty) {
      throw ApiError.conflict(
        `Sản phẩm "${product.name}" chỉ còn ${product.stock} sản phẩm trong kho`
      )
    }
    snapshot.push({
      productId: idOf(product),
      name: product.name,
      price: product.salePrice ?? product.price,
      qty: item.qty,
    })
  }

  // Tru kho
  for (const item of snapshot) {
    // eslint-disable-next-line no-await-in-loop
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: -item.qty } })
  }

  const totalPrice = snapshot.reduce((sum, i) => sum + i.price * i.qty, 0)
  const created = await Order.create({
    userId: String(userId),
    items: snapshot,
    totalPrice,
    status: 'pending',
    address,
    phone,
    name,
    note,
    paymentStatus: 'unpaid',
  })

  // Gui mail xac nhan don hang (fire-and-forget)
  void notifyOrderCreated({ userId, order: serialize(created) })

  return serialize(created)
}

async function notifyOrderCreated({ userId, order }) {
  try {
    const user = await User.findById(userId)
    if (!user?.email) return
    await sendMail({ to: user.email, ...buildOrderMail({ customerName: user.name, order }) })
  } catch (error) {
    console.error('[mail] Không gửi được mail xác nhận đơn hàng:', error.message)
  }
}

async function notifyOrderStatus({ order, status }) {
  try {
    const user = await User.findById(order.userId)
    if (!user?.email) return
    await sendMail({
      to: user.email,
      ...buildOrderStatusMail({ customerName: user.name, order: serialize(order), status }),
    })
  } catch (error) {
    console.error('[mail] Không gửi được mail cập nhật đơn hàng:', error.message)
  }
}

export async function listMyOrders(userId, { status, page = 1, pageSize = 20 }) {
  const match = { userId: String(userId) }
  if (status && status !== 'all') match.status = status
  const p = Math.max(1, Number(page) || 1)
  const size = Math.max(1, Number(pageSize) || 20)
  const [items, total] = await Promise.all([
    Order.find(match).sort({ createdAt: -1 }).skip((p - 1) * size).limit(size),
    Order.countDocuments(match),
  ])
  return { items: items.map((o) => serialize(o)), total, page: p, pageSize: size }
}

// Hoan kho cho cac item trong don
async function restock(order) {
  for (const item of order.items) {
    // eslint-disable-next-line no-await-in-loop
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.qty } })
  }
}

export async function cancelOrder(userId, id) {
  const order = await Order.findById(id)
  if (!order || String(order.userId) !== String(userId)) {
    throw ApiError.notFound('Không tìm thấy đơn hàng')
  }
  if (order.status !== 'pending') {
    throw ApiError.badRequest('Chỉ hủy được đơn hàng đang chờ xử lý')
  }
  order.status = 'cancelled'
  await restock(order)
  await order.save()
  return serialize(order)
}

export async function listOrders({ status, search, page = 1, pageSize = 10 } = {}) {
  const match = {}
  if (status && status !== 'all') match.status = status
  let orders = await Order.find(match).sort({ createdAt: -1 })

  const userIds = [...new Set(orders.map((o) => String(o.userId)))]
  const users = await User.find({ _id: { $in: userIds } })
  const userMap = new Map(users.map((u) => [idOf(u), u]))

  let enriched = orders.map((o) => {
    const user = userMap.get(String(o.userId))
    return serialize(o, { customerName: user ? user.name : 'Khách lạ' })
  })

  if (search) {
    const q = String(search).toLowerCase()
    enriched = enriched.filter(
      (o) => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)
    )
  }

  const p = Math.max(1, Number(page) || 1)
  const size = Math.max(1, Number(pageSize) || 10)
  return {
    items: enriched.slice((p - 1) * size, p * size),
    total: enriched.length,
    page: p,
    pageSize: size,
  }
}

export async function updateOrderStatus(id, { status }) {
  const order = await Order.findById(id)
  if (!order) throw ApiError.notFound('Không tìm thấy đơn hàng')
  const allowed = ORDER_FLOW[order.status] || []
  if (!allowed.includes(status)) {
    throw ApiError.badRequest(
      `Không thể chuyển trạng thái từ "${order.status}" sang "${status}"`
    )
  }
  if (status === 'cancelled') {
    await restock(order)
  }
  order.status = status
  if (status === 'completed') order.paymentStatus = 'paid'
  await order.save()

  void notifyOrderStatus({ order, status })

  return serialize(order)
}

export async function getOrderDetail(id, userId, isAdmin) {
  const order = await Order.findById(id)
  if (!order) throw ApiError.notFound('Không tìm thấy đơn hàng')
  if (!isAdmin && String(order.userId) !== String(userId)) {
    throw ApiError.notFound('Không tìm thấy đơn hàng')
  }
  const user = await User.findById(order.userId)
  return serialize(order, { customerName: user ? user.name : 'Khách lạ' })
}
