import { getDb, saveDb } from './db'
import { delay, fail, paginate, uid } from './helpers'

function sessionUserId() {
  try {
    const raw = window.localStorage.getItem('pawcare.session.v1')
    return raw ? JSON.parse(raw).userId : null
  } catch {
    return null
  }
}

export async function mockCreateOrder(payload) {
  await delay()
  const db = getDb()
  const items = (payload.items || []).map((item) => {
    const product = db.products.find((p) => p.id === item.productId)
    if (!product) fail('Sản phẩm không tồn tại', 404)
    if (item.qty > product.stock) {
      fail(`Sản phẩm "${product.name}" chỉ còn ${product.stock} sản phẩm trong kho`, 409)
    }
    return {
      productId: product.id,
      name: product.name,
      price: product.salePrice != null ? product.salePrice : product.price,
      qty: item.qty,
    }
  })
  if (!items.length) fail('Giỏ hàng đang trống', 400)
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  items.forEach((item) => {
    const product = db.products.find((p) => p.id === item.productId)
    product.stock -= item.qty
  })
  const order = {
    id: uid('ord'),
    userId: sessionUserId(),
    items,
    totalPrice,
    status: 'pending',
    address: payload.address,
    phone: payload.phone,
    name: payload.name,
    note: payload.note || '',
    paymentStatus: 'unpaid',
    createdAt: new Date().toISOString(),
  }
  db.orders.push(order)
  saveDb()
  return order
}

export async function mockGetMyOrders(params = {}) {
  await delay()
  const db = getDb()
  const userId = sessionUserId()
  let items = db.orders.filter((o) => o.userId === userId)
  if (params.status && params.status !== 'all') {
    items = items.filter((o) => o.status === params.status)
  }
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return paginate(items, params.page || 1, params.pageSize || 20)
}

export async function mockGetOrderById(id) {
  await delay()
  const db = getDb()
  const order = db.orders.find((o) => o.id === id)
  if (!order) fail('Không tìm thấy đơn hàng', 404)
  if (order.userId !== sessionUserId()) fail('Không tìm thấy đơn hàng', 404)
  const user = db.users.find((u) => u.id === order.userId)
  return { ...order, customerName: user ? user.name : 'Khách lạ' }
}

export async function mockCancelOrder(id) {
  await delay()
  const db = getDb()
  const order = db.orders.find((o) => o.id === id)
  if (!order) fail('Không tìm thấy đơn hàng', 404)
  if (order.status !== 'pending') fail('Chỉ hủy được đơn hàng đang chờ xử lý', 400)
  order.status = 'cancelled'
  order.items.forEach((item) => {
    const product = db.products.find((p) => p.id === item.productId)
    if (product) product.stock += item.qty
  })
  saveDb()
  return order
}

export async function mockGetOrders(params = {}) {
  await delay()
  const db = getDb()
  let items = [...db.orders]
  if (params.status && params.status !== 'all') {
    items = items.filter((o) => o.status === params.status)
  }
  if (params.search) {
    const q = params.search.toLowerCase()
    items = items.filter((o) => {
      const user = db.users.find((u) => u.id === o.userId)
      return (
        o.id.toLowerCase().includes(q) || (user && user.name.toLowerCase().includes(q))
      )
    })
  }
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return paginate(items, params.page || 1, params.pageSize || 10)
}

export async function mockUpdateOrderStatus(id, payload) {
  await delay()
  const db = getDb()
  const order = db.orders.find((o) => o.id === id)
  if (!order) fail('Không tìm thấy đơn hàng', 404)
  const flow = {
    pending: ['shipping', 'cancelled'],
    shipping: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
  }
  const next = payload.status
  if (!flow[order.status].includes(next)) {
    fail(`Không thể chuyển trạng thái từ "${order.status}" sang "${next}"`, 400)
  }
  order.status = next
  if (next === 'completed') order.paymentStatus = 'paid'
  if (next === 'cancelled') {
    order.items.forEach((item) => {
      const product = db.products.find((p) => p.id === item.productId)
      if (product) product.stock += item.qty
    })
  }
  saveDb()
  return order
}
