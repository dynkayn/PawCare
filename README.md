# PawCare - Website chăm sóc thú cưng (Frontend)

Frontend hoàn chỉnh cho website chăm sóc thú cưng **PawCare**: đặt lịch dịch vụ (spa, grooming,
khám bệnh, tiêm phòng, lưu trú), cửa hàng sản phẩm (thức ăn, đồ chơi, phụ kiện), chatbot tư vấn và
trang quản trị.

Dự án chạy được ở **hai chế độ**:

- **Mock** (`VITE_USE_MOCK=true`, mặc định) — dữ liệu giả trong `localStorage`, demo ngay không cần
  backend.
- **API thật** (`VITE_USE_MOCK=false`) — gọi backend Node.js + Express + MongoDB trong thư mục
  [`server/`](../server/README.md).

Không phải sửa component nào khi đổi chế độ: mọi màn hình chỉ đi qua `src/api/*.api.js`.

---

## 1. Cách chạy

### Chỉ frontend (chế độ mock)

```bash
cd client
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```

### Cả frontend + backend thật

**Backend** (terminal 1):

```bash
cd server
npm install
cp .env.example .env
npm run seed             # nạp dữ liệu mẫu vào MongoDB
npm run dev              # http://localhost:5000/api
```

**Frontend** (terminal 2):

```bash
cd client
npm install
cp .env.example .env
# sửa .env: VITE_USE_MOCK=false
npm run dev              # http://localhost:5173
```

Lệnh khác:

| Lệnh | Mục đích |
| --- | --- |
| `npm run dev` | Chạy môi trường phát triển (Vite, cổng 5173) |
| `npm run build` | Đóng gói bản production vào `dist/` |
| `npm run preview` | Xem thử bản build đã đóng gói |
| `npm run lint` | Kiểm tra lỗi/cảnh báo bằng oxlint (có thể chạy thêm `npx eslint .` cho luật React Hooks) |
| `npm test` | Chạy test tự động (Vitest + React Testing Library) |

> Ở chế độ mock, dữ liệu mẫu sinh tự động và lưu vào `localStorage` (khoá `pawcare.db.v1`).
> Muốn lấy lại dữ liệu sạch: **Admin → Cài đặt → Đặt lại dữ liệu mẫu**, hoặc xoá khoá
> `pawcare.db.v1` trong DevTools.

`client/dist/` và `*.log` đã nằm trong `.gitignore` — bản build và file log không được đẩy lên
repository.

---

## 2. Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị | `admin@pawcare.vn` | `admin123` |
| Nhân viên cửa hàng | `nhanvien@pawcare.vn` | `nhanvien123` |
| Khách hàng | `anh@gmail.com` | `khach123` |
| Khách hàng | `ngoc@gmail.com` | `khach123` |
| Khách hàng | `long@gmail.com` | `khach123` |

- Khách hàng mở `/admin` sẽ thấy trang **"Không có quyền truy cập"**.
- **Nhân viên** vào được trang quản trị nhưng chỉ thấy: Lịch hẹn, Đơn hàng, Khách hàng (chỉ xem) và Yêu cầu
  tư vấn (không xóa). Dashboard doanh thu, dịch vụ, sản phẩm, danh mục, nhận tin, trang chủ, cài đặt, đặt lại
  mật khẩu khách và quản lý nhân viên chỉ dành cho quản trị viên. Backend chặn cả API, không chỉ ẩn menu.
- Đổi việc nhân viên được làm: sửa `STAFF_PERMISSIONS` ở `server/src/config/permissions.js` và
  `client/src/utils/permissions.js` (giữ hai file giống nhau).
- Admin tạo / đổi mật khẩu / xóa tài khoản nhân viên ở `/admin/nhan-vien`.
- Chưa đăng nhập mà mở trang cần quyền sẽ bị chuyển về `/dang-nhap` và quay lại đúng trang cũ sau
  khi đăng nhập.

---

## 3. Chuyển từ dữ liệu giả sang backend thật

Mỗi hàm trong `src/api/` tự quyết định dùng mock hay axios theo biến môi trường:

```env
# .env
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:5000/api
VITE_STORE_NAME=PawCare
```

