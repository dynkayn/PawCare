import { withServer } from '../src/utils/testClient.js'
import { disconnectDb } from '../src/config/db.js'

// Test tay giai doan 2: xac thuc
await withServer(async (req) => {
  const admin = await req('POST', '/auth/login', {
    body: { email: 'admin@pawcare.vn', password: 'admin123' },
  })
  console.log('admin login:', admin.status, admin.data?.user?.role)

  const customer = await req('POST', '/auth/login', {
    body: { email: 'anh@gmail.com', password: 'khach123' },
  })
  console.log('customer login:', customer.status, customer.data?.user?.name)

  const me = await req('GET', '/auth/me', { token: customer.data.token })
  console.log('me:', me.status, me.data?.email)

  const wrong = await req('POST', '/auth/login', {
    body: { email: 'anh@gmail.com', password: 'sai123' },
  })
  console.log('sai mat khau:', wrong.status, wrong.data?.message)

  const forbidden = await req('POST', '/admin/reset-sample-data', { token: customer.data.token })
  console.log('customer goi admin:', forbidden.status, forbidden.data?.message)
})

await disconnectDb()
