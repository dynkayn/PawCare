import { withServer } from '../src/utils/testClient.js'
import { disconnectDb } from '../src/config/db.js'

await withServer(async (req) => {
  const list = await req('GET', '/services?pageSize=50')
  console.log('services cong khai:', list.status, list.data?.total)

  const filtered = await req('GET', '/services?type=grooming')
  console.log('loc grooming:', filtered.status, filtered.data?.total)

  const settings = await req('GET', '/settings')
  console.log('settings:', settings.status, settings.data)

  const admin = await req('POST', '/auth/login', {
    body: { email: 'admin@pawcare.vn', password: 'admin123' },
  })
  const token = admin.data.token

  const overlap = await req('POST', '/services', {
    token,
    body: {
      name: 'Dịch vụ chồng lấn',
      type: 'grooming',
      description: 'Mô tả dịch vụ test đủ dài',
      duration: 60,
      priceTiers: [
        { minKg: 0, maxKg: 10, price: 100000 },
        { minKg: 5, maxKg: 20, price: 200000 },
      ],
    },
  })
  console.log('tier chong lan:', overlap.status, overlap.data?.message)

  const badTime = await req('PUT', '/settings', {
    token,
    body: { openTime: '21:00', closeTime: '20:00' },
  })
  console.log('gio mo > dong:', badTime.status, badTime.data?.message)

  const okTime = await req('PUT', '/settings', { token, body: { capacity: 5 } })
  console.log('cap nhat capacity:', okTime.status, okTime.data?.capacity)

  const toggle = await req('PATCH', '/services/srv-1/toggle', { token })
  console.log('toggle:', toggle.status, toggle.data?.isActive)
  const toggleBack = await req('PATCH', '/services/srv-1/toggle', { token })
  console.log('toggle lai:', toggleBack.status, toggleBack.data?.isActive)

  const hidden = await req('GET', '/services?includeHidden=true&pageSize=50')
  console.log('includeHidden:', hidden.status, hidden.data?.total)
})

await disconnectDb()