Khi `VITE_USE_MOCK=false`, `src/api/http.js` (axios instance) được dùng thay cho `src/mocks/`:

| Nhóm | Hàm → đường dẫn backend |
| --- | --- |
| Xác thực | `register` → `POST /auth/register`; `login` → `POST /auth/login`; `getMe` → `GET /auth/me`; `updateProfile` → `PUT /users/me`; `changePassword` → `PUT /users/me/password` |
| Thú cưng | `getMyPets`, `createPet`, `updatePet`, `deletePet` → `/pets` |
| Dịch vụ | `getServices` → `GET /services`; `getService(id)` → `GET /services/:id`; admin: `create/update/toggle` |
| Đặt lịch | `getAvailability` → `GET /appointments/availability`; `getAvailabilityDays` → `GET /appointments/availability/days`; `createAppointment` → `POST /appointments`; `getMyAppointments`; `cancelAppointment`; `rescheduleAppointment`; admin: `getAppointments`, `updateAppointmentStatus` |
| Sản phẩm | `getProducts`, `getProduct(slug)` → `GET /products`; admin CRUD; `getCategories` → `GET /categories` |
| Giỏ hàng | `getCart` → `GET /cart`; `addCartItem` → `POST /cart/items`; `setCartItem`, `removeCartItem` → `PUT`, `DELETE /cart/items/:productId`; `clearCart` → `DELETE /cart`; `mergeCart` → `POST /cart/merge` |
| Đơn hàng | `createOrder` → `POST /orders`; `getMyOrders` → `GET /orders/me`; `getOrderDetail`; admin: `getOrders`, `updateOrderStatus` |
| **Liên hệ** | `createContactRequest` → `POST /contact-requests`; admin: `getContactRequests`, `updateContactRequest`, `deleteContactRequest` → `/admin/contact-requests` |
| **Nhận tin** | `subscribeNewsletter` → `POST /newsletter`; admin: `getNewsletterSubscribers`, `unsubscribeNewsletter` → `/admin/newsletter` |
| Báo cáo | `getSummary`, `getRevenue`, `getByService`, `getTopProducts`, `getPeakHours`, `getLowStock`, `getRecentTransactions` → `/admin/reports/*` |
| Cài đặt | `getSettings` → `GET /settings`; `updateSettings` → `PUT /settings` |
| Nội dung trang chủ | `getHomeContent` → `GET /home-content`; `updateHomeContent` → `PUT /home-content` |
| Tin tức | `getNews({ type, page, pageSize })` → `GET /news`; `getNewsItem(id)` → `GET /news/:id` (kèm `content`), trang `/tin-tuc/:id` |
| Chat | `sendMessage` → `POST /chat` |

Quy ước chung:

- Danh sách luôn trả về `{ items, total, page, pageSize }`.
- Lỗi có dạng `{ message, code }` (thông điệp tiếng Việt).
- `http.js` tự gắn `Authorization: Bearer <token>`; gặp `401` sẽ đăng xuất và chuyển về `/dang-nhap`.
- Backend có **rate limit** (xem `server/src/middlewares/rateLimit.js`): 300 request/phút cho toàn bộ
  `/api`, 10 lần/15 phút cho đăng nhập & đăng ký, 8 lần/giờ cho form liên hệ và đăng ký nhận tin.

---

## 4. Cấu trúc thư mục

