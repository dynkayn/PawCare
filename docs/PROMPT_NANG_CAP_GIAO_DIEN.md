# PROMPT: Nâng cấp giao diện PawCare — Đẹp hơn, Hiện đại hơn, Nhiều màu sắc hơn

> **Cách dùng:** Copy toàn bộ file này gửi cho agent.
> Mục 1–3 là bối cảnh & nguyên tắc; mục 4 trở đi là yêu cầu thực thi.

---

## 1. Bối cảnh dự án

**PawCare** — website chăm sóc thú cưng (đồ án môn Công nghệ phần mềm), gồm 2 phần:

- `client/` — React 18 + Vite 6 + Tailwind CSS 3.4 + React Router 6
- `server/` — Node/Express + MongoDB (API đã hoàn thiện)

**Phạm vi lần này: CHỈ nâng cấp giao diện frontend.** Không đổi API, không đổi schema, không đổi logic nghiệp vụ, không đổi route.

### Stack hiện có (không thêm thư viện UI nặng)

```
react 18.3.1 · vite 6 · tailwindcss 3.4.17 · react-router-dom 6.28
lucide-react (icon) · swiper 14 (slider) · recharts 3 (biểu đồ)
react-hook-form + zod (form) · react-hot-toast · dayjs · leaflet
```

Được phép thêm: `framer-motion` (animation), `clsx` + `tailwind-merge` (ghép class), plugin `@tailwindcss/typography`.
**Không** thêm Ant Design / MUI / Bootstrap — sẽ phá vỡ hệ thống hiện tại.

### Cấu trúc file quan trọng

```
client/
├─ tailwind.config.js              ← design token (màu, font, shadow, animation)
├─ src/index.css                   ← @layer base/components
├─ src/components/
│  ├─ ui/            Button, Input, Select, Modal, Badge, Skeleton, ImageUploader...
│  ├─ common/        Header, Footer, SectionTitle, ContactBar, MobileMenu
│  ├─ home/          HeroSlider, FeaturedServices, GalleryGrid, FeaturedProducts,
│  │                 PromoAndReviews, CoreValues, PricingCard, QuickContact
│  ├─ products/      ProductCard, CartDrawer, CategoryMenu
│  ├─ services/      ServiceCard
│  ├─ booking/       ...
│  └─ chat/          ChatWidget
├─ src/layouts/      PublicLayout, AuthLayout, AdminLayout
└─ src/pages/
   ├─ public/        HomePage, ServicesPage, ServiceDetailPage, ProductsPage,
   │                 ProductDetailPage, CartPage, NewsPage, ContactPage,
   │                 LoginPage, RegisterPage, NotFoundPage, ForbiddenPage
   ├─ customer/      BookingPage, MyPetsPage, MyAppointmentsPage, MyOrdersPage,
   │                 OrderDetailPage, CheckoutPage, ProfilePage
   └─ admin/         AdminDashboardPage, AdminProductsPage, AdminServicesPage,
                     AdminOrdersPage, AdminAppointmentsPage, AdminCustomersPage,
                     AdminCategoriesPage, AdminSettingsPage, AdminHomeContentPage
```

### Hiện trạng thiết kế (những gì đang *chưa* đẹp)

| Vấn đề | Chi tiết |
|---|---|
| Bảng màu nghèo | `primary` = cam `#F97316`, `secondary` = teal `#0D9488`, còn lại là `neutral-*`. Thiếu accent, thiếu chiều sâu. |
| Phẳng, ít tương phản | Card toàn trắng, border `neutral-200`, shadow rất nhẹ. Các section nối nhau bằng nền trắng/`neutral-50` na ná nhau. |
| Typography yếu | `h2` chỉ `text-xl md:text-2xl`, thiếu phân cấp thị giác, heading không có điểm nhấn. |
| `SectionTitle` đơn điệu | Chỉ có title + subtitle, không có eyebrow label, không đường kẻ trang trí. |
| `Button` phẳng | 5 variant phẳng, không gradient, không micro-interaction, không icon animation. |
| `HeroSlider` cơ bản | Ảnh + lớp phủ `from-neutral-900/60`, chữ trắng, 2 nút. Không có yếu tố tạo điểm nhấn. |
| Thiếu chiều sâu không gian | Không có blob/gradient mesh, không glassmorphism, không section nền màu. |
| Animation tối giản | Chỉ có `fade-in` và `typing-bounce`, không scroll reveal, không stagger. |
| Khoảng trắng đơn điệu | `py-12 md:py-16` cho mọi section → nhịp điệu trang đều đều. |
| Trang admin khô khan | Bảng dữ liệu mặc định, thiếu card KPI có màu, thiếu empty state đẹp. |

