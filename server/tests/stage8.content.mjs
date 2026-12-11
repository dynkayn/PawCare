import { withServer } from '../src/utils/testClient.js'
import { disconnectDb } from '../src/config/db.js'

await withServer(async (req) => {
  const home = await req('GET', '/home-content')
  console.log('home:', home.status, home.data?.banners?.length, 'banner,', home.data?.galleryImages?.length, 'anh')

  const admin = await req('POST', '/auth/login', {
    body: { email: 'admin@pawcare.vn', password: 'admin123' },
  })
  const token = admin.data.token

  const updated = await req('PUT', '/home-content', {
    token,
    body: {
      featuredServicesTitle: 'Dịch vụ hot',
      galleryImages: ['https://placehold.co/800x600', '  ', 'https://placehold.co/800x601'],
      banners: [
        { title: 'Banner mới', image: 'https://placehold.co/1200x600', isActive: true },
      ],
      intro: { title: 'Về chúng tôi', description: 'Mô tả mới' },
    },
  })
  console.log('cap nhat home:', updated.status, {
    title: updated.data?.featuredServicesTitle,
    gallery: updated.data?.galleryImages?.length,
    bannerId: updated.data?.banners?.[0]?.id,
  })

  const customer = await req('POST', '/auth/login', {
    body: { email: 'anh@gmail.com', password: 'khach123' },
  })
  const forbidden = await req('PUT', '/home-content', {
    token: customer.data.token,
    body: { promoTitle: 'Hack' },
  })
  console.log('customer sua home:', forbidden.status)

  const chatPrice = await req('POST', '/chat', { body: { message: 'Bảng giá dịch vụ' } })
  console.log(
    'chat gia:',
    chatPrice.status,
    chatPrice.data?.blocks?.map((b) => b.type)
  )

  const chatHours = await req('POST', '/chat', { body: { message: 'Giờ mở cửa' } })
  console.log('chat gio:', chatHours.status, chatHours.data?.blocks?.[0]?.text)

  const chatBook = await req('POST', '/chat', { body: { message: 'Đặt lịch' } })
  console.log(
    'chat dat lich:',
    chatBook.status,
    chatBook.data?.blocks?.map((b) => b.type),
    'so slot:',
    chatBook.data?.blocks?.find((b) => b.type === 'slots')?.items?.length
  )

  const chatProducts = await req('POST', '/chat', { body: { message: 'Gợi ý sản phẩm' } })
  console.log('chat san pham:', chatProducts.status, chatProducts.data?.blocks?.[1]?.items?.length)

  const chatSick = await req('POST', '/chat', { body: { message: 'Chó nhà em bị sốt' } })
  console.log('chat benh:', chatSick.status, chatSick.data?.blocks?.length)

  const chatFallback = await req('POST', '/chat', { body: { message: 'xyz abc' } })
  console.log('chat fallback:', chatFallback.status, chatFallback.data?.blocks?.[0]?.text?.slice(0, 40))
  const action = await req('POST', '/chat', {
    body: { action: { name: 'select_slot', payload: { date: '2026-12-12', value: '09:00' } } },
  })
  console.log('chat action:', action.status, action.data?.blocks?.map((b) => b.type))
})

await disconnectDb()