```text
client/
├── .env.example
├── index.html                 # nạp font Plus Jakarta Sans + Be Vietnam Pro
├── tailwind.config.js         # design token: màu, font, shadow, keyframes
├── postcss.config.js
├── vite.config.js
├── scripts/
│   └── rename-colors.mjs      # script đổi tên màu hàng loạt (chạy một lần)
└── src/
    ├── main.jsx               # điểm vào, provider (Auth/Cart/Settings/HomeContent/Toast)
    ├── App.jsx                # khai báo router (lazy + route lồng nhau)
    ├── index.css              # base + @layer components (card, mesh-bg, glass...)
    ├── api/                   # lớp gọi dữ liệu: mock hoặc axios
    │   ├── http.js            # axios instance + interceptor
    │   └── auth.api.js pets.api.js services.api.js appointments.api.js
    │       products.api.js orders.api.js reports.api.js settings.api.js
    │       home.api.js chat.api.js contact.api.js
    ├── mocks/                 # dữ liệu giả và hàm giả lập API
    │   ├── seed/              # dữ liệu mẫu: users, services, products, orders...
    │   └── *.mock.js
    ├── context/               # AuthContext, CartContext, SettingsContext, HomeContentContext
    ├── hooks/                 # useFetch, useDebounce, useAvailability, useMediaQuery
    ├── layouts/               # PublicLayout, AdminLayout, AuthLayout
    ├── routes/                # PrivateRoute, AdminRoute
    ├── components/
    │   ├── ui/                # Button, Badge, Card, Input, Select, Textarea, Modal,
    │   │                      # Drawer, Table, Tabs, Accordion, Avatar, Breadcrumb,
    │   │                      # Checkbox, Radio, Rating, DatePicker, QuantityInput,
    │   │                      # Pagination, Skeleton, Spinner, EmptyState, ErrorState,
    │   │                      # ListState, ImageUploader, Reveal, SectionHeading,
    │   │                      # Stat, Divider, ConfirmDialog
    │   ├── common/            # Header (glass), Footer (newsletter), ContactBar,
    │   │                      # MobileMenu, SectionTitle, ErrorBoundary, SocialIcon
    │   ├── home/              # HeroSlider, FeaturedServices, BookingProcess,
    │   │                      # GalleryGrid, BrandMarquee, FeaturedProducts,
    │   │                      # PromoAndReviews, CoreValues, TeamSection,
    │   │                      # PricingCard, QuickContact
    │   ├── services/ products/ booking/ chat/
    ├── pages/
    │   ├── public/            # Trang chủ, dịch vụ, sản phẩm, giỏ hàng, tin tức,
    │   │                      # liên hệ, đăng nhập, đăng ký, 403, 404
    │   ├── customer/          # Đặt lịch, thanh toán, hồ sơ, thú cưng, lịch hẹn, đơn hàng
    │   └── admin/             # Dashboard + 10 trang quản lý
    └── utils/                 # constants.js, format.js, validators.js, pricing.js,
                               # imageUpload.js, lazyWithRetry.js
```

---

## 5. Routing

| Đường dẫn | Trang | Quyền |
| --- | --- | --- |
| `/` | Trang chủ | Công khai |
| `/dich-vu`, `/dich-vu/:id` | Dịch vụ | Công khai |
| `/san-pham`, `/san-pham/:slug` | Sản phẩm | Công khai |
| `/gio-hang` | Giỏ hàng | Công khai |
| `/tin-tuc`, `/lien-he` | Tin tức, Liên hệ | Công khai |
| `/dang-nhap`, `/dang-ky` | Đăng nhập, Đăng ký | Khách chưa đăng nhập |
| `/khong-co-quyen` | Không có quyền truy cập | Công khai |
| `/dat-lich` | Đặt lịch 4 bước | Đã đăng nhập |
| `/thanh-toan` | Đặt hàng (COD hoặc chuyển khoản QR) | Đã đăng nhập |
| `/tai-khoan` | Hồ sơ cá nhân | Đã đăng nhập |
| `/tai-khoan/thu-cung` | Thú cưng của tôi | Đã đăng nhập |
| `/tai-khoan/lich-hen` | Lịch hẹn của tôi | Đã đăng nhập |
| `/tai-khoan/don-hang` | Đơn hàng của tôi | Đã đăng nhập |
| `/tai-khoan/don-hang/:id` | Chi tiết đơn hàng | Đã đăng nhập |
| `/admin` | Dashboard | Admin |
| `/admin/lich-hen` | Quản lý lịch hẹn | Admin, Nhân viên |
| `/admin/dich-vu` | Quản lý dịch vụ | Admin |
| `/admin/san-pham` | Quản lý sản phẩm | Admin |
| `/admin/danh-muc` | Quản lý danh mục | Admin |
| `/admin/don-hang` | Quản lý đơn hàng | Admin, Nhân viên |
| `/admin/khach-hang` | Quản lý khách hàng | Admin, Nhân viên |
| `/admin/lien-he` | Yêu cầu tư vấn | Admin, Nhân viên |
| `/admin/nhan-tin` | Đăng ký nhận tin | Admin |
| `/admin/trang-chu` | Giao diện trang chủ | Admin |
| `/admin/nhan-vien` | Quản lý tài khoản nhân viên | Admin |
| `/admin/cai-dat` | Cài đặt cửa hàng | Admin |
| `*` | Trang 404 | Công khai |

