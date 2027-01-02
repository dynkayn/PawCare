// 40 san pham mau lay tu danh muc pawiepethouse.com (xem catalog.js)
import { PRODUCT_CATALOG } from './catalog'

function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/Đ/gi, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function buildProducts() {
  return PRODUCT_CATALOG.map((item, index) => {
    const { price } = item
    const hasSale = item.stock == null && index % 4 === 0
    const outOfStock = index === 7 || index === 22
    const lowStock = index % 5 === 0 && !outOfStock
    const stock = outOfStock ? 0 : lowStock ? 4 + (index % 5) : 25 + index * 3
    const salePrice = hasSale ? Math.round((price * 0.9) / 1000) * 1000 : null
    return {
      id: `prd-${index + 1}`,
      name: item.name,
      slug: slugify(item.name),
      description: item.description,
      categoryId: item.categoryId,
      subcategory: item.subcategory || '',
      petType: item.petType,
      brand: item.brand,
      price,
      salePrice,
      stock: item.stock ?? stock,
      images: item.images.map((url) => ({ url })),
      isActive: index !== 9,
      isFeatured: index % 3 === 0,
    }
  })
}