---

## 2. Mục tiêu

1. **Đẹp hơn** — có cá tính thương hiệu, nhìn là nhận ra PawCare, không giống template Tailwind mặc định.
2. **Hiện đại hơn** — bo góc mềm, gradient tinh tế, glassmorphism có kiểm soát, micro-interaction, scroll reveal.
3. **Nhiều màu sắc hơn** — thêm hệ accent phong phú (mint, lilac, coral, honey, sky), dùng theo *ngữ nghĩa* chứ không rải rác.
4. **Giữ nguyên chức năng** — mọi luồng đặt lịch, mua hàng, quản trị hoạt động y như cũ.
5. **Không hồi quy** — `npm run build` pass, lint 0 error, responsive 320px→1920px.

---

## 3. Nguyên tắc thiết kế (bắt buộc tuân thủ)

### 3.1 Bảng màu mới — mở rộng thành hệ thống

Giữ cam làm **màu thương hiệu chính** (nhận diện đã có), mở rộng thành bảng màu đầy đủ + accent.

```js
// tailwind.config.js → theme.extend.colors
colors: {
  // Màu thương hiệu: san hô cam (ấm, thân thiện với thú cưng)
  brand: {
    50:  '#FFF4ED', 100: '#FFE6D5', 200: '#FFC9AB', 300: '#FFA375',
    400: '#FF7A3D', 500: '#FF5C1A', 600: '#F03D00', 700: '#C72D02',
    800: '#9E260B', 900: '#7F230D',
  },
  // Accent 1: mint tươi (dịch vụ, thành công, sức khỏe)
  mint: {
    50: '#ECFDF7', 100: '#D1FAEC', 200: '#A7F3DA', 300: '#6EE7BF',
    400: '#34D3A3', 500: '#10B981', 600: '#059666', 700: '#047852',
    800: '#065F42', 900: '#064E37',
  },
  // Accent 2: tím lavender (đặt lịch, gói cao cấp, admin)
  lilac: {
    50: '#F5F3FF', 100: '#EDE9FE', 200: '#DDD6FE', 300: '#C4B5FD',
    400: '#A78BFA', 500: '#8B5CF6', 600: '#7C3AED', 700: '#6D28D9',
    800: '#5B21B6', 900: '#4C1D95',
  },
  // Accent 3: hồng san hô (khuyến mãi, yêu thích, đánh giá)
  coral: {
    50: '#FFF1F2', 100: '#FFE4E6', 200: '#FECDD3', 300: '#FDA4AF',
    400: '#FB7185', 500: '#F43F5E', 600: '#E11D48', 700: '#BE123C',
    800: '#9F1239', 900: '#881337',
  },
  // Accent 4: vàng mật ong (badge nổi bật, sao, cảnh báo)
  honey: {
    50: '#FFFBEB', 100: '#FEF3C7', 200: '#FDE68A', 300: '#FCD34D',
    400: '#FBBF24', 500: '#F59E0B', 600: '#D97706', 700: '#B45309',
    800: '#92400E', 900: '#78350F',
  },
  // Accent 5: xanh mây (link phụ, tooltip, thông tin)
  sky: {
    50: '#F0F9FF', 100: '#E0F2FE', 200: '#BAE6FD', 300: '#7DD3FC',
    400: '#38BDF8', 500: '#0EA5E9', 600: '#0284C7', 700: '#0369A1',
    800: '#075985', 900: '#0C4A6E',
  },
  // Nền & chữ: tông ấm (stone) thay neutral lạnh cho thân thiện hơn
  ink: {
    50: '#FAFAF9', 100: '#F5F5F4', 200: '#E7E5E4', 300: '#D6D3D1',
    400: '#A8A29E', 500: '#78716C', 600: '#57534E', 700: '#44403C',
    800: '#292524', 900: '#1C1917', 950: '#0C0A09',
  },
}
```