---

## 6. Tính năng chính

### Khách hàng

- **Trang chủ** gồm 11 khối: hero slider (Swiper, blob trang trí, dải số liệu), dịch vụ nổi bật,
  quy trình 4 bước, thư viện ảnh dạng bento kèm lightbox (điều hướng bằng phím ←/→/Esc), dải đối tác
  chạy ngang, sản phẩm bán chạy theo danh mục, khuyến mãi & phản hồi, giá trị cốt lõi, đội ngũ,
  bảng giá combo, form tư vấn + bản đồ.
- **Dịch vụ:** lọc theo loại, chi tiết có bảng giá theo khoảng cân nặng và nút đặt lịch kèm
  `serviceId`.
- **Sản phẩm:** tìm kiếm (debounce 300ms), lọc danh mục / loài thú cưng / khoảng giá, sắp xếp, phân
  trang 12; bộ lọc nằm trong Drawer trên mobile; bộ lọc giữ trên URL.
- **Giỏ hàng & COD:** đăng nhập thì giỏ lưu ở máy chủ (`/api/cart`, đăng nhập máy nào cũng thấy); chưa đăng
  nhập thì lưu tạm `localStorage` và tự gộp khi đăng nhập. Giá và tồn kho luôn lấy mới, đổi số lượng không vượt tồn kho, drawer giỏ nhanh,
  checkout COD, sau khi đặt hiện mã đơn và xoá giỏ.
- **Đặt lịch 4 bước:** chọn dịch vụ → chọn thú cưng (thêm nhanh ngay trong bước này) → chọn ngày và
  khung giờ trống → xác nhận. Giá tính theo cân nặng; khung giờ đã đầy bị mờ và không bấm được.
- **Khu vực tài khoản:** hồ sơ (đổi mật khẩu), thú cưng (thêm/sửa/xoá), lịch hẹn (hủy khi còn trên 2
  giờ, đổi lịch), đơn hàng (xem chi tiết, hủy khi còn "Chờ xử lý").
- **Liên hệ:** form tư vấn gửi **thật** lên backend, lưu vào DB và tự động gửi email thông báo về cho
  cửa hàng (kèm `Reply-To` là email khách nếu có, để nhân viên bấm "Trả lời" là tới thẳng khách).
  Không còn giả lập bằng `setTimeout` + toast như trước.
- **Chuyển khoản VietQR:** mã QR tạo ngay trên trình duyệt (`utils/vietqr.js`), điền sẵn số tiền và nội dung
  `PAWCARE <mã đơn>`. Khách bấm "Tôi đã chuyển khoản", admin đối chiếu tài khoản rồi bấm "Đã nhận tiền" thì
  mới giao hàng được. Tài khoản nhận tiền đặt trong `server/.env` (`BANK_BIN`, `BANK_ACCOUNT`,
  `BANK_HOLDER`) hoặc đổi ở `/admin/cai-dat`; xóa trống thì chỉ còn COD. Hệ thống không
  tự đọc biến động số dư.
- **Đăng ký nhận tin:** ô email ở footer lưu **thật** vào DB; đăng ký trùng không báo lỗi
  (idempotent), và email đã hủy trước đó sẽ được kích hoạt lại.
- **ChatWidget:** nút nổi, bot theo luật (không dùng AI trả phí) tư vấn chăm sóc, dấu hiệu bệnh, sơ cứu, đồ ăn,
  khẩu phần và hiểu câu không dấu; kiến thức nằm ở `server/src/chat/careKnowledge.js`; thẻ nhúng `slots` / `products` /
  `service` / `confirm` / `appointment`, lịch sử lưu `sessionStorage`, giới hạn 500 ký tự và số tin
  mỗi phút.

