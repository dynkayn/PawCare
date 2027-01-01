// Sinh minh hoa SVG cho cac san pham chua co anh phu hop.
// Moi SVG ghi dung ten san pham de khong bi nham lan.
import fs from 'node:fs'
import path from 'node:path'

const outDir = 'client/public/images/pawcare/illustrations'
fs.mkdirSync(outDir, { recursive: true })

const ITEMS = {
  'sua-tam-cho-meo-con': { line1: 'Sữa tắm', line2: 'cho mèo con', tag: 'Vệ sinh', icon: 'drop', color: '#0D9488' },
  'sua-bot-cho-meo-moi-sinh': { line1: 'Sữa bột', line2: 'cho mèo mới sinh', tag: 'Dinh dưỡng', icon: 'milk', color: '#F59E0B' },
  'bong-cao-su-chiu-ben': { line1: 'Bóng cao su', line2: 'chịu bền', tag: 'Đồ chơi', icon: 'ball', color: '#EA580C' },
  'can-gay-meo-co-long': { line1: 'Cần gậy mèo', line2: 'có lông', tag: 'Đồ chơi', icon: 'wand', color: '#7C3AED' },
  'bong-tennis-cho-cho': { line1: 'Bóng tennis', line2: 'cho chó', tag: 'Đồ chơi', icon: 'ball', color: '#65A30D' },
  'do-choi-gam-xuong': { line1: 'Đồ chơi', line2: 'gặm xương', tag: 'Đồ chơi', icon: 'bone', color: '#B45309' },
  'cao-meo-hinh-ca': { line1: 'Cào mèo', line2: 'hình cá', tag: 'Đồ chơi', icon: 'fish', color: '#0EA5E9' },
  'day-dat-cho-co-den-led': { line1: 'Dây dắt chó', line2: 'có đèn LED', tag: 'Phụ kiện', icon: 'leash', color: '#DC2626' },
  'dai-yen-thoi-trang-cho-cho': { line1: 'Đai yên', line2: 'thời trang cho chó', tag: 'Phụ kiện', icon: 'collar', color: '#DB2777' },
  'ao-khoac-cho-cho-mua-dong': { line1: 'Áo khoác', line2: 'cho chó mùa đông', tag: 'Phụ kiện', icon: 'shirt', color: '#2563EB' },
  'giuong-nem-em-cho-meo': { line1: 'Giường nệm êm', line2: 'cho mèo', tag: 'Phụ kiện', icon: 'bed', color: '#8B5CF6' },
  'binh-nuoc-cho-cho-di-dong': { line1: 'Bình nước', line2: 'cho chó di động', tag: 'Phụ kiện', icon: 'bottle', color: '#0891B2' },
  'dau-goi-diu-cho-cho-nhay-cam': { line1: 'Dầu gội dịu', line2: 'cho chó nhạy cảm', tag: 'Vệ sinh', icon: 'drop', color: '#16A34A' },
  'khan-lau-tai-cho-meo': { line1: 'Khăn lau tai', line2: 'cho mèo', tag: 'Vệ sinh', icon: 'towel', color: '#0D9488' },
  'gang-tay-chai-long-cho-cho': { line1: 'Găng tay', line2: 'chải lông cho chó', tag: 'Vệ sinh', icon: 'glove', color: '#CA8A04' },
  'bot-hut-mui-chuong-nuoi': { line1: 'Bột hút mùi', line2: 'chuồng nuôi', tag: 'Vệ sinh', icon: 'powder', color: '#78716C' },
  'ban-chai-danh-rang-cho-cho': { line1: 'Bàn chải', line2: 'đánh răng cho chó', tag: 'Vệ sinh', icon: 'brush', color: '#0284C7' },
}