**Quy tắc dùng màu (quan trọng — tránh "rối mắt"):**

- `brand` → mọi CTA chính, giá tiền, nav active, logo. **Một trang không quá 3 khối `brand`.**
- `mint` → dịch vụ, trạng thái hoàn thành, yếu tố sức khỏe.
- `lilac` → luồng đặt lịch, gói cao cấp, accent trang admin.
- `coral` → khuyến mãi, giảm giá, nút "yêu thích", đánh giá.
- `honey` → badge nổi bật, sao, cảnh báo tồn kho thấp.
- `sky` → link phụ, tooltip, thông tin trung tính.
- Fallback `ink` cho toàn bộ chữ/nền/border thay `neutral`.

> **Bắt buộc:** thay toàn bộ `neutral-*` bằng `ink-*` trên cả codebase (có kiểm soát, không đổi class của thư viện ngoài).

### 3.2 Typography — phân cấp rõ

```js
fontFamily: {
  sans: ['"Plus Jakarta Sans"', '"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
  display: ['"Plus Jakarta Sans"', '"Be Vietnam Pro"', 'sans-serif'],
}
fontSize: {
  'display-xl': ['4.5rem', { lineHeight: '1.05', letterSpacing: '-0.03em',  fontWeight: '800' }],
  'display-lg': ['3.5rem', { lineHeight: '1.1',  letterSpacing: '-0.025em', fontWeight: '800' }],
  'display-md': ['2.5rem', { lineHeight: '1.15', letterSpacing: '-0.02em',  fontWeight: '700' }],
  'display-sm': ['2rem',   { lineHeight: '1.2',  letterSpacing: '-0.015em', fontWeight: '700' }],
}
```

- Heading dùng `font-display` + `tracking-tight`.
- Body tối thiểu `text-[15px]` / `leading-relaxed` — **không dùng chữ 12px cho nội dung chính**.
- Eyebrow label: `text-xs font-bold uppercase tracking-[0.18em] text-brand-600`.
- Câu dẫn: `text-lg text-ink-600 leading-relaxed`.

### 3.3 Hình khối, đổ bóng, chuyển động

```js
borderRadius: { '4xl': '2rem', '5xl': '2.5rem' }
boxShadow: {
  soft:  '0 2px 8px -2px rgb(28 25 23 / 0.06), 0 4px 16px -4px rgb(28 25 23 / 0.06)',
  card:  '0 4px 16px -4px rgb(28 25 23 / 0.08), 0 2px 6px -2px rgb(28 25 23 / 0.05)',
  lift:  '0 12px 32px -8px rgb(28 25 23 / 0.14), 0 4px 12px -4px rgb(28 25 23 / 0.08)',
  glow:  '0 8px 32px -6px rgb(255 92 26 / 0.35)',
  'glow-lilac': '0 8px 32px -6px rgb(139 92 246 / 0.32)',
  inner: 'inset 0 1px 2px 0 rgb(28 25 23 / 0.06)',
}
```

**Chuyển động** — easing `cubic-bezier(0.22, 1, 0.36, 1)`, thời lượng 200–400ms:

- Hover card: `-translate-y-1.5` + `shadow-lift` + ảnh `scale-105`, 300ms.
- Nút: `active:scale-[0.97]`, icon bên trong `group-hover:translate-x-0.5`.
- Scroll reveal: `fade-up` (opacity 0→1, translateY 24px→0) khi vào viewport, stagger 60–80ms.
- **Tôn trọng `prefers-reduced-motion`: tắt toàn bộ transform/parallax.**

### 3.4 Nhịp điệu không gian

Không dùng `py-16` cho mọi section. Dùng thang:

```
Section thường:   py-16 md:py-24
Section hero:     py-20 md:py-28
Section compact:  py-10 md:py-14
Khoảng giữa nhóm: mt-12 md:mt-16
```