### Quản trị

- **Dashboard:** bộ lọc khoảng thời gian, thẻ KPI nhiều màu có so sánh kỳ trước, biểu đồ doanh thu
  theo ngày (đường), tỷ trọng dịch vụ/sản phẩm (tròn), top dịch vụ & sản phẩm (ngang), khung giờ
  đông khách (cột), bảng sắp hết hàng, giao dịch gần đây, xuất CSV. Bảng màu biểu đồ dùng đúng palette
  của design system.
- **Lịch hẹn:** bảng + lưới lịch tuần, lọc trạng thái/dịch vụ, đổi trạng thái `pending → confirmed →
  completed` (có bước xác nhận "đã thu tiền") hoặc `cancelled`, xem chi tiết trong Drawer, xuất CSV.
  Mỗi lần đổi trạng thái sẽ gửi email cho khách.
- **Dịch vụ:** bật/tắt hiển thị nhanh, form có bảng giá theo khoảng cân nặng (thêm/xoá dòng, chặn
  khoảng chồng lấn), ảnh nhập bằng **dán URL hoặc tải ảnh từ máy** (`ImageUploader`).
- **Sản phẩm:** ảnh nhỏ, tồn kho tô đỏ khi sắp hết, cờ nổi bật/hiển thị, tìm kiếm và lọc danh mục,
  form có `ImageUploader` (tối đa 5 ảnh, jpg/png/webp, mỗi ảnh ≤ 2MB, kiểm tra ngay trên giao diện),
  slug tự sinh từ tên.
- **Danh mục:** thêm/sửa/xoá; danh mục đang có sản phẩm sẽ không xoá được.
- **Đơn hàng:** lọc trạng thái, xem chi tiết trong Drawer, đổi trạng thái `pending → shipping →
  completed` hoặc `cancelled` (hoàn thành sẽ ghi nhận đã thanh toán). Email cập nhật gửi cho khách.
- **Khách hàng:** danh sách kèm số thú cưng / lịch hẹn / đơn hàng, Drawer xem toàn bộ lịch sử.
- **Yêu cầu tư vấn** (`/admin/lien-he`): danh sách tin nhắn từ form liên hệ, lọc theo trạng thái
  (chưa xử lý / đã xử lý), đánh dấu đã xử lý hoặc hoàn tác, xoá có xác nhận, Drawer xem chi tiết với
  link `tel:` và `mailto:` bấm được, badge đếm số yêu cầu chưa xử lý.
- **Đăng ký nhận tin** (`/admin/nhan-tin`): danh sách email, lọc theo trạng thái, hủy đăng ký, và
  **xuất CSV** (có BOM để Excel đọc đúng tiếng Việt).
- **Cài đặt:** tên cửa hàng, địa chỉ, điện thoại, email, giờ mở/đóng cửa, `capacity` (số chỗ làm việc
  đồng thời) và `slotStep` (độ dài khung giờ) — hai giá trị này ảnh hưởng trực tiếp lưới giờ trống ở
  trang đặt lịch. Kèm nút đặt lại dữ liệu mẫu.
- **Giao diện trang chủ** (`/admin/trang-chu`): chỉnh sửa banner hero slider (tiêu đề, mô tả, ảnh,
  nút bấm và liên kết, bật/tắt từng banner), ảnh không gian cửa hàng, tiêu đề các khối và phần giới
  thiệu. Mọi ảnh nhập bằng dán URL hoặc tải từ máy.

---

## 7. Hệ thống thiết kế

Toàn bộ token nằm trong `tailwind.config.js`. Không viết mã màu rải rác trong component.

### Bảng màu

