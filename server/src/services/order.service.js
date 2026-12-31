import { toPage, toPageSize } from '../utils/paginate.js'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import { getSettings } from './settings.service.js'
import { vnIncludes } from '../utils/vnSearch.js'
import { removeCartItems } from './cart.service.js'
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
    paymentMethod: o.paymentMethod || 'cod',
    paymentStatus: o.paymentStatus,
    transferReportedAt: o.transferReportedAt ? new Date(o.transferReportedAt).toISOString() : null,
    paidAt: o.paidAt ? new Date(o.paidAt).toISOString() : null,
    createdAt: new Date(o.createdAt).toISOString(),
    ...extra,
  }
}

// Tru kho ngay khi tao don; bao loi neu vuot ton kho
export async function createOrder(userId, payload) {
  const { name, phone, address, note = '', items, paymentMethod = 'cod' } = payload
  if (!items || items.length === 0) throw ApiError.badRequest('Giỏ hàng đang trống')
  if (paymentMethod === 'bank_transfer' && !(await getSettings()).bankAccount) {
    throw ApiError.badRequest('Cửa hàng chưa nhận chuyển khoản, vui lòng chọn thanh toán khi nhận hàng')
  }

  // Gop cac dong trung san pham de khong lach duoc kiem tra ton kho
  const merged = new Map()
  for (const item of items) {
    const key = String(item.productId)
    merged.set(key, (merged.get(key) || 0) + item.qty)
  }

  const snapshot = []
  for (const [productId, qty] of merged) {
    // eslint-disable-next-line no-await-in-loop
    const product = await Product.findById(productId)
    if (!product || product.isActive === false) {
      throw ApiError.notFound('Sản phẩm không tồn tại hoặc đã ngừng bán')
    }
    if (product.stock < qty) {
      throw ApiError.conflict(
        `Sản phẩm "${product.name}" chỉ còn ${product.stock} sản phẩm trong kho`
      )
    }
    snapshot.push({
      productId: idOf(product),
      name: product.name,
      price: product.salePrice ?? product.price,
      qty,
    })
  }

  // Tru kho nguyen tu: chi tru khi con du hang (chong ban vuot khi nhieu nguoi dat cung luc).
  // Neu 1 san pham het hang giua chung thi hoan lai phan da tru.
  const reserved = []
  for (const item of snapshot) {
    // eslint-disable-next-line no-await-in-loop
    const result = await Product.updateOne(
      { _id: item.productId, stock: { $gte: item.qty }, isActive: { $ne: false } },
      { $inc: { stock: -item.qty } }
    )
    if (result.modifiedCount !== 1) {
      // eslint-disable-next-line no-await-in-loop
      await restock({ items: reserved })
      throw ApiError.conflict(`Sản phẩm "${item.name}" vừa hết hàng, vui lòng cập nhật giỏ hàng`)
    }
    reserved.push(item)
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
    paymentMethod,
    paymentStatus: 'unpaid',
  })

  // Bo san pham vua dat khoi gio. Don da tao xong nen loi o buoc nay khong duoc lam hong don.
  try {
    await removeCartItems(userId, snapshot.map((i) => i.productId))
  } catch (error) {
    console.error('[cart] Không dọn được giỏ hàng sau khi đặt:', error.message)
  }

  // Gui mail xac nhan don hang (fire-and-forget)
  void notifyOrderCreated({ userId, order: serialize(created) })

  return serialize(created)
}

async function notifyOrderCreated({ userId, order }) {
  try {
    const user = await User.findById(userId)
    if (!user?.email) return
    await sendMail({ to: user.email, ...buildOrderMail({ customerName: user.name, order, bank: await getSettings() }) })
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
  const p = toPage(page)
  const size = toPageSize(pageSize, 20)
  const [items, total] = await Promise.all([
    Order.find(match).sort({ createdAt: -1 }).skip((p - 1) * size).limit(size),
    Order.countDocuments(match),
  ])
  return { items: items.map((o) => serialize(o)), total, page: p, pageSize: size }
}

// Admin dan noi dung chuyen khoan ("PAWCARE ORD1A2B") vao o tim kiem la ra don
function matchesTransfer(id, search) {
  const code = String(search).toLowerCase().replace(/pawcare/g, '').replace(/[^a-z0-9]/g, '')
  return code.length >= 4 && id.toLowerCase().replace(/[^a-z0-9]/g, '').includes(code)
}

// Hoan kho cho cac item trong don
async function restock(order) {
  for (const item of order.items) {
    // eslint-disable-next-line no-await-in-loop
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.qty } })
  }
}