Đan xen nền để tạo nhịp: trắng → `ink-50` → gradient nhẹ → trắng.

## 4. Phạm vi công việc

### Giai đoạn A — Nền tảng design system (làm trước, mọi thứ khác phụ thuộc)

**A1. `tailwind.config.js`** — thay toàn bộ `theme.extend` theo mục 3. Thêm keyframes:

```js
keyframes: {
  'fade-up':    { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
  'fade-in':    { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
  'scale-in':   { '0%': { opacity: '0', transform: 'scale(.96)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
  'float':      { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
  'shimmer':    { '100%': { transform: 'translateX(100%)' } },
  'gradient-x': { '0%,100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
}
```

**A2. `src/index.css`** — bổ sung lớp component:

- `.container-page` → giữ, đổi `max-w-[88rem]`.
- `.card-surface` — trắng, `rounded-3xl`, `shadow-card`, `border border-ink-100`.
- `.card-surface-hover` — thêm hover lift.
- `.section-pad` / `.section-pad-sm`.
- `.eyebrow` — label nhỏ phía trên heading.
- `.text-gradient-brand` — `bg-gradient-to-r from-brand-600 via-coral-500 to-honey-500 bg-clip-text text-transparent`.
- `.mesh-bg` — nền gradient mesh nhiều lớp (radial-gradient brand/mint/lilac, opacity 0.12–0.18).
- `.glass` — `bg-white/70 backdrop-blur-xl border border-white/60`.
- `.shimmer` — hiệu ứng quét sáng cho skeleton.
- `.hide-scrollbar` — giữ nguyên.

**A3. Nâng cấp `src/components/ui/`:**

- `Button.jsx` — thêm variant `gradient` (brand→coral), `soft` (nền nhạt), `link`; prop `iconLeft`/`iconRight`, `fullWidth`; `active:scale-97`; focus ring 2 lớp; hover `shadow-glow` cho gradient.
- `Badge.jsx` — tone `brand/mint/lilac/coral/honey/sky/ink` × `soft/solid/outline`; `rounded-full`; size `sm/md`.
- `Card.jsx` — wrapper có `elevated`/`flat`/`glass`.
- `Reveal.jsx` — scroll-reveal dùng `IntersectionObserver`, prop `delay`, `y`, `once`.
- `SectionHeading.jsx` — eyebrow + heading lớn + subtitle + action; hỗ trợ `align`, `tone`, gạch nhấn gradient dưới heading.
- `Stat.jsx` — số liệu lớn có icon (dùng ở hero + admin).
- `Skeleton.jsx` — nâng cấp với `shimmer`.
- `EmptyState.jsx` — minh họa + tiêu đề + mô tả + CTA.
- `Divider.jsx` — đường kẻ gradient mảnh.

**A4. Giữ tương thích** — `SectionTitle` đang được import ở nhiều trang. Tạo `SectionHeading` mới rồi **đổi `SectionTitle` thành wrapper gọi `SectionHeading`** để không phải sửa 20 file ngay, migrate dần.

---

### Giai đoạn B — Layout & điều hướng

**B1. `Header.jsx`**

- Topbar: nền gradient `brand-600 → coral-500`, chữ trắng, thêm slogan ngắn ("Miễn phí tư vấn · 8:00–20:00").
- Khi `scrolled`: header thành `glass` (blur + trắng 80%), `shadow-soft`, chiều cao co nhẹ (`h-16` → `h-14`, transition 300ms).
- Logo: chấm/viền gradient, chữ `text-gradient-brand`.
- Thanh search: `rounded-full`, nền `ink-100`, focus mở rộng `ring-2 ring-brand-500/30`, có hint `⌘K`.
- Nav: item active có gạch dưới gradient bo tròn (không phải border vuông), hover nền `brand-50` bo `rounded-full`.
- Giỏ hàng: badge số lượng pill gradient, animation `scale-in` khi thay đổi.
- Nút "Đặt lịch ngay": variant `gradient` + `shadow-glow`.
- Mobile: drawer trượt từ trái, item min 44px, có avatar + thông tin user ở đầu drawer.

