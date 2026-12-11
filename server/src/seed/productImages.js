// Anh san pham: moi anh duoc gan theo DUNG noi dung cua no.
// Nguon anh: pawiepethouse.com (dung cho hoc tap/demo noi bo).
// - food-royal-*  : hat Royal Canin
// - food-natural-*: hat Natural
// - food-zenith-* : hat Zenith
// - food-reflex-* : hat Reflex
// - litter-*      : cat ve sinh
// - pate-*        : pate / thuc an uot
// - thuoc (p1..p7): thuoc ve ran / tri ky sinh trung cho cho
// Nhung san pham khong co anh phu hop se dung minh hoa SVG co ghi ten.
export const PRODUCT_IMAGES = [
  ['/images/pawie/products/food-royal-1.jpg', '/images/pawie/products/food-royal-2.jpg'],
  ['/images/pawie/products/food-royal-3.jpg', '/images/pawie/products/food-royal-4.jpg'],
  ['/images/pawie/products/food-natural-1.jpg', '/images/pawie/products/food-natural-2.jpg'],
  ['/images/pawie/products/food-natural-3.jpg', '/images/pawie/products/food-natural-4.jpg'],
  ['/images/pawie/products/food-zenith-1.jpg', '/images/pawie/products/food-natural-5.jpg'],
  ['/images/pawie/products/litter-1.jpg', '/images/pawie/products/litter-2.jpg'],
  ['/images/pawie/products/litter-2.jpg', '/images/pawie/products/litter-3.jpg'],
  ['/images/pawie/products/litter-3.jpg', '/images/pawie/products/litter-1.jpg'],
  ['/images/pawie/products/litter-1.jpg', '/images/pawie/products/litter-3.jpg'],
  ['/images/pawie/products/pate-1.jpg', '/images/pawie/products/pate-2.jpg'],
  ['/images/pawie/products/pate-2.jpg', '/images/pawie/products/pate-3.jpg'],
  ['/images/pawie/illustrations/sua-tam-cho-meo-con.svg'],
  ['/images/pawie/illustrations/sua-bot-cho-meo-moi-sinh.svg'],
  ['/images/pawie/products/pate-3.jpg', '/images/pawie/products/pate-4.jpg'],
  ['/images/pawie/illustrations/bong-cao-su-chiu-ben.svg'],
  ['/images/pawie/illustrations/can-gay-meo-co-long.svg'],
  ['/images/pawie/illustrations/bong-tennis-cho-cho.svg'],
  ['/images/pawie/illustrations/do-choi-gam-xuong.svg'],
  ['/images/pawie/illustrations/cao-meo-hinh-ca.svg'],
  ['/images/pawie/illustrations/day-dat-cho-co-den-led.svg'],
  ['/images/pawie/illustrations/dai-yen-thoi-trang-cho-cho.svg'],
  ['/images/pawie/illustrations/ao-khoac-cho-cho-mua-dong.svg'],
  ['/images/pawie/illustrations/giuong-nem-em-cho-meo.svg'],
  ['/images/pawie/illustrations/binh-nuoc-cho-cho-di-dong.svg'],
  ['/images/pawie/illustrations/dau-goi-diu-cho-cho-nhay-cam.svg'],
  ['/images/pawie/illustrations/khan-lau-tai-cho-meo.svg'],
  ['/images/pawie/illustrations/gang-tay-chai-long-cho-cho.svg'],
  ['/images/pawie/illustrations/bot-hut-mui-chuong-nuoi.svg'],
  ['/images/pawie/illustrations/ban-chai-danh-rang-cho-cho.svg'],
  ['/images/pawie/products/food-reflex-1.jpg', '/images/pawie/products/food-reflex-2.jpg'],
]

// Nhan ngan gon de ve minh hoa
export const PRODUCT_ILLUSTRATION_LABELS = {
  'sua-tam-cho-meo-con': ['Sữa tắm', 'cho mèo con', 'Vệ sinh'],
  'sua-bot-cho-meo-moi-sinh': ['Sữa bột', 'cho mèo mới sinh', 'Dinh dưỡng'],
  'bong-cao-su-chiu-ben': ['Bóng cao su', 'chịu bền', 'Đồ chơi'],
  'can-gay-meo-co-long': ['Cần gậy mèo', 'có lông', 'Đồ chơi'],
  'bong-tennis-cho-cho': ['Bóng tennis', 'cho chó', 'Đồ chơi'],
  'do-choi-gam-xuong': ['Đồ chơi', 'gặm xương', 'Đồ chơi'],
  'cao-meo-hinh-ca': ['Cào mèo', 'hình cá', 'Đồ chơi'],
  'day-dat-cho-co-den-led': ['Dây dắt chó', 'có đèn LED', 'Phụ kiện'],
  'dai-yen-thoi-trang-cho-cho': ['Đai yên', 'thời trang cho chó', 'Phụ kiện'],
  'ao-khoac-cho-cho-mua-dong': ['Áo khoác', 'cho chó mùa đông', 'Phụ kiện'],
  'giuong-nem-em-cho-meo': ['Giường nệm êm', 'cho mèo', 'Phụ kiện'],
  'binh-nuoc-cho-cho-di-dong': ['Bình nước', 'cho chó di động', 'Phụ kiện'],
  'dau-goi-diu-cho-cho-nhay-cam': ['Dầu gội dịu', 'cho chó nhạy cảm', 'Vệ sinh'],
  'khan-lau-tai-cho-meo': ['Khăn lau tai', 'cho mèo', 'Vệ sinh'],
  'gang-tay-chai-long-cho-cho': ['Găng tay', 'chải lông cho chó', 'Vệ sinh'],
  'bot-hut-mui-chuong-nuoi': ['Bột hút mùi', 'chuồng nuôi', 'Vệ sinh'],
  'ban-chai-danh-rang-cho-cho': ['Bàn chải', 'đánh răng cho chó', 'Vệ sinh'],
}