const ICONS = {
  ball: '<circle cx="300" cy="170" r="58" fill="#fff" opacity=".92"/><path d="M255 130q45 40 90 0M255 210q45-40 90 0" stroke="COL" stroke-width="9" fill="none" stroke-linecap="round"/>',
  bone: '<g fill="#fff" opacity=".92"><rect x="250" y="160" width="100" height="22" rx="10"/><circle cx="250" cy="152" r="17"/><circle cx="250" cy="190" r="17"/><circle cx="350" cy="152" r="17"/><circle cx="350" cy="190" r="17"/></g>',
  fish: '<path d="M250 170q45-42 92 0-47 42-92 0z" fill="#fff" opacity=".92"/><path d="M342 170l26-20v40z" fill="#fff" opacity=".92"/><circle cx="275" cy="163" r="6" fill="COL"/>',
  wand: '<path d="M256 226l72-78" stroke="#fff" stroke-width="10" stroke-linecap="round"/><g fill="#fff" opacity=".9"><circle cx="336" cy="132" r="14"/><circle cx="352" cy="160" r="10"/><circle cx="318" cy="112" r="9"/></g>',
  leash: '<path d="M250 132h100" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M300 132q-40 60 0 108" stroke="#fff" stroke-width="10" fill="none"/><circle cx="300" cy="244" r="16" fill="#fff"/>',
  collar: '<path d="M244 150q56 56 112 0" stroke="#fff" stroke-width="18" fill="none"/><circle cx="300" cy="196" r="16" fill="#FFD54A"/>',
  shirt: '<path d="M270 120l30 18 30-18 28 24-16 22v66h-84v-66l-16-22z" fill="#fff" opacity=".92"/>',
  bed: '<ellipse cx="300" cy="196" rx="86" ry="34" fill="#fff" opacity=".92"/><path d="M214 196v-40q86-52 172 0v40" fill="#fff" opacity=".75"/>',
  bottle: '<rect x="282" y="120" width="36" height="96" rx="16" fill="#fff" opacity=".92"/><rect x="292" y="106" width="16" height="18" rx="6" fill="#fff"/><path d="M318 140h26v40h-26" stroke="#fff" stroke-width="9" fill="none"/>',
  drop: '<path d="M300 106q46 60 46 88a46 46 0 0 1-92 0q0-28 46-88z" fill="#fff" opacity=".92"/>',
  milk: '<path d="M268 116h64l-8 26v78h-48v-78z" fill="#fff" opacity=".92"/>',
  towel: '<rect x="246" y="128" width="108" height="82" rx="12" fill="#fff" opacity=".92"/><path d="M246 168h108" stroke="COL" stroke-width="7"/>',
  glove: '<path d="M266 232v-66q0-14 12-14t12 14v-28q0-14 12-14t12 14v22q0-14 12-14t12 14v20q0-12 11-12t11 12v52z" fill="#fff" opacity=".92"/>',
  powder: '<path d="M262 128h76l-10 22v84h-56v-84z" fill="#fff" opacity=".92"/><circle cx="286" cy="110" r="7" fill="#fff"/><circle cx="306" cy="104" r="6" fill="#fff"/><circle cx="320" cy="114" r="5" fill="#fff"/>',
  brush: '<rect x="286" y="122" width="28" height="110" rx="12" fill="#fff" opacity=".92"/><g fill="#fff"><circle cx="292" cy="118" r="6"/><circle cx="302" cy="112" r="6"/><circle cx="310" cy="118" r="6"/></g>',
}

// node scripts/gen-product-illustrations.mjs [slug ...]  -> chi sinh cac slug duoc liet ke
const only = process.argv.slice(2)
for (const [slug, item] of Object.entries(ITEMS)) {
  if (only.length && !only.includes(slug)) continue
  const icon = (ICONS[item.icon] || ICONS.ball).replaceAll('COL', item.color)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600" role="img" aria-label="${item.line1} ${item.line2}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${item.color}"/>
      <stop offset="1" stop-color="${item.color}" stop-opacity=".62"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#g)"/>
  <circle cx="300" cy="170" r="118" fill="#fff" opacity=".12"/>
  <g>${icon}</g>
  <text x="300" y="360" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="17" letter-spacing="3" fill="#fff" opacity=".85">${item.tag.toUpperCase()}</text>
  <text x="300" y="418" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="42" font-weight="700" fill="#fff">${item.line1}</text>
  <text x="300" y="468" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="600" fill="#fff" opacity=".94">${item.line2}</text>
  <text x="300" y="530" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="20" letter-spacing="2" fill="#fff" opacity=".7">PAWCARE</text>
</svg>
`
  fs.writeFileSync(path.join(outDir, `${slug}.svg`), svg)
}

console.log('created', Object.keys(ITEMS).length, 'illustrations in', outDir)