**B2. `Footer.jsx`**

- Nền `ink-950` + lớp `mesh-bg` opacity thấp (không lòe loẹt).
- Cột 1: logo, mô tả, social `rounded-full` hover gradient.
- Thêm cột **"Nhận tin khuyến mãi"**: input email + nút gradient (chỉ UI, chưa cần API).
- Thêm hàng 4 `Stat`: "5+ năm", "10.000+ bé cưng", "4.9★ đánh giá", "24/7 hỗ trợ".
- Thanh cuối: bo góc trên, `border-t border-white/10`.

**B3. `AdminLayout.jsx`**

- Sidebar nền `ink-950`, item active nền `lilac-600/20` + viền trái `lilac-400` + icon `lilac-300`.
- `Avatar` + tên admin + badge "Quản trị" ở đầu sidebar.
- Topbar: breadcrumb + nút "Xem trang khách" + avatar dropdown.
- Nền content `ink-50` thay trắng.

---

### Giai đoạn C — Trang chủ (ưu tiên cao nhất, đây là "mặt tiền")

**C1. `HeroSlider.jsx` — thiết kế lại hoàn toàn**

- Chiều cao `h-[420px] sm:h-[520px] lg:h-[620px]`.
- Ảnh `object-cover` + **overlay 2 lớp**: `bg-gradient-to-r from-ink-950/85 via-ink-950/45 to-transparent` + `mesh-bg` nhẹ.
- **Blob trang trí**: 2–3 hình tròn blur (`blur-3xl`, opacity 0.25) màu `brand`/`lilac`/`mint`, animation `float` 8–12s, `pointer-events-none`.
- Nội dung căn trái, `max-w-2xl`:
  - Eyebrow `Badge` icon `Sparkles`: "Spa · Grooming · Khách sạn thú cưng".
  - H1 `text-display-sm sm:text-display-md lg:text-display-lg`, cho phép **1 cụm từ dùng `text-gradient-brand`**.
  - Subtitle `text-base sm:text-lg text-white/85`.
  - 2 nút: chính `gradient` + `shadow-glow`, phụ `glass` viền `white/30`.
  - **Hàng 3 `Stat`** dưới nút: "5+ năm · 10.000+ bé cưng · 4.9/5 sao".
- Pagination Swiper: bullet thành thanh ngang bo tròn, active dài ra + màu `brand-500`.
- Nút prev/next tròn `glass`, chỉ desktop, hiện khi hover vùng slider.
- Fade-in cho nội dung mỗi slide (class `animate-fade-up`, reset theo slide active).

**C2. `ServiceCard.jsx`**

- `rounded-3xl`, ảnh `aspect-[5/4]`, overlay gradient `from-ink-950/70` ở đáy, tên dịch vụ đặt **trên ảnh**.
- Badge loại dịch vụ **theo `service.type`**: grooming → `mint`, checkup → `sky`, vaccine → `lilac`, boarding → `honey`.
- Hover: ảnh `scale-110` 500ms, card `-translate-y-1.5`, nút "Đặt lịch" trượt lên từ đáy (`translate-y-full → 0`).
- Giá `text-xl font-extrabold text-brand-600`, "Giá từ" nhỏ phía trên.
- Icon `Clock` trong pill `ink-100`.

**C3. `GalleryGrid.jsx`**

- Layout **bento**: ô đầu `col-span-2 row-span-2`, còn lại 1×1.
- Mỗi ô `rounded-3xl overflow-hidden`, overlay `ink-950/0 → /60` khi hover, caption trượt lên.
- Lightbox: nền `ink-950/90 backdrop-blur`, nút đóng tròn `glass`, có prev/next + đếm "2/6".

**C4. `ProductCard.jsx`** (đã cải tiến, nâng thêm)

