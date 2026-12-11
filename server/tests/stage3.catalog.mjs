import { withServer } from '../src/utils/testClient.js'
import { disconnectDb } from '../src/config/db.js'

await withServer(async (req) => {
  const cats = await req('GET', '/categories')
  console.log('categories:', cats.status, cats.data?.length, cats.data?.[0])

  const bySlug = await req('GET', '/products?category=thuc-an&page=1&pageSize=5')
  console.log('loc slug thuc-an:', bySlug.status, bySlug.data?.total, bySlug.data?.pageSize)

  const asc = await req('GET', '/products?sort=price-asc&pageSize=3')
  console.log(
    'price-asc:',
    asc.status,
    asc.data?.items?.map((p) => p.salePrice ?? p.price)
  )

  const search = await req('GET', '/products?search=cat')
  console.log('search "cat" theo ten/brand:', search.status, search.data?.total)

  const priceRange = await req('GET', '/products?minPrice=100000&maxPrice=150000&pageSize=50')
  console.log(
    'khoang gia:',
    priceRange.status,
    priceRange.data?.items?.every((p) => {
      const v = p.salePrice ?? p.price
      return v >= 100000 && v <= 150000
    })
  )

  const slug = 'thuc-an-hat-cho-cho-vi-thit'
  const detail = await req('GET', `/products/${slug}`)
  console.log('chi tiet slug:', detail.status, detail.data?.name)

  const admin = await req('POST', '/auth/login', {
    body: { email: 'admin@pawcare.vn', password: 'admin123' },
  })
  const token = admin.data.token

  const created = await req('POST', '/products', {
    token,
    body: {
      name: 'Sản phẩm test',
      categoryId: 'cat-1',
      petType: 'dog',
      brand: 'PawCare',
      description: 'Mô tả sản phẩm test đủ dài',
      price: 100000,
      salePrice: 90000,
      stock: 5,
      images: [{ url: 'https://placehold.co/600x600' }],
    },
  })
  console.log('tao san pham:', created.status, created.data?.slug)

  const badSale = await req('POST', '/products', {
    token,
    body: {
      name: 'Sản phẩm sai giá',
      categoryId: 'cat-1',
      petType: 'dog',
      brand: 'PawCare',
      description: 'Mô tả sản phẩm test đủ dài',
      price: 100000,
      salePrice: 120000,
      stock: 5,
    },
  })
  console.log('salePrice > price:', badSale.status, badSale.data?.message)

  const dupCat = await req('POST', '/categories', { token, body: { name: 'Thức ăn hạt' } })
  console.log('danh muc trung:', dupCat.status, dupCat.data?.message)

  const delCat = await req('DELETE', '/categories/cat-1', { token })
  console.log('xoa danh muc con san pham:', delCat.status, delCat.data?.message)
})

await disconnectDb()
