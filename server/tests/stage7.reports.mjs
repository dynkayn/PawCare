import { withServer } from '../src/utils/testClient.js'
import { disconnectDb } from '../src/config/db.js'

await withServer(async (req) => {
  const admin = await req('POST', '/auth/login', {
    body: { email: 'admin@pawcare.vn', password: 'admin123' },
  })
  const token = admin.data.token

  const summary = await req('GET', '/admin/reports/summary?preset=month', { token })
  console.log('summary:', summary.status, {
    totalRevenue: summary.data?.totalRevenue,
    appointmentsTotal: summary.data?.appointmentsTotal,
    ordersTotal: summary.data?.ordersTotal,
    cancelRate: summary.data?.cancelRate,
    comparison: summary.data?.comparison?.totalRevenue,
  })

  const revenue = await req('GET', '/admin/reports/revenue?preset=week', { token })
  console.log('revenue:', revenue.status, revenue.data?.length, 'ngay, vi du:', revenue.data?.[0])

  const byService = await req('GET', '/admin/reports/by-service?preset=month', { token })
  console.log('by-service:', byService.status, byService.data?.slice(0, 2))

  const topProducts = await req('GET', '/admin/reports/top-products?preset=month', { token })
  console.log('top-products:', topProducts.status, topProducts.data?.length, topProducts.data?.[0])

  const peak = await req('GET', '/admin/reports/peak-hours?preset=month', { token })
  console.log('peak-hours:', peak.status, peak.data?.slice(0, 3))

  const lowStock = await req('GET', '/admin/reports/low-stock?threshold=10', { token })
  console.log('low-stock:', lowStock.status, lowStock.data?.length, lowStock.data?.[0])

  const tx = await req('GET', '/admin/reports/transactions?limit=5', { token })
  console.log('transactions:', tx.status, tx.data?.length, tx.data?.[0])

  const users = await req('GET', '/admin/users?pageSize=5', { token })
  console.log('admin users:', users.status, users.data?.total, users.data?.items?.[0])

  const detail = await req('GET', `/admin/users/${users.data.items[0].id}`, { token })
  console.log(
    'chi tiet khach:',
    detail.status,
    detail.data?.name,
    'pets:',
    detail.data?.pets?.length,
    'appointments:',
    detail.data?.appointments?.length,
    'orders:',
    detail.data?.orders?.length
  )

  const customer = await req('POST', '/auth/login', {
    body: { email: 'anh@gmail.com', password: 'khach123' },
  })
  const forbidden = await req('GET', '/admin/reports/summary', { token: customer.data.token })
  console.log('customer goi report:', forbidden.status, forbidden.data?.message)

  const forbiddenUsers = await req('GET', '/admin/users', { token: customer.data.token })
  console.log('customer goi admin users:', forbiddenUsers.status)
})

await disconnectDb()