- `rounded-3xl`, ảnh `aspect-square` nền `ink-50` **có padding**, `object-contain`.
- Badge giảm giá: pill `coral` + `shadow-glow`.
- Nút tim (wishlist) góc phải trên: tròn `glass`, hover `coral` (chỉ UI).
- Nút "Thêm vào giỏ": icon-only trên mobile, full text desktop; hover `shadow-glow`.
- Giá `text-lg font-extrabold`, giá gốc `line-through text-ink-400 text-xs`.
- Section: **tab lọc nhanh** (Tất cả / Chó / Mèo / Đang giảm giá) dạng pill `rounded-full`, filter ở client.

**C5. `CoreValues.jsx`**

- 2 cột: trái nội dung + 4 value card `2×2`, phải ảnh có **khung trang trí** (blob gradient phía sau, `rounded-4xl`, badge nổi "5+ năm").
- Value card: `rounded-2xl bg-white p-5 shadow-soft`, icon trong ô `rounded-2xl` gradient nhạt, hover `-translate-y-1`.
- Màu icon luân phiên `brand/mint/lilac/honey`.

**C6. `PricingCard.jsx`**

- Card thường: `rounded-3xl border-ink-100 bg-white p-7 shadow-soft`.
- Card `highlight`: `bg-gradient-to-br from-brand-500 to-coral-500`, chữ trắng, `scale-105`, `shadow-glow`, badge "Phổ biến nhất" pill `honey-400 text-ink-900`.
- Check icon: vòng tròn `mint-100` + check `mint-600` (thường) / `white/20` + check trắng (highlight).

**C7. `PromoAndReviews.jsx`**

- Promo card: ảnh nền + overlay gradient **màu riêng từng thẻ** (`brand`/`coral`/`lilac`), nội dung cuối thẻ, badge % góc trên.
- Review card: `rounded-3xl bg-white p-6 shadow-soft`, **5 sao `honey-400`**, avatar tròn viền gradient, quote icon mờ góc phải.

**C8. `QuickContact.jsx`**

- Nền gradient `brand-600 → lilac-600` (hoặc `ink-950` + mesh), `rounded-4xl`, `-mb-16` để "trồi" lên khỏi footer.
- Form: input nền `white/10` viền `white/20`, chữ trắng, placeholder `white/50`, focus `ring-2 ring-white/40`.
- Nút submit: nền trắng chữ `brand-600` + `shadow-glow`.

**C9. Section mới (tăng độ "đầy" cho trang chủ)**

- **"Quy trình 4 bước"**: Đặt lịch → Đón bé → Chăm sóc → Đón về. Icon trong vòng tròn gradient, nối bằng đường kẻ gradient đứt nét (desktop), dọc (mobile).
- **"Đội ngũ bác sĩ"**: 3–4 card ảnh bo mềm, tên, chức danh. **Không bịa thông tin người thật** — dùng tên chung ("Bác sĩ thú y 1") nếu chưa có dữ liệu.
- **"Đối tác thương hiệu"**: dải logo chạy ngang (marquee CSS), dùng **chữ** thay logo thật để tránh bản quyền.

### Giai đoạn D — Các trang còn lại

**D1. Trang danh sách (Dịch vụ, Sản phẩm, Tin tức)**

- `SectionHeading` mới + breadcrumb dạng pill.
- Bộ lọc: sidebar desktop dạng card `rounded-3xl`, mobile dạng bottom-sheet.
- Grid có **transition khi lọc** (fade + scale nhẹ).
- Empty state dùng `EmptyState.jsx`.
- Skeleton dùng `shimmer`.

**D2. Trang chi tiết (Sản phẩm, Dịch vụ)**

- Gallery: ảnh chính `rounded-4xl` + thumbnail dọc bên trái (desktop).
- Cột phải `sticky top-24`.
- Giá lớn `text-display-sm text-brand-600`, có khối "tiết kiệm X%" màu `mint`.
- CTA: chính `gradient` + `shadow-glow`, phụ `outline`.
- Tab nội dung (Mô tả / Hướng dẫn / Đánh giá) dùng segmented control `rounded-full`.

**D3. Luồng đặt lịch (`BookingPage`)**

- Stepper 4 bước: vòng tròn số có trạng thái (done = `mint` + check, current = `brand` + `shadow-glow`, todo = `ink-200`), đường nối gradient fill theo tiến độ.
- Chọn khung giờ: grid pill `rounded-xl`, slot đầy `line-through text-ink-400 cursor-not-allowed`, hover `border-brand-400 bg-brand-50`.
- Tóm tắt bên phải: card `sticky rounded-3xl`, tổng tiền nổi bật.

