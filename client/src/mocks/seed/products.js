// Sinh 30 san pham mau
const BRANDS = ['PawCare', 'NutriMax', 'FreshPet', 'HappyPaw', 'PurePet']
const NAMES = [
  ['Thức ăn hạt cho chó vị thịt', 'cat-1', 'dog'],
  ['Thức ăn hạt cho chó vị gà', 'cat-1', 'dog'],
  ['Thức ăn hạt cho mèo hải sản', 'cat-1', 'cat'],
  ['Thức ăn hạt mèo giàu canxi', 'cat-1', 'cat'],
  ['Thức ăn hạt cho mèo con', 'cat-1', 'cat'],
  ['Cát vệ sinh hạt mịn cho mèo', 'cat-2', 'cat'],
  ['Cát vệ sinh gỗ tự nhiên', 'cat-2', 'cat'],
  ['Cát vệ sinh hút mùi cao cấp', 'cat-2', 'cat'],
  ['Cát vệ sinh cho mèo nhạy cảm', 'cat-2', 'cat'],
  ['Pate gà cho mèo mọi lứa tuổi', 'cat-3', 'cat'],
  ['Pate cá hồi cho mèo lưỡi', 'cat-3', 'cat'],
  ['Sữa tắm cho mèo con', 'cat-3', 'cat'],
  ['Sữa bột cho mèo mới sinh', 'cat-3', 'cat'],
  ['Pate bò cho chó lớn', 'cat-3', 'dog'],
  ['Bóng cao su chịu bền', 'cat-4', 'dog'],
  ['Cần gậy mèo có lông', 'cat-4', 'cat'],
  ['Bóng tennis cho chó', 'cat-4', 'dog'],
  ['Đồ chơi gặm xương', 'cat-4', 'dog'],
  ['Cào mèo hình cá', 'cat-4', 'cat'],
  ['Dây dắt chó có đèn led', 'cat-5', 'dog'],
  ['Đai yên thời trang cho chó', 'cat-5', 'dog'],
  ['Áo khoác cho chó mùa đông', 'cat-5', 'dog'],
  ['Giường nệm êm cho mèo', 'cat-5', 'cat'],
  ['Bình nước cho chó di động', 'cat-5', 'dog'],
  ['Dầu gội dịu cho chó nhạy cảm', 'cat-6', 'dog'],
  ['Khăn lau tai cho mèo', 'cat-6', 'cat'],
  ['Găng tay chải lông cho chó', 'cat-6', 'dog'],
  ['Bột hút mùi chuồng nuôi', 'cat-6', 'other'],
  ['Bàn chải đánh răng cho chó', 'cat-6', 'dog'],
]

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
  return NAMES.map(([name, categoryId, petType], index) => {
    const base = 45000 + index * 17000
    const hasSale = index % 4 === 0
    const outOfStock = index === 7 || index === 22
    const lowStock = index % 5 === 0 && !outOfStock
    const stock = outOfStock ? 0 : lowStock ? 4 + (index % 5) : 25 + index * 3
    const price = base + (index % 4) * 15000
    const salePrice = hasSale ? Math.round((price * 0.8) / 1000) * 1000 : null
    const label = name.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()
    return {
      id: `prd-${index + 1}`,
      name,
      slug: slugify(name),
      description: `${name} - sản phẩm chất lượng cao, được PawCare tuyển chọn từ các thương hiệu uy tín. Phù hợp cho mọi giống và lứa tuổi.`,
      categoryId,
      petType,
      brand: BRANDS[index % BRANDS.length],
      price,
      salePrice,
      stock,
      images: [
        { url: `https://placehold.co/600x600/teal/white?text=${label.slice(0, 18)}` },
        { url: `https://placehold.co/600x600/orange/white?text=${label.slice(0, 18)}-2` },
      ],
      isActive: index !== 9,
      isFeatured: index % 3 === 0,
    }
  })
}