| Token | Sắc độ | Dùng cho |
| --- | --- | --- |
| `brand` | San hô cam `#FF5C1A` | Nút chính, giá, nhấn mạnh |
| `mint` | Xanh ngọc `#10B981` | Dịch vụ, trạng thái thành công |
| `lilac` | Tím lavender `#8B5CF6` | Đặt lịch, khu quản trị, gói cao cấp |
| `coral` | Hồng san hô `#F43F5E` | Khuyến mãi, yêu thích, badge giảm giá |
| `honey` | Vàng mật ong `#F59E0B` | Đánh giá sao, badge nổi bật, cảnh báo |
| `sky` | Xanh mây `#0EA5E9` | Thông tin, link phụ |
| `ink` | Nâu xám ấm `#1C1917` | Nền và chữ (thay `neutral` lạnh trước đây) |

Mỗi màu có đủ 10 sắc độ `50 → 900` (riêng `ink` có thêm `950`). `primary` và `secondary` được giữ
làm alias để không phá vỡ code cũ.

> Đổi tên màu hàng loạt (neutral → ink, primary → brand, secondary → mint) đã thực hiện bằng
> `scripts/rename-colors.mjs` trên 75 file.

### Typography

- Font: **Plus Jakarta Sans** (chính) + **Be Vietnam Pro** (dự phòng) — hỗ trợ đầy đủ tiếng Việt có
  dấu, nạp qua Google Fonts với `display=swap`.
- Thang chữ hiển thị: `text-display-xl` (4.5rem) → `display-lg` (3.5rem) → `display-md` (2.5rem) →
  `display-sm` (2rem), kèm `letter-spacing` âm và `font-weight` 700–800.
- Class `.eyebrow` cho nhãn nhỏ phía trên tiêu đề.

### Bo góc, bóng, chuyển động

- Bo góc: `rounded-xl` (ô nhập, nút nhỏ) → `rounded-2xl` → `rounded-3xl` (thẻ) → `rounded-4xl`
  (khối lớn).
- Bóng: `shadow-soft`, `shadow-card`, `shadow-lift` (khi hover), `shadow-glow` (nút brand),
  `shadow-glow-lilac` (nút lilac).
- Easing dùng chung: `ease-smooth` = `cubic-bezier(0.22, 1, 0.36, 1)`.
- Keyframes: `fade-up`, `fade-in`, `scale-in`, `float`, `shimmer`, `gradient-x`, `marquee`.

### Class tiện ích trong `index.css`

| Class | Công dụng |
| --- | --- |
| `.container-page` | Khung nội dung `max-w-content` + padding responsive |
| `.section-pad` / `.section-pad-sm` / `.section-hero` | Nhịp dọc của section |
| `.card` / `.card-surface` / `.card-surface-hover` | Thẻ trắng chuẩn và trạng thái hover |
| `.mesh-bg` / `.mesh-bg-strong` | Nền gradient mesh nhiều lớp |
| `.glass` / `.glass-dark` | Kính mờ (header khi scroll) |
| `.text-gradient-brand` | Chữ gradient brand → coral |
| `.eyebrow` | Nhãn nhỏ uppercase |
| `.shimmer` | Hiệu ứng quét sáng cho skeleton |
| `.input-base` / `.label-base` | Style chuẩn cho ô nhập và nhãn |
| `.blob` | Khối tròn mờ trang trí |
| `.hide-scrollbar` | Ẩn thanh cuộn ngang khi cần cuộn ngang |

### Component dùng chung

- **Button** — variant `primary` / `gradient` / `secondary` / `lilac` / `outline` / `soft` / `ghost` /
  `link` / `danger`.
- **Badge** — tone `brand` / `mint` / `lilac` / `coral` / `honey` / `sky` / `ink` × variant `soft` /
  `solid` / `outline`. Vẫn nhận prop `color` cũ để tương thích ngược.
- **Card** — surface `flat` / `elevated` / `glass` / `gradient` / `muted`.
- **Reveal** — animation khi cuộn dùng `IntersectionObserver`, tôn trọng `prefers-reduced-motion`.
- `SectionHeading`, `Stat`, `Divider`, `Skeleton`, `EmptyState`, `ErrorState`, `ListState`.

### Khác

- Mobile-first: kiểm tra ở 375px / 768px / 1280px / 1440px. Không có tràn ngang ở bất kỳ trang nào.
- Menu dưới 1024px thành Drawer; bảng admin trên mobile chuyển thành danh sách thẻ; lưới sản phẩm
  2 cột (mobile) → 3 (tablet) → 4 (desktop).