**D4. Giỏ hàng / Thanh toán**

- `CartDrawer`: item ảnh `rounded-xl bg-ink-50`, nút số lượng `+/-` tròn, tổng tiền card gradient nhạt.
- `CartPage` / `CheckoutPage`: 2 cột `lg:grid-cols-[1fr_400px]`, cột phải sticky, tóm tắt có `shadow-lift`.

**D5. Đăng nhập / Đăng ký**

- Layout 2 cột: trái form `max-w-md` trên nền `ink-50` + `mesh-bg`; phải panel gradient `brand→lilac` có illustration + 3 bullet lợi ích.
- Input `rounded-xl` viền `ink-200`, focus `ring-brand-500/20`.
- Nút submit full-width variant `gradient`.
- Divider "hoặc" + nút social (chỉ UI).

**D6. Trang tài khoản (`MyPetsPage`, `MyAppointmentsPage`, `MyOrdersPage`, `ProfilePage`)**

- Sidebar tài khoản dạng pill dọc, item active nền `brand-50` + chữ `brand-700` + viền trái gradient.
- Card thú cưng: ảnh tròn/bo mềm + badge loài (`sky` = mèo, `honey` = chó) + tuổi/cân nặng dạng pill.
- Đơn hàng / lịch hẹn: card thay bảng, header có mã + badge trạng thái màu:
  - `pending` → `honey`, `confirmed` → `sky`, `completed` → `mint`, `cancelled` → `ink`.
- Trạng thái rỗng dùng `EmptyState` có CTA.

**D7. Trang admin**

- `AdminDashboardPage`:
  - 4 KPI card đầu trang, mỗi card có icon trong ô gradient nhạt **màu khác nhau** (`brand`/`mint`/`lilac`/`honey`), số lớn `font-display`, delta so kỳ trước (mũi tên xanh/đỏ).
  - Biểu đồ Recharts: đổi màu series theo palette mới, `CartesianGrid` dùng `strokeDasharray="4 4"` màu `ink-200`, tooltip `rounded-xl shadow-lift`.
  - Bảng "giao dịch gần đây": `rounded-2xl overflow-hidden`, header `bg-ink-50`, row hover `bg-brand-50/40`.
- Các trang quản lý khác:
  - Bảng dùng chung style: header `bg-ink-50`, cột sticky, row hover nhẹ, badge trạng thái màu.
  - Nút hành động: icon-only trong pill `glass` + tooltip.
  - Modal: `rounded-4xl`, header có icon + tiêu đề, body `max-h-[70vh] overflow-y-auto`, footer sticky.
  - Filter/search bar trong card `rounded-2xl`.

---

## 5. Ràng buộc kỹ thuật

### 5.1 Không được làm

- ❌ Không đổi tên route, path, hay cấu trúc API call.
- ❌ Không đổi shape dữ liệu trong `src/mocks/*` hoặc `src/api/*`.
- ❌ Không xóa/sửa logic trong `AuthContext`, `CartContext`, `SettingsContext`, `HomeContentContext`.
- ❌ Không hardcode dữ liệu mới vào component — mọi nội dung động phải đến từ context/API.
- ❌ Không dùng ảnh có watermark hoặc ảnh thương mại của site khác.
- ❌ Không thêm thư viện UI component (Ant/MUI/Chakra).

### 5.2 Phải giữ

- ✅ Toàn bộ `aria-*`, `role`, keyboard navigation hiện có.
- ✅ Contrast ratio ≥ 4.5:1 cho chữ thường, ≥ 3:1 cho chữ lớn (kiểm tra bằng devtools).
- ✅ Touch target ≥ 44×44px trên mobile.
- ✅ `loading="lazy"` cho ảnh dưới màn hình đầu.
- ✅ `prefers-reduced-motion` — tắt animation.
- ✅ Focus ring rõ ràng, không `outline: none` mà không thay thế.

### 5.3 Hiệu năng