export async function cancelOrder(userId, id) {
  const existing = await Order.findById(id)
  if (!existing || String(existing.userId) !== String(userId)) {
    throw ApiError.notFound('Không tìm thấy đơn hàng')
  }
  // Da chuyen tien (hoac bao da chuyen) thi cua hang phai doi chieu, hoan tien roi moi huy
  const moneySent = (o) =>
    o.paymentMethod === 'bank_transfer' && (o.paymentStatus === 'paid' || o.transferReportedAt)
  const contactShop = 'Đơn đã chuyển khoản, vui lòng gọi cửa hàng để được hủy và hoàn tiền'
  if (existing.status === 'pending' && moneySent(existing)) throw ApiError.badRequest(contactShop)
  // Doi trang thai nguyen tu de bam huy 2 lan cung luc khong hoan kho 2 lan
  const order = await Order.findOneAndUpdate(
    {
      _id: id,
      status: 'pending',
      $or: [{ paymentMethod: { $ne: 'bank_transfer' } }, { paymentStatus: 'unpaid', transferReportedAt: null }],
    },
    { $set: { status: 'cancelled' } },
    { new: true }
  )
  if (!order) {
    throw ApiError.badRequest('Chỉ hủy được đơn hàng đang chờ xử lý')
  }
  await restock(order)
  return serialize(order)
}

// Khach bao da chuyen khoan. Chua tinh la da nhan tien; bam lai lan nua khong doi gi.
export async function reportTransfer(userId, id) {
  const order = await Order.findOne({ _id: id, userId: String(userId) })
  if (!order) throw ApiError.notFound('Không tìm thấy đơn hàng')
  if (order.paymentMethod !== 'bank_transfer') {
    throw ApiError.badRequest('Đơn hàng này thanh toán khi nhận hàng')
  }
  if (order.status === 'cancelled') throw ApiError.badRequest('Đơn hàng đã bị hủy')
  if (order.paymentStatus === 'paid' || order.transferReportedAt) return serialize(order)
  const updated = await Order.findOneAndUpdate(
    { _id: id, status: { $ne: 'cancelled' }, transferReportedAt: null },
    { $set: { transferReportedAt: new Date() } },
    { new: true }
  )
  return serialize(updated || (await Order.findById(id)))
}

// Admin da doi chieu va thay tien vao tai khoan
export async function confirmPayment(id) {
  const order = await Order.findOneAndUpdate(
    { _id: id, paymentMethod: 'bank_transfer', paymentStatus: 'unpaid', status: { $ne: 'cancelled' } },
    { $set: { paymentStatus: 'paid', paidAt: new Date() } },
    { new: true }
  )
  if (order) return serialize(order)
  const current = await Order.findById(id)
  if (!current) throw ApiError.notFound('Không tìm thấy đơn hàng')
  if (current.paymentMethod !== 'bank_transfer') throw ApiError.badRequest('Đơn hàng này thanh toán khi nhận hàng')
  if (current.paymentStatus === 'paid') throw ApiError.badRequest('Đơn hàng đã được xác nhận thanh toán')
  throw ApiError.badRequest('Đơn hàng đã bị hủy')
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
    enriched = enriched.filter(
      (o) => vnIncludes(o.id, search) || vnIncludes(o.customerName, search) || matchesTransfer(o.id, search)
    )
  }

  const p = toPage(page)
  const size = toPageSize(pageSize, 10)
  return {
    items: enriched.slice((p - 1) * size, p * size),
    total: enriched.length,
    page: p,
    pageSize: size,
  }
}

export async function updateOrderStatus(id, { status }) {
  const current = await Order.findById(id)
  if (!current) throw ApiError.notFound('Không tìm thấy đơn hàng')
  const allowed = ORDER_FLOW[current.status] || []
  if (!allowed.includes(status)) {
    throw ApiError.badRequest(
      `Không thể chuyển trạng thái từ "${current.status}" sang "${status}"`
    )
  }
  if (status === 'shipping' && current.paymentMethod === 'bank_transfer' && current.paymentStatus !== 'paid') {
    throw ApiError.badRequest('Đơn chuyển khoản chưa nhận được tiền, hãy bấm "Đã nhận tiền" trước khi giao')
  }
  // Chi cap nhat neu trang thai chua bi nguoi khac doi trong luc nay
  const update = { status }
  if (status === 'completed') {
    update.paymentStatus = 'paid'
    update.paidAt = current.paidAt || new Date()
  }
  const order = await Order.findOneAndUpdate(
    { _id: id, status: current.status },
    { $set: update },
    { new: true }
  )
  if (!order) {
    throw ApiError.conflict('Đơn hàng vừa được cập nhật bởi người khác, vui lòng tải lại')
  }
  if (status === 'cancelled') {
    await restock(order)
  }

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
