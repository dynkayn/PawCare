import { withServer } from '../src/utils/testClient.js'
import { disconnectDb } from '../src/config/db.js'
import { toLocal, fromLocal, todayLocal } from '../src/utils/datetime.js'

await withServer(async (req) => {
  const login = await req('POST', '/auth/login', {
    body: { email: 'anh@gmail.com', password: 'khach123' },
  })
  const token = login.data.token

  const pets = await req('GET', '/pets', { token })
  console.log('pets cua Anh:', pets.status, pets.data?.map((p) => `${p.name} ${p.weight}kg`))

  const badPet = await req('POST', '/pets', {
    token,
    body: { name: 'X', species: 'dog', breed: 'A', birthDate: '2020-01-01', weight: 0 },
  })
  console.log('can nang 0:', badPet.status, badPet.data?.message)

  const tomorrow = new Date(Date.now() + 86400000)
  const date = toLocal(tomorrow).dateKey
  const avail = await req('GET', `/appointments/availability?date=${date}&serviceId=srv-1`)
  console.log(
    'gio trong:',
    avail.status,
    avail.data?.length,
    avail.data?.slice(0, 3)
  )

  // Dat lich voi pet Milo 11.5kg -> tier 10-20 = 320000
  const startTime = fromLocal(date, '10:00').toISOString()
  const created = await req('POST', '/appointments', {
    token,
    body: { serviceId: 'srv-1', petId: 'pet-1', startTime, note: 'Test' },
  })
  console.log(
    'dat lich:',
    created.status,
    'id =',
    created.data?.id,
    'gia =',
    created.data?.totalPrice,
    '(Milo 11.5kg, tier 10-20 phai la 320000)'
  )

  const dup1 = await req('POST', '/appointments', {
    token,
    body: { serviceId: 'srv-1', petId: 'pet-1', startTime },
  })
  const dup2 = await req('POST', '/appointments', {
    token,
    body: { serviceId: 'srv-1', petId: 'pet-2', startTime },
  })
  const dup3 = await req('POST', '/appointments', {
    token,
    body: { serviceId: 'srv-1', petId: 'pet-3', startTime },
  })
  console.log('sau khi day capacity=3:', dup1.status, dup2.status, dup3.status, dup3.data?.message)

  const my = await req('GET', '/appointments/me?pageSize=5', { token })
  console.log('lich cua toi:', my.status, my.data?.total, my.data?.items?.[0]?.petName)

  const admin = await req('POST', '/auth/login', {
    body: { email: 'admin@pawcare.vn', password: 'admin123' },
  })
  const adminToken = admin.data.token
  const adminList = await req('GET', '/appointments?pageSize=3', { token: adminToken })
  console.log('admin list:', adminList.status, adminList.data?.total, adminList.data?.items?.[0]?.customerName)

  const search = await req('GET', '/appointments?search=Milo', { token: adminToken })
  console.log('search Milo:', search.status, search.data?.total)

  const byDate = await req('GET', `/appointments?date=${date}`, { token: adminToken })
  console.log('loc theo ngay:', byDate.status, byDate.data?.total)

  const badFlow = await req('PUT', `/appointments/${created.data.id}/status`, {
    token: adminToken,
    body: { status: 'completed' },
  })
  console.log('pending -> completed:', badFlow.status, badFlow.data?.message)

  const confirm = await req('PUT', `/appointments/${created.data.id}/status`, {
    token: adminToken,
    body: { status: 'confirmed' },
  })
  const complete = await req('PUT', `/appointments/${created.data.id}/status`, {
    token: adminToken,
    body: { status: 'completed' },
  })
  console.log(
    'pending->confirmed->completed:',
    confirm.status,
    complete.status,
    complete.data?.paymentStatus
  )

  // Huy lich khac (tao moi) de test quy tac 2 gio
  const other = await req('POST', '/appointments', {
    token,
    body: { serviceId: 'srv-1', petId: 'pet-1', startTime: fromLocal(date, '14:00').toISOString() },
  })
  const cancelled = await req('PUT', `/appointments/${other.data.id}/cancel`, { token })
  console.log('huy lich ngay mai:', cancelled.status, cancelled.data?.status)

  const cancelAgain = await req('PUT', `/appointments/${other.data.id}/cancel`, { token })
  console.log('huy lan 2:', cancelAgain.status, cancelAgain.data?.message)

  // Lich trong 30 phut nua -> khong duoc huy
  const soon = await req('POST', '/appointments', {
    token,
    body: {
      serviceId: 'srv-1',
      petId: 'pet-1',
      startTime: new Date(Date.now() + 30 * 60000).toISOString(),
    },
  })
  if (soon.data?.id) {
    const early = await req('PUT', `/appointments/${soon.data.id}/cancel`, { token })
    console.log('huy khi con 30 phut:', early.status, early.data?.message)
  }

  console.log('hom nay (VN):', todayLocal())
})

await disconnectDb()
