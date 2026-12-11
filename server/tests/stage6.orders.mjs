import { withServer } from '../src/utils/testClient.js'
import { disconnectDb } from '../src/config/db.js'
import { Product } from '../src/models/Product.js'

await withServer(async (req) => {
  const login = await req('POST', '/auth/login', {
    body: { email: 'anh@gmail.com', password: 'khach123' },
  })
  const token = login.data.token

  const before = await Product.findById('prd-1')
  console.log('stock truoc:', before.stock)

  const order = await req('POST', '/orders', {
    token,
    body: {
      name: 'Trần Minh Anh',
      phone: '0902000001',
      address: '123 Nguyễn Văn Linh, Quận 5',
      items: [{ productId: 'prd-1', qty: 2 }],
    },
  })
  console.log('tao don:', order.status, order.data?.totalPrice, 'snapshot:', order.data?.items?.[0])

  const after = await Product.findById('prd-1')
  console.log('stock sau (phai giam 2):', after.stock)

  const tooMany = await req('POST', '/orders', {
    token,
    body: {
      name: 'Trần Minh Anh',
      phone: '0902000001',
      address: '123 Nguyễn Văn Linh, Quận 5',
      items: [{ productId: 'prd-8', qty: 99 }],
    },
  })
  console.log('vuot ton kho:', tooMany.status, tooMany.data?.message)

  const empty = await req('POST', '/orders', {
    token,
    body: { name: 'A', phone: '0902000001', address: '12345', items: [] },
  })
  console.log('gio trong:', empty.status, empty.data?.message)

  const myOrders = await req('GET', '/orders/me?pageSize=5', { token })
  console.log('don cua toi:', myOrders.status, myOrders.data?.total)

  const cancelled = await req('PUT', `/orders/${order.data.id}/cancel`, { token })
  console.log('huy don:', cancelled.status, cancelled.data?.status)
  const restored = await Product.findById('prd-1')
  console.log('stock sau khi huy (phai bang truoc):', restored.stock)

  const cancelTwice = await req('PUT', `/orders/${order.data.id}/cancel`, { token })
  console.log('huy lan 2:', cancelTwice.status, cancelTwice.data?.message)

  const admin = await req('POST', '/auth/login', {
    body: { email: 'admin@pawcare.vn', password: 'admin123' },
  })
  const adminToken = admin.data.token
  const adminList = await req('GET', '/orders?pageSize=3', { token: adminToken })
  console.log('admin list:', adminList.status, adminList.data?.total, adminList.data?.items?.[0]?.customerName)

  const search = await req('GET', '/orders?search=ord-1', { token: adminToken })
  console.log('search ma don:', search.status, search.data?.total)

  const second = await req('POST', '/orders', {
    token,
    body: {
      name: 'Trần Minh Anh',
      phone: '0902000001',
      address: '123 Nguyễn Văn Linh, Quận 5',
      items: [{ productId: 'prd-2', qty: 1 }],
    },
  })
  const badFlow = await req('PUT', `/orders/${second.data.id}/status`, {
    token: adminToken,
    body: { status: 'completed' },
  })
  console.log('pending -> completed:', badFlow.status, badFlow.data?.message)

  const ship = await req('PUT', `/orders/${second.data.id}/status`, {
    token: adminToken,
    body: { status: 'shipping' },
  })
  const done = await req('PUT', `/orders/${second.data.id}/status`, {
    token: adminToken,
    body: { status: 'completed' },
  })
  console.log('pending->shipping->completed:', ship.status, done.status, done.data?.paymentStatus)
})

await disconnectDb()