- Không import cả `framer-motion` nếu chỉ dùng 1–2 animation — ưu tiên CSS + `IntersectionObserver`.
- `Reveal` phải `unobserve` sau khi reveal xong (tránh leak).
- Blob/gradient trang trí phải `pointer-events-none` và không tạo scroll ngang (dùng `overflow-hidden` ở section cha).
- Không dùng `filter: blur()` trên vùng lớn gây jank — giới hạn `blur-3xl` cho blob nhỏ.

---

## 6. Thứ tự thực hiện & kiểm soát chất lượng

Làm **tuần tự theo giai đoạn**, sau mỗi giai đoạn phải build + kiểm tra trước khi sang giai đoạn kế:

```bash
cd client
npm run lint      # phải 0 error
npm run build     # phải pass
npm run dev       # kiểm tra trực quan
```

Checklist sau mỗi giai đoạn:

- [ ] Không còn class `neutral-*` trong file vừa sửa
- [ ] Không còn `placehold.co` (trừ fallback trong `constants.js`)
- [ ] Responsive 375 / 768 / 1024 / 1440 không tràn ngang
- [ ] Keyboard: Tab qua được mọi control, focus nhìn thấy rõ
- [ ] Không lỗi console

**Thứ tự bắt buộc:**
1. Giai đoạn A (design system) — mọi thứ phụ thuộc vào đây
2. Giai đoạn B (Header/Footer/AdminLayout)
3. Giai đoạn C (Trang chủ)
4. Giai đoạn D (các trang còn lại)
5. Rà soát toàn bộ + đồng bộ chi tiết nhỏ

---

## 7. Tiêu chí nghiệm thu

Được coi là hoàn thành khi **tất cả** đúng:

| # | Tiêu chí | Cách kiểm tra |
|---|---|---|
| 1 | Trang chủ có ≥ 8 section, đan xen nền, không section nào giống hệt nhau về bố cục | Mở `/` cuộn hết trang |
| 2 | Hero có blob gradient + badge + 2 CTA + hàng stat | Mở `/` |
| 3 | Mọi card có hover lift + shadow chuyển mượt | Hover từng card |
| 4 | Palette mới dùng đúng ngữ nghĩa (badge loại dịch vụ khác màu nhau) | Mở `/dich-vu` |
| 5 | Không còn `neutral-*` trong `src/` (trừ file thư viện) | `rg "neutral-" client/src` |
| 6 | Header glass khi scroll, nav active có gạch gradient | Cuộn trang chủ |
| 7 | Trang admin có KPI card nhiều màu + biểu đồ palette mới | Đăng nhập admin → `/admin` |
| 8 | Stepper đặt lịch có 3 trạng thái rõ ràng | `/dat-lich` |
| 9 | Lightbox gallery hoạt động, có prev/next + đếm | Click ảnh ở `/` |
| 10 | Mobile 375px: không tràn ngang, menu drawer mượt | DevTools device mode |
| 11 | `npm run lint` 0 error, `npm run build` pass | Chạy lệnh |
| 12 | Không đổi route/API/logic | `git diff` chỉ có file UI |

---

## 8. Ghi chú cuối cho agent

- **Ưu tiên chất lượng hơn số lượng.** Thà 3 trang thật đẹp + nhất quán còn hơn 12 trang nửa vời.
- **Nhất quán là trên hết.** Cùng một loại thành phần (card, badge, nút) phải trông giống nhau ở mọi trang.
- **Không tự bịa nội dung.** Nếu cần text mới, dùng nội dung generic trung tính, không bịa số liệu/sự thật về thương hiệu.
- **Không dùng ảnh của website khác** cho mục đích thương mại. Ảnh hiện có (`/images/pawie/`) chỉ dùng cho demo học tập.
- Sau khi xong mỗi giai đoạn, **chụp ảnh màn hình và đối chiếu** với mục tiêu "đẹp hơn, hiện đại hơn, nhiều màu hơn" trước khi tiếp tục.
- Nếu một thay đổi có nguy cơ phá vỡ chức năng, **dừng lại và báo** thay vì tự ý sửa logic.