- Tiền tệ dùng `Intl.NumberFormat('vi-VN')` kèm "đ"; ngày giờ theo `Asia/Ho_Chi_Minh`, hiển thị
  `dd/MM/yyyy HH:mm`.
- Mọi danh sách có đủ 4 trạng thái: đang tải (skeleton), có dữ liệu, rỗng, lỗi (kèm nút thử lại).

### Accessibility

- Thẻ ngữ nghĩa `header` / `nav` / `main` / `footer`, mọi ảnh có `alt`.
- Mỗi trang chỉ có **một** thẻ `h1` (hero slider dùng `h1` ẩn cho SEO, tiêu đề từng slide render
  bằng `p`).
- Nút chỉ có biểu tượng luôn có `aria-label`; nút lọc có `aria-pressed`; điều hướng bàn phím được và
  có vòng focus rõ.
- `Modal` bẫy focus, đóng bằng `Esc`; `Drawer` cũng đóng bằng `Esc`; lightbox thư viện ảnh hỗ trợ
  `←` / `→` / `Esc`.
- Tôn trọng `prefers-reduced-motion`: animation bị vô hiệu hoá khi người dùng bật chế độ giảm chuyển
  động.

---

## 8. Công nghệ dùng

| Mục đích | Thư viện |
| --- | --- |
| Nền tảng | React 18 + Vite 6 |
| Điều hướng | React Router DOM v6 (`lazy` + route lồng nhau) |
| Giao diện | Tailwind CSS 3, icon `lucide-react` |
| Gọi API | axios (một instance dùng chung) |
| Trạng thái toàn cục | React Context + `useReducer` (không dùng Redux) |
| Form | `react-hook-form` + `@hookform/resolvers` + `zod` |
| Slider | Swiper |
| Biểu đồ | Recharts |
| Bản đồ | Google Maps embed (iframe) |
| Ngày giờ | `dayjs` (`utc`, `timezone`, `customParseFormat`) |
| Thông báo | `react-hot-toast` |
| SEO | `react-helmet-async` |
| Chất lượng mã | `oxlint` |

> `leaflet` và `react-leaflet` vẫn còn trong `package.json` nhưng **không được dùng** ở đâu trong
> `src/` (bản đồ hiện là Google Maps iframe). Có thể gỡ bằng
> `npm uninstall leaflet react-leaflet`.

---

## 9. Ghi chú cho nhóm phát triển

- Component chỉ hiển thị; việc lấy dữ liệu nằm ở `api/` và hook, logic dùng chung nằm ở `hooks/` và
  `utils/`. Trang **không** import trực tiếp dữ liệu mẫu.
- Tên biến/hàm/tệp bằng tiếng Anh; chữ hiển thị trên giao diện bằng tiếng Việt; hằng số dùng nhiều
  lần gom vào `utils/constants.js`.
- Mẫu dữ liệu giả có chủ đích (email trùng, hết hàng, khung giờ đã đầy) để dùng thử các thông báo lỗi.
- Khi nối backend thật, giữ nguyên hình dạng dữ liệu trả về từ `src/mocks/` để không phải sửa UI.
- `utils/lazyWithRetry.js`: bọc `React.lazy` với vài lần thử lại kèm backoff — giảm tình trạng trang
  trắng khi mạng chập chờn lúc tải chunk.
- `components/common/ErrorBoundary.jsx`: bắt lỗi render để không làm sập toàn bộ ứng dụng.

### Việc còn lại (chưa triển khai)

- Tin tức đã đọc qua API (`GET /news`), nhưng **chưa có trang quản trị** để thêm/sửa bài viết.
- Chưa có **quên mật khẩu** qua email.
- Chưa có **mã giảm giá** (coupon) dù trang chủ có quảng cáo khuyến mãi.
- Chưa có **thanh toán online** (VNPay/MoMo).
- Giai đoạn D của kế hoạch nâng cấp giao diện còn dở: chi tiết dịch vụ/sản phẩm, giỏ hàng, checkout,
  trang đặt lịch và trang tài khoản chưa được làm lại theo design system mới.
