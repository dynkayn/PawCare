# Tổng hợp toàn bộ Frontend PawCare

> Tài liệu bàn giao frontend đã build xong, dùng làm căn cứ để viết backend.
> Ngày cập nhật: 07/12/2026 · Phiên bản: 1.0 · Trạng thái: **hoàn thành, build sạch, lint 0 lỗi**

---

## 1. Tổng quan dự án

**PawCare** là website cho **1 cửa hàng chăm sóc thú cưng** (spa, grooming, khám bệnh, tiêm phòng, lưu trú) kèm **cửa hàng bán sản phẩm** (thức ăn, đồ chơi, phụ kiện). Frontend đã build **đầy đủ 100%** theo đặc tả gốc (`Prompt triển khai frontend Website chăm sóc thú cưng.md`), chạy hoàn toàn bằng dữ liệu giả (`localStorage`) mà **không cần backend**.

| Hạng mục | Trạng thái |
| --- | --- |
| Trang công khai | ✅ 11 trang |
| Khu vực khách hàng | ✅ 6 trang |
| Trang quản trị | ✅ 9 trang (Dashboard + 8 trang quản lý) |
| Component dùng chung | ✅ 53 file trong `components/` |
| Lớp API | ✅ 9 file `api/` — đổi 1 biến môi trường là nối backend thật |
| Dữ liệu giả | ✅ 1 DB `localStorage` với 11 collection, seed đầy đủ |
| Kiểm thử | ✅ `npm run build` sạch · `npx oxlint src` = 0 lỗi / 0 cảnh báo / 139 file |

---

## 2. Công nghệ đã dùng

| Mục đích | Thư viện | Phiên bản |
| --- | --- | --- |
| Nền tảng | React + Vite | `18.3.1` / `6.0.7` |
| Điều hướng | React Router DOM (lazy + nested route) | `6.28.0` |
| Giao diện | Tailwind CSS | `3.4.17` |
| Icon | lucide-react | `1.88.0` |
| Gọi API | axios (1 instance dùng chung) | `1.22.0` |
| Trạng thái toàn cục | React Context + `useReducer` | — |
| Form | react-hook-form + `@hookform/resolvers` | `7.93.0` |
| Kiểm tra dữ liệu | zod | `4.6.7` |
| Slider | Swiper | `14.5.0` |
| Biểu đồ | Recharts | `3.11.3` |
| Bản đồ | Leaflet (`react-leaflet`) + iframe Google Maps | `1.9.4` |
| Ngày giờ | dayjs (+ `utc`, `timezone`, `customParseFormat`) | `1.11.23` |
| Thông báo | react-hot-toast | `2.6.1` |
| SEO | react-helmet-async | `3.2.0` |
| Lint | oxlint + Prettier | — |

**Font:** Be Vietnam Pro (Google Fonts, `display=swap`) — hỗ trợ tốt tiếng Việt có dấu.

---

## 3. Cấu trúc thư mục

```text
PawCare/
├── Prompt triển khai frontend Website chăm sóc thú cưng.md   # đặc tả gốc
├── docs/                                                    # tài liệu bàn giao (file này + prompt backend)
└── client/
    ├── .env.example
    ├── .oxlintrc.json
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── main.jsx                 # provider: Settings → HomeContent → Auth → Cart → App
        ├── App.jsx                  # khai báo toàn bộ router (lazy)
        ├── api/                     # 10 file — lớp gọi dữ liệu (mock hoặc axios)
        │   ├── http.js              # axios instance + interceptor (Bearer, 401 → logout)
        │   ├── auth.api.js  pets.api.js  services.api.js
        │   ├── appointments.api.js  products.api.js  orders.api.js
        │   ├── reports.api.js  settings.api.js  chat.api.js
        │   └── home.api.js          # nội dung giao diện trang chủ (bổ sung)
        ├── mocks/                   # dữ liệu giả + lớp giả lập API
        │   ├── db.js                # đọc/ghi DB localStorage + migration
        │   ├── storage.js  helpers.js
        │   ├── seed/                # dữ liệu mẫu gốc
        │   │   ├── index.js  users.js  pets.js  services.js
        │   │   ├── categories.js  products.js  appointments.js
        │   │   ├── orders.js  news.js  settings.js  home.js
        │   ├── auth.mock.js  pets.mock.js  services.mock.js
        │   ├── appointments.mock.js  products.mock.js  categories.mock.js
        │   ├── orders.mock.js  reports.mock.js  settings.mock.js
        │   ├── home.mock.js
        │   └── chatbot.mock.js  chatbot.blocks.js  chatbot.handlers.js  chatbot.helpers.js
        ├── context/                 # 4 provider
        │   ├── AuthContext.jsx      # user / token / role, persist localStorage
        │   ├── CartContext.jsx      # giỏ hàng: đã đăng nhập lưu ở máy chủ, khách lưu localStorage
        │   ├── SettingsContext.jsx  # cài đặt cửa hàng
        │   └── HomeContentContext.jsx # nội dung giao diện trang chủ (bổ sung)
        ├── hooks/
        │   ├── useFetch.js  useDebounce.js  useAvailability.js  useMediaQuery.js
        ├── layouts/
        │   ├── PublicLayout.jsx  AdminLayout.jsx  AuthLayout.jsx
        ├── routes/
        │   ├── PrivateRoute.jsx  AdminRoute.jsx
        ├── components/
        │   ├── ui/          # 24 component nguyên tử
        │   ├── common/      # Header, Footer, ContactBar, SectionTitle, MobileMenu, SocialIcon
        │   ├── home/        # 8 khối trang chủ
        │   ├── services/  products/  booking/  chat/
        │   ├── admin/       # (dùng chung component ui)
        ├── pages/
        │   ├── public/      # 12 trang
        │   ├── customer/    # 6 trang
        │   └── admin/       # 9 trang
        └── utils/
            ├── constants.js   # hằng số dùng chung (ROUTES, status, label)
            ├── format.js      # tiền tệ, ngày giờ, slug, tuổi thú cưng
            ├── validators.js  # zod schema cho mọi form
            ├── pricing.js     # tính giá dịch vụ theo khoảng cân nặng
            └── imageUpload.js # validate + resize + nén ảnh (bổ sung)
```

**Tổng số file nguồn:** 139 file `.js`/`.jsx`.

---

## 4. Routing đầy đủ

| Đường dẫn | Trang | Quyền | Tệp |
| --- | --- | --- | --- |
| `/` | Trang chủ | Công khai | `pages/public/HomePage.jsx` |
| `/dich-vu` | Danh sách dịch vụ | Công khai | `pages/public/ServicesPage.jsx` |
| `/dich-vu/:id` | Chi tiết dịch vụ | Công khai | `pages/public/ServiceDetailPage.jsx` |
| `/san-pham` | Danh sách sản phẩm | Công khai | `pages/public/ProductsPage.jsx` |
| `/san-pham/:slug` | Chi tiết sản phẩm | Công khai | `pages/public/ProductDetailPage.jsx` |
| `/gio-hang` | Giỏ hàng | Công khai | `pages/public/CartPage.jsx` |
| `/tin-tuc` | Tin tức & khuyến mãi | Công khai | `pages/public/NewsPage.jsx` |
| `/lien-he` | Liên hệ | Công khai | `pages/public/ContactPage.jsx` |
| `/khong-co-quyen` | Không có quyền truy cập | Công khai | `pages/public/ForbiddenPage.jsx` |
| `/dat-lich` | Đặt lịch 4 bước | Đăng nhập | `pages/customer/BookingPage.jsx` |
| `/thanh-toan` | Đặt hàng (COD hoặc chuyển khoản QR) | Đăng nhập | `pages/customer/CheckoutPage.jsx` |
| `/tai-khoan` | Hồ sơ cá nhân | Đăng nhập | `pages/customer/ProfilePage.jsx` |
| `/tai-khoan/thu-cung` | Thú cưng của tôi | Đăng nhập | `pages/customer/MyPetsPage.jsx` |
| `/tai-khoan/lich-hen` | Lịch hẹn của tôi | Đăng nhập | `pages/customer/MyAppointmentsPage.jsx` |
| `/tai-khoan/don-hang` | Đơn hàng của tôi | Đăng nhập | `pages/customer/MyOrdersPage.jsx` |
| `/dang-nhap` | Đăng nhập | Khách | `pages/public/LoginPage.jsx` |
| `/dang-ky` | Đăng ký | Khách | `pages/public/RegisterPage.jsx` |
| `/admin` | Dashboard | Admin | `pages/admin/AdminDashboardPage.jsx` |
| `/admin/lich-hen` | Quản lý lịch hẹn | Admin | `pages/admin/AdminAppointmentsPage.jsx` |
| `/admin/dich-vu` | Quản lý dịch vụ | Admin | `pages/admin/AdminServicesPage.jsx` |
| `/admin/san-pham` | Quản lý sản phẩm | Admin | `pages/admin/AdminProductsPage.jsx` |
| `/admin/danh-muc` | Quản lý danh mục | Admin | `pages/admin/AdminCategoriesPage.jsx` |
| `/admin/don-hang` | Quản lý đơn hàng | Admin | `pages/admin/AdminOrdersPage.jsx` |
| `/admin/khach-hang` | Quản lý khách hàng | Admin | `pages/admin/AdminCustomersPage.jsx` |
| `/admin/trang-chu` | **Giao diện trang chủ** | Admin | `pages/admin/AdminHomeContentPage.jsx` |
| `/admin/cai-dat` | Cài đặt cửa hàng | Admin | `pages/admin/AdminSettingsPage.jsx` |
| `*` | 404 | Công khai | `pages/public/NotFoundPage.jsx` |

**Route guard:**
- `routes/PrivateRoute.jsx` — chưa đăng nhập → chuyển `/dang-nhap`, lưu `state.from` để quay lại đúng trang cũ.
- `routes/AdminRoute.jsx` — chưa đăng nhập → `/dang-nhap`; đã đăng nhập nhưng không phải admin → `/khong-co-quyen`.
- Toàn bộ trang dùng `React.lazy` + `Suspense` (fallback `Spinner`).

---

## 5. Hệ thống thiết kế

**Bảng màu** (khai báo trong `tailwind.config.js`):

| Vai trò | Mã | Dùng cho |
| --- | --- | --- |
| `primary` | cam ấm `#F97316` (đủ dải 50-900) | Nút chính, link nổi bật, tab đang chọn |
| `secondary` | xanh ngọc `#0D9488` | Điểm nhấn phụ, huy hiệu, biểu tượng |
| `neutral` | xám xanh (slate) | Chữ, viền, nền |
| `success` / `warning` / `danger` | xanh lá / vàng / đỏ | Trạng thái lịch hẹn, đơn hàng |

**Quy ước hình khối:** lưới 4px, `rounded-xl` cho thẻ, `rounded-lg` cho nút và ô nhập, `shadow-sm` / `shadow-card`, vùng chứa `max-w-7xl` (class `container-page`), lề ngang 16px trên mobile.

**Cột mốc responsive:** 360px (mobile) → 768px (tablet) → 1024px (menu chuyển Drawer) → 1280px (desktop).

**Lớp CSS dùng chung** (`src/index.css`): `.card`, `.input-base`, `.label-base`, `.hide-scrollbar`, animation `typing-bounce`.

---
## 6. Thư viện component dùng chung

### 6.1. `components/ui/` — 24 component nguyên tử

| Component | Mô tả | Props chính |
| --- | --- | --- |
| `Button` | Nút nhiều biến thể | `variant` (primary/secondary/outline/ghost/danger), `size` (sm/md/lg), `loading`, `disabled` |
| `Input` | Ô nhập 1 dòng, có nhãn + lỗi + gợi ý | `label`, `error`, `hint`, forwardRef |
| `Textarea` | Ô nhập nhiều dòng | `label`, `error`, `hint`, `rows`, forwardRef |
| `Select` | Danh sách xuống | `label`, `options` (`{value,label}`), `error` |
| `Checkbox` | Ô tích | `label`, `error` |
| `Radio` | Nút chọn | `label`, `options` |
| `DatePicker` | Chọn ngày | `label`, `value`, `min` |
| `Modal` | Hộp thoại, bẫy focus, đóng bằng Esc | `open`, `onClose`, `title`, `footer` |
| `ConfirmDialog` | Xác nhận hành động | `open`, `onConfirm`, `danger`, `loading` |
| `Drawer` | Panel trượt (menu mobile, giỏ nhanh) | `open`, `onClose`, `side` |
| `Badge` | Nhãn trạng thái | `color` (success/warning/danger/info) |
| `Tabs` | Tabs | `tabs`, `active`, `onChange` |
| `Accordion` | Khối xếp lại | `items` |
| `Pagination` | Phân trang | `page`, `pageSize`, `total`, `onChange` |
| `Breadcrumb` | Đường dẫn | `items` |
| `Table` | Bảng có sắp xếp + dạng thẻ trên mobile | `columns`, `rows`, `sort`, `onSort`, `renderCard` |
| `Card` | Thẻ | tiêu chuẩn |
| `Skeleton` | Khung xương khi tải | `variant` |
| `EmptyState` | Trạng thái rỗng | `icon`, `title`, `description`, `action` |
| `ErrorState` | Trạng thái lỗi + nút thử lại | `message`, `onRetry` |
| `Spinner` | Vòng quay | `className` |
| `Avatar` | Ảnh đại diện | `src`, `name`, `size` |
| `Rating` | Sao đánh giá | `value`, `max` |
| `QuantityInput` | Tăng/giảm số lượng | `value`, `onChange`, `min`, `max` |
| `ImageUploader` | Chọn nhiều ảnh | `value`, `onChange`, `max`, `allowUrl` |
| `ListState` | Bọc 4 trạng thái danh sách | `loading`, `error`, `isEmpty`, `onRetry` |

### 6.2. `components/common/`

`Header` (logo, tìm kiếm, giỏ hàng, menu tài khoản, thanh thông tin cửa hàng), `Footer`, `ContactBar` (Gọi điện / Chỉ đường / Đặt lịch / Zalo / Facebook), `SectionTitle`, `MobileMenu`, `SocialIcon`.

### 6.3. `components/home/` — 8 khối trang chủ

`HeroSlider` (Swiper, đọc banner động từ context), `FeaturedServices`, `GalleryGrid` (lightbox), `FeaturedProducts` (tabs danh mục), `PromoAndReviews`, `CoreValues`, `PricingCard` (+ `PRICING_PLANS`), `QuickContact`.

### 6.4. `components/booking/`

`BookingSteps` (thanh tiến trình 4 bước), `StepService`, `StepPet`, `StepSchedule` (lịch 30 ngày + lưới khung giờ), `StepConfirm`, `PetFormModal`, `RescheduleModal`.

### 6.5. `components/chat/`

`ChatWidget` (nút nổi + khung chat), `ChatBlocks` (render 6 loại thẻ nhúng).

### 6.6. `components/services/` & `components/products/`

`ServiceCard`, `ProductCard`, `CategoryMenu`, `CartDrawer`.

---
## 7. Mô hình dữ liệu và hợp đồng API

> **Đây là phần quan trọng nhất cho backend.** Toàn bộ frontend đã được viết theo đúng hợp đồng dưới đây; backend chỉ cần cài các đường dẫn này là chạy được, **không phải sửa component nào**.

### 7.1. Quy ước chung

- **Base URL:** `VITE_API_URL` (mặc định `http://localhost:5000/api`)
- **Xác thực:** `Authorization: Bearer <token>` — `http.js` tự gắn header vào mọi request.
- **Khi gặp lỗi 401:** `http.js` tự xoá token + user khỏi `localStorage` rồi chuyển về `/dang-nhap`.
- **Định dạng lỗi:** `{ message: string, code: number }` — `message` tiếng Việt để hiển thị thẳng lên UI.
- **Định dạng danh sách:** luôn `{ items: [], total: number, page: number, pageSize: number }`.
- **Ngày giờ:** chuỗi ISO 8601 UTC (`2024-11-25T02:00:00.000Z`). Frontend quy đổi sang `Asia/Ho_Chi_Minh` và hiển thị `dd/MM/yyyy HH:mm`.
- **Tiền tệ:** số nguyên VND (không dùng số thực).

### 7.2. Entity — 12 collection

| Entity | Trường |
| --- | --- |
| `User` | `id, name, email, phone, password, role ('admin'\|'customer'), createdAt` |
| `Pet` | `id, ownerId, name, species ('dog'\|'cat'\|'other'), breed, birthDate, weight, note` |
| `Service` | `id, name, type ('grooming'\|'checkup'\|'vaccine'\|'boarding'), description, duration, image, priceTiers [{ minKg, maxKg, price }], isActive` |
| `Appointment` | `id, userId, petId, serviceId, startTime, endTime, status ('pending'\|'confirmed'\|'completed'\|'cancelled'), note, totalPrice, paymentStatus ('unpaid'\|'paid'), paidAt` |
| `Category` | `id, name, slug` |
| `Product` | `id, name, slug, description, categoryId, petType, brand, price, salePrice, stock, images [{ url }], isActive, isFeatured` |
| `Order` | `id, userId, items [{ productId, name, price, qty }], totalPrice, status ('pending'\|'shipping'\|'completed'\|'cancelled'), address, phone, name, note, paymentStatus, createdAt` |
| `Settings` | `storeName, address, phone, email, openTime, closeTime, capacity, slotStep` |
| `HomeContent` | `banners [{ id, title, subtitle, image, buttonText, buttonLink, secondaryText, secondaryLink, isActive }], galleryImages [string], intro { title, description }, + 9 trường tiêu đề khối (xem 7.3) |
| `News` | `id, title, excerpt, image, type, publishedAt` |

**Quy ước bổ sung:**
- `id` là chuỗi (`usr-1`, `srv-1`, `prd-1`, `ord-1`, `apt-1`, `cat-1`, `pet-1`).
- `priceTiers.maxKg` có thể là `null` = không giới hạn trên.
- `Product.salePrice` là `null` khi không khuyến mãi.
- `images` là mảng object `{ url }` — ảnh đầu tiên là ảnh đại diện.
- Backend **không** trả về trường `password`.

### 7.3. Nội dung giao diện trang chủ — 9 trường tiêu đề

`featuredServicesTitle`, `featuredServicesSubtitle`, `featuredProductsTitle`, `featuredProductsSubtitle`, `galleryTitle`, `gallerySubtitle`, `promoTitle`, `contactTitle`, `contactSubtitle`.

---
### 7.4. Danh sách endpoint đầy đủ

Backend **phải** cài đúng các đường dẫn dưới đây vì frontend đã gọi sẵn.

#### Xác thực (`api/auth.api.js`)

| Method | Đường dẫn | Body / Query | Trả về |
| --- | --- | --- | --- |
| POST | `/auth/register` | `{ name, email, phone, password }` | `{ token, user }` |
| POST | `/auth/login` | `{ email, password }` | `{ token, user }` |
| GET | `/auth/me` | - | `user` |
| PUT | `/users/me` | `{ name, phone }` | `user` |
| PUT | `/users/me/password` | `{ currentPassword, newPassword }` | `{ message }` |
| POST | `/admin/reset-sample-data` | - | `{ message }` |

#### Thú cưng (`api/pets.api.js`)

| Method | Đường dẫn | Trả về |
| --- | --- | --- |
| GET | `/pets` | `pet[]` (chỉ của user đang đăng nhập) |
| POST | `/pets` | `pet` |
| PUT | `/pets/:id` | `pet` |
| DELETE | `/pets/:id` | `{ message }` |

#### Dịch vụ (`api/services.api.js`)

| Method | Đường dẫn | Query / Body | Trả về |
| --- | --- | --- | --- |
| GET | `/services` | `type, search, page, pageSize, includeHidden` | `{ items, total, page, pageSize }` |
| GET | `/services/:id` | - | `service` |
| POST | `/services` | `{ name, type, description, duration, image, priceTiers }` | `service` (Admin) |
| PUT | `/services/:id` | như trên | `service` (Admin) |
| PATCH | `/services/:id/toggle` | - | `service` (Admin) |

#### Đặt lịch (`api/appointments.api.js`)

| Method | Đường dẫn | Query / Body | Trả về |
| --- | --- | --- | --- |
| GET | `/appointments/availability` | `date, serviceId` | `[{ time, available }]` |
| GET | `/appointments/availability/days` | `serviceId` | `[{ date, open, total, status }]` cho 30 ngày tới |
| POST | `/appointments` | `{ serviceId, petId, startTime, note }` | `appointment` |
| GET | `/appointments/me` | `status, page, pageSize` | `{ items, total, page, pageSize }` |
| PUT | `/appointments/:id/cancel` | - | `appointment` |
| PUT | `/appointments/:id/reschedule` | `{ startTime }` | `appointment` |
| GET | `/appointments` | `status, serviceId, date, from, to, search, page, pageSize` | `{ items, total, page, pageSize }` (Admin) |
| PUT | `/appointments/:id/status` | `{ status }` | `appointment` (Admin) |

#### Sản phẩm & danh mục (`api/products.api.js`)

| Method | Đường dẫn | Query / Body | Trả về |
| --- | --- | --- | --- |
| GET | `/products` | `category, petType, minPrice, maxPrice, featured, search, sort, page, pageSize, includeHidden` | `{ items, total, page, pageSize }` |
| GET | `/products/:slug` | - | `product` |
| POST | `/products` | `{ name, categoryId, petType, brand, description, price, salePrice, stock, images, isActive, isFeatured }` | `product` (Admin) |
| PUT | `/products/:id` | như trên | `product` (Admin) |
| DELETE | `/products/:id` | - | `{ message }` (Admin, ẩn sản phẩm) |
| PATCH | `/products/:id/toggle` | `{ isActive?, isFeatured? }` | `product` (Admin) |
| GET | `/categories` | - | `category[]` kèm `productCount` |
| POST | `/categories` | `{ name }` | `category` (Admin) |
| PUT | `/categories/:id` | `{ name }` | `category` (Admin) |
| DELETE | `/categories/:id` | - | `{ message }` (Admin) |

#### Giỏ hàng (`api/cart.api.js`) — yêu cầu đăng nhập

| Method | Đường dẫn | Body | Trả về |
| --- | --- | --- | --- |
| GET | `/cart` | - | `{ items: [{ product, qty }], notices: [string] }` |
| POST | `/cart/items` | `{ productId, qty }` | giỏ mới nhất (cộng dồn) |
| PUT | `/cart/items/:productId` | `{ qty, index? }` | giỏ mới nhất (đặt số lượng) |
| DELETE | `/cart/items/:productId` | - | giỏ mới nhất |
| DELETE | `/cart` | - | giỏ trống |
| POST | `/cart/merge` | `{ items: [{ productId, qty }], mergeId? }` | giỏ sau khi gộp (cùng `mergeId` chỉ gộp một lần) |

#### Đơn hàng (`api/orders.api.js`)

| Method | Đường dẫn | Query / Body | Trả về |
| --- | --- | --- | --- |
| POST | `/orders` | `{ name, phone, address, note, paymentMethod: 'cod' \| 'bank_transfer', items: [{ productId, qty }] }` | `order` |
| GET | `/orders/me` | `status, page, pageSize` | `{ items, total, page, pageSize }` |
| PUT | `/orders/:id/cancel` | - | `order` |
| PUT | `/orders/:id/report-transfer` | - | `order` (khách báo đã chuyển khoản, chưa tính là đã trả) |
| PUT | `/orders/:id/confirm-payment` | - | `order` (Admin xác nhận đã nhận tiền) |
| GET | `/orders` | `status, search, page, pageSize` | `{ items, total, page, pageSize }` (Admin) |
| PUT | `/orders/:id/status` | `{ status }` | `order` (Admin) |

#### Báo cáo (`api/reports.api.js`) — đều yêu cầu role admin

| Method | Đường dẫn | Query | Trả về |
| --- | --- | --- | --- |
| GET | `/admin/reports/summary` | `preset, from, to` | `{ totalRevenue, serviceRevenue, productRevenue, appointmentsTotal, appointmentsCompleted, appointmentsPending, appointmentsCancelled, cancelRate, ordersTotal, newCustomers, comparison: {...} }` |
| GET | `/admin/reports/revenue` | `preset, from, to` | `[{ date, label, service, product }]` |
| GET | `/admin/reports/by-service` | `preset, from, to` | `[{ name, value, percent }]` |
| GET | `/admin/reports/top-products` | `preset, from, to` | `[{ name, qty, revenue }]` (tối đa 5) |
| GET | `/admin/reports/peak-hours` | `preset, from, to` | `[{ hour, count }]` |
| GET | `/admin/reports/low-stock` | `threshold` | `[{ id, name, stock, price }]` |
| GET | `/admin/reports/transactions` | `limit` | `[{ id, type, customer, amount, status, time }]` |

**Giá trị `preset`:** `today` | `week` | `month` | `custom`. Với `custom` dùng thêm `from` và `to` (chuỗi ngày `YYYY-MM-DD`).

#### Cài đặt & quản trị (`api/settings.api.js`)

| Method | Đường dẫn | Body | Trả về |
| --- | --- | --- | --- |
| GET | `/settings` | - | `settings` |
| PUT | `/settings` | `{ storeName, address, phone, email, openTime, closeTime, capacity, slotStep, bankBin, bankAccount, bankHolder }` | `settings` (Admin) |
| GET | `/admin/users` | `search, page, pageSize` | `{ items: [{ id, name, email, phone, createdAt, petCount, appointmentCount, orderCount }], total, page, pageSize }` (Admin) |
| GET | `/admin/users/:id` | - | `{ id, name, email, phone, createdAt, pets, appointments, orders }` (Admin) |

#### Nội dung trang chủ (`api/home.api.js`)

| Method | Đường dẫn | Body | Trả về |
| --- | --- | --- | --- |
| GET | `/home-content` | - | `homeContent` |
| PUT | `/home-content` | `{ banners, galleryImages, intro, ...9 trường tiêu đề }` | `homeContent` (Admin) |

#### Tin tức (`api/news.api.js`)

| Method | Đường dẫn | Body | Trả về |
| --- | --- | --- | --- |
| GET | `/news` | query `type, page, pageSize` | `{ items, total, page, pageSize }`, mới nhất trước |
| GET | `/news/:id` | - | `news` (404 nếu không có) |

#### Chat (`api/chat.api.js`)

| Method | Đường dẫn | Body | Trả về |
| --- | --- | --- | --- |
| POST | `/chat` | `{ message, sessionId, action? }` | `{ sessionId, blocks: [...] }` |

**Cấu trúc `blocks`** — mỗi phần tử có `type`:

| `type` | Trường | Giao diện hiển thị |
| --- | --- | --- |
| `text` | `text` | Đoạn văn bản |
| `slots` | `label, items: [{ value, label, disabled }]` | Chip khung giờ trống, bấm được |
| `products` | `items: [{ id, name, slug, price, image }]` | 2-3 thẻ sản phẩm nhỏ |
| `service` | `id, name, duration, description, image, priceTiers: [{ minKg, maxKg, price, label }], action` | Thẻ dịch vụ kèm bảng giá + nút đặt lịch |
| `confirm` | `title, summary: { date, time }, actions: [{ name, label }]` | Tóm tắt lịch hẹn + 2 nút |
| `appointment` | `title, details: { date, time }` | Thẻ đặt lịch thành công |

**`action` gửi ngược lên bot:** `{ name: 'select_slot' \| 'confirm_appointment' \| 'cancel_appointment', payload: {...} }`.

---
## 8. Quy tắc nghiệp vụ (Business rules)

Backend phải hiện thực đúng các quy tắc sau, vì frontend hiển thị và kiểm tra theo đúng những quy tắc này.

### 8.1. Giá dịch vụ theo khoảng cân nặng

- Mỗi `Service` có mảng `priceTiers: [{ minKg, maxKg, price }]`.
- Tìm tier phù hợp: `weight >= minKg && (maxKg == null || weight <= maxKg)`.
- Không khớp tier nào thì lấy tier cuối cùng.
- Giá hiển thị ở card dịch vụ là **giá thấp nhất** trong các tier.
- Logic dùng chung: `utils/pricing.js` → `findPriceTier()`, `calcServicePrice()`, `tierLabel()`.

### 8.2. Tính giờ trống (`getAvailability`)

- Sinh khung giờ từ `settings.openTime` đến `settings.closeTime`, bước nhảy `settings.slotStep` phút.
- Mỗi khung: `{ time: 'HH:mm', available: boolean }`.
- Khung **còn trống** khi: thời điểm đó chưa qua **và** số lịch hẹn trùng giờ (không tính `cancelled`) **<** `settings.capacity`.
- Backend phải trả về `available: false` cho khung đã đầy (frontend chỉ hiển thị, không tự tính lại).

### 8.3. Chuyển trạng thái lịch hẹn

```
pending  → confirmed | cancelled
confirmed → completed | cancelled
completed → (không)
cancelled → (không)
```

- Chuyển sang `completed` **tự động** đặt `paymentStatus = 'paid'` và ghi `paidAt`.
- Chuyển sang trạng thái không hợp lệ → lỗi `400` với message tiếng Việt.
- Khách **tự hủy** chỉ được khi còn **trên 2 giờ** trước giờ hẹn (`CANCEL_WINDOW_HOURS = 2`), nếu không lỗi `400`.
- Khách **đổi lịch** (`reschedule`) sẽ reset `status` về `pending` và cập nhật `endTime` theo `service.duration`.

### 8.4. Chuyển trạng thái đơn hàng

```
pending   → shipping | cancelled
shipping  → completed | cancelled
completed → (không)
cancelled → (không)
```

- Chuyển sang `completed` → tự đặt `paymentStatus = 'paid'`.
- **Hoàn kho:** khi hủy đơn, cộng lại `qty` vào `stock` của từng sản phẩm trong đơn.
- Khi tạo đơn: **trừ kho** ngay, và **kiểm tra tồn kho** — vượt tồn kho thì lỗi `409`.
- Khách tự hủy chỉ được khi `status === 'pending'`.
- `totalPrice` = tổng `price * qty` với `price` là `salePrice ?? price` tại thời điểm đặt hàng.

### 8.5. Validate dữ liệu đầu vào (theo `utils/validators.js`)

| Trường | Quy tắc |
| --- | --- |
| `name` (đăng ký, hồ sơ) | tối thiểu 2 ký tự |
| `email` | định dạng email hợp lệ |
| `phone` | khớp `^(0|\+84)\d{9,10}$` |
| `password` | tối thiểu 8 ký tự, có chữ cái **và** chữ số |
| `confirmPassword` | phải khớp `password` |
| `pet.weight` | số > 0, tối đa 100 |
| `pet.species` | `dog` \| `cat` \| `other` |
| `service.type` | `grooming` \| `checkup` \| `vaccine` \| `boarding` |
| `service.duration` | số > 0 |
| `service.priceTiers` | tối thiểu 1 tier; các khoảng **không được chồng lấn** |
| `product.salePrice` | phải **nhỏ hơn** `price`; cho phép rỗng (không khuyến mãi) |
| `product.stock` | số >= 0 |
| `settings.capacity` | số nguyên >= 1 |
| `settings.slotStep` | số nguyên >= 15 |
| `settings.openTime` | phải **trước** `closeTime` |

### 8.6. Xác thực và phân quyền

- `password` lưu **dạng băm** (bcrypt), không bao giờ trả về cho client.
- Email phải **duy nhất** — trùng thì lỗi `409`.
- Sai email hoặc mật khẩu → lỗi `401` với message tiếng Việt.
- Các endpoint `/admin/*`, `PUT /services/*`, `PUT /products/*`, `GET /admin/users*` yêu cầu `role === 'admin'`, nếu không → `403`.
- Đăng ký mới tạo user với `role = 'customer'`.

## 9. Dữ liệu mẫu (seed) — để backend tạo dữ liệu ban đầu

Nguồn: `client/src/mocks/seed/`.

| Collection | Số lượng | Nội dung |
| --- | --- | --- |
| `users` | 4 | 1 admin + 3 khách hàng |
| `services` | 10 | 4 grooming, 2 checkup, 2 vaccine, 2 boarding — mỗi dịch vụ 4 tier cân nặng |
| `categories` | 6 | Thức ăn hạt, Cát vệ sinh, Pate & Sữa, Đồ chơi, Phụ kiện, Vệ sinh |
| `products` | 30 | có sản phẩm khuyến mãi, hết hàng (2), sắp hết hàng |
| `pets` | 7 | 3 cho khách 1, 2 cho khách 2, 2 cho khách 3 |
| `appointments` | 60 | trải trong 90 ngày, đủ 4 trạng thái, có `totalPrice` sẵn |
| `orders` | 40 | trải trong 90 ngày, đủ 4 trạng thái |
| `news` | 6 | giống seed của server |
| `settings` | 1 | storeName PawCare, capacity 3, slotStep 30, 08:00-20:00 |
| `home` | 1 | 3 banner + 6 ảnh gallery + tiêu đề các khối |

### Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị | `admin@pawcare.vn` | `admin123` |
| Khách hàng | `anh@gmail.com` | `khach123` |
| Khách hàng | `ngoc@gmail.com` | `khach123` |
| Khách hàng | `long@gmail.com` | `khach123` |

### Bảng giá mẫu (service `srv-1`, Tắm & Grooming cơ bản)

| Khoảng cân nặng | Giá |
| --- | --- |
| 0 - 5 kg | 180.000 đ |
| 5 - 10 kg | 250.000 đ |
| 10 - 20 kg | 320.000 đ |
| 20 - 60 kg | 420.000 đ |

### Cài đặt cửa hàng mặc định

```json
{
  "storeName": "PawCare",
  "address": "123 Nguyễn Văn Linh, Phường 7, Quận 5, TP. Hồ Chí Minh",
  "phone": "0909 123 456",
  "email": "contact@pawcare.vn",
  "openTime": "08:00",
  "closeTime": "20:00",
  "capacity": 3,
  "slotStep": 30
}
```

---
## 10. Chuyển đổi từ mock sang backend thật

### 10.1. Cách chuyển (3 bước)

```bash
# 1. Tạo file .env trong client/
cp .env.example .env

# 2. Sửa .env
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=false
VITE_STORE_NAME=PawCare

# 3. Chạy lại dev server
npm run dev
```

**Không cần sửa component nào.** Toàn bộ màn hình chỉ gọi qua `src/api/*.api.js`; mỗi hàm tự chọn mock hay axios dựa trên `USE_MOCK`.

### 10.2. Cơ chế chuyển đổi

Trong mỗi file `api/*.api.js`:

```js
import { USE_MOCK } from '../utils/constants'
import { mockGetServices } from '../mocks/services.mock'

export function getServices(params = {}) {
  if (USE_MOCK) return mockGetServices(params)
  return http.get('/services', { params }).then((r) => r.data)
}
```

### 10.3. Bảng đối chiếu nhanh

| Nhóm | File `api/` | Mock tương ứng |
| --- | --- | --- |
| Xác thực | `auth.api.js` | `mocks/auth.mock.js` |
| Thú cưng | `pets.api.js` | `mocks/pets.mock.js` |
| Dịch vụ | `services.api.js` | `mocks/services.mock.js` |
| Đặt lịch | `appointments.api.js` | `mocks/appointments.mock.js` |
| Sản phẩm & danh mục | `products.api.js` | `mocks/products.mock.js`, `mocks/categories.mock.js` |
| Đơn hàng | `orders.api.js` | `mocks/orders.mock.js` |
| Báo cáo | `reports.api.js` | `mocks/reports.mock.js` |
| Cài đặt & user | `settings.api.js` | `mocks/settings.mock.js` |
| Trang chủ | `home.api.js` | `mocks/home.mock.js` |
| Chat | `chat.api.js` | `mocks/chatbot.mock.js` |

---
## 11. Chức năng chi tiết từng trang

### 11.1. Trang công khai

**Trang chủ `/`** — 8 khối: Hero slider (Swiper tự chuyển 5s, nút "Đặt lịch ngay" + "Xem sản phẩm") · Dịch vụ nổi bật (4 card) · Thư viện ảnh cửa hàng (bấm phóng to) · Sản phẩm bán chạy (tabs 6 danh mục) · Khuyến mãi & phản hồi · Giới thiệu + 4 giá trị cốt lõi · Bảng giá combo (3 gói) · Liên hệ nhanh (form + bản đồ).

**Dịch vụ `/dich-vu`** — lọc theo 4 loại (Spa/Grooming, Khám, Tiêm phòng, Lưu trú), card hiện giá từ + thời lượng. **Chi tiết `/dich-vu/:id`** — ảnh, mô tả, thời lượng, bảng giá theo khoảng cân nặng, nút "Đặt lịch dịch vụ này" mang `?serviceId=` sang trang đặt lịch.

**Sản phẩm `/san-pham`** — ô tìm kiếm (debounce 300ms), lọc danh mục / loài thú / khoảng giá / sắp xếp (mới nhất, giá tăng, giá giảm, tên A-Z), phân trang 12 trang/page, bộ lọc trong Drawer trên mobile, **giữ bộ lọc trên URL** (`?category=&petType=&sort=&page=`). **Chi tiết `/san-pham/:slug`** — thư viện ảnh, giá + giá khuyến mãi, tồn kho (hết hàng thì khoá nút mua), mô tả, QuantityInput, thêm vào giỏ, sản phẩm liên quan.

**Giỏ hàng `/gio-hang`** — lưu `localStorage`, đổi số lượng (giới hạn theo tồn kho), xoá, tạm tính, Drawer xem nhanh khi thêm hàng.

**Đặt hàng `/thanh-toan`** — form họ tên / điện thoại / địa chỉ / ghi chú, **chọn COD hoặc chuyển khoản** (chuyển khoản thì trang cảm ơn và chi tiết đơn hiện mã VietQR, component `orders/TransferPanel`), cột tóm tắt đơn, sau khi đặt hiện trang cảm ơn kèm mã đơn và xoá giỏ.

**Tin tức `/tin-tuc`** — bài viết dạng thẻ lấy từ `GET /news`, lọc theo loại bằng tab (giữ trên URL `?type=`), phân trang 9 bài.

**Liên hệ `/lien-he`** — thông tin cửa hàng, giờ mở cửa, bản đồ, form gửi tin nhắn.

**Đăng nhập `/dang-nhap`** — email, mật khẩu, hiện/ẩn mật khẩu, thông báo lỗi rõ ràng, quay lại trang trước đó sau khi đăng nhập. **Đăng ký `/dang-ky`** — họ tên, email, điện thoại, mật khẩu, nhập lại mật khẩu.

**404** — thông báo thân thiện + nút về trang chủ.

### 11.2. Khu vực khách hàng

**Đặt lịch `/dat-lich`** — quy trình **4 bước** với thanh tiến trình, giữ dữ liệu khi quay lại bước trước:

1. **Chọn dịch vụ** — có thể đã chọn sẵn từ `?serviceId=` của trang chi tiết.
2. **Chọn thú cưng** — từ hồ sơ của khách, có nút thêm nhanh thú cưng mới ngay trong bước này; **giá tính theo cân nặng** thú cưng đã chọn.
3. **Chọn ngày và giờ** — lịch 30 ngày (không cho chọn ngày đã qua), lưới khung giờ từ `useAvailability(date, serviceId)`; khung đầy hiển thị mờ gạch ngang không bấm được; có trạng thái đang tải (skeleton) và rỗng ("Hôm nay đã hết chỗ, vui lòng chọn ngày khác"). Mỗi ngày ghi sẵn "Còn chỗ", "Sắp kín" hoặc "Hết chỗ". Trang chi tiết dịch vụ dùng lại phần này ở khối "Lịch còn trống" (không cần đăng nhập); bấm giờ thì mở `/dat-lich?serviceId=&date=&time=` với giờ chọn sẵn.
4. **Xác nhận** — tóm tắt dịch vụ, thú cưng, thời gian, giá + ô ghi chú; thành công chuyển sang `/tai-khoan/lich-hen` kèm toast.

**Hồ sơ cá nhân `/tai-khoan`** — sửa họ tên, số điện thoại; đổi mật khẩu (yêu cầu mật khẩu hiện tại).

**Thú cưng `/tai-khoan/thu-cung`** — danh sách thẻ (tên, loài, giống, tuổi tính từ ngày sinh, cân nặng, ghi chú); thêm / sửa / xoá trong `Modal` có validate; xoá phải qua `ConfirmDialog`.

**Lịch hẹn `/tai-khoan/lich-hen`** — tab Sắp tới / Đã hoàn thành / Đã hủy, mỗi thẻ có `Badge` trạng thái; nút **Hủy** (chỉ khi còn trên 2 giờ) và **Đổi lịch** (mở lại bước chọn giờ).

**Đơn hàng `/tai-khoan/don-hang`** — danh sách + chi tiết đơn, trạng thái theo dõi dạng các mốc (Chờ xử lý → Đang giao → Hoàn thành / Đã hủy); cho hủy khi còn "Chờ xử lý".

### 11.3. Trang quản trị

**Dashboard `/admin`** — bộ lọc thời gian (Hôm nay / 7 ngày / Tháng này / Tùy chọn) · 6 thẻ KPI có so sánh kỳ trước · 5 biểu đồ Recharts: đường doanh thu theo ngày, tròn tỷ trọng dịch vụ/sản phẩm, cột ngang top dịch vụ, cột ngang top sản phẩm, cột khung giờ đông khách · bảng sản phẩm sắp hết hàng · danh sách giao dịch gần đây.

**Lịch hẹn `/admin/lich-hen`** — bảng + chế độ xem lịch tuần, lọc theo ngày/trạng thái/dịch vụ, đổi trạng thái theo luồng (bước xác nhận "đã thu tiền" khi hoàn thành), xem chi tiết trong Drawer, **xuất CSV**.

**Dịch vụ `/admin/dich-vu`** — bật/tắt hiển thị nhanh bằng công tắc; form: tên, loại, mô tả, thời lượng, **ảnh (dán URL hoặc tải từ máy)**, bảng giá theo khoảng cân nặng (thêm/xoá dòng, chặn khoảng chồng lấn).

**Sản phẩm `/admin/san-pham`** — ảnh nhỏ, tồn kho tô đỏ khi sắp hết, cờ nổi bật/hiển thị, tìm kiếm và lọc danh mục, form có `ImageUploader` (tối đa 5 ảnh, jpg/png/webp, mỗi ảnh ≤ 2MB), slug tự sinh từ tên.

**Danh mục `/admin/danh-muc`** — thêm/sửa/xoá; **không cho xoá danh mục đang có sản phẩm**.

**Đơn hàng `/admin/don-hang`** — lọc trạng thái, xem chi tiết trong Drawer, đổi trạng thái theo luồng (hoàn thành sẽ ghi nhận đã thanh toán).

**Khách hàng `/admin/khach-hang`** — danh sách kèm số thú cưng / lịch hẹn / đơn hàng, Drawer xem toàn bộ lịch sử.

**Giao diện trang chủ `/admin/trang-chu`** — chỉnh sửa **banner hero slider** (tiêu đề, mô tả, ảnh, nút bấm + liên kết, bật/tắt, thêm/xoá), **ảnh không gian cửa hàng**, **tiêu đề 9 khối**, **phần giới thiệu về PawCare**. Mọi ảnh nhập bằng dán URL hoặc tải từ máy.

**Cài đặt `/admin/cai-dat`** — tên cửa hàng, địa chỉ, điện thoại, email, giờ mở/đóng cửa, `capacity`, `slotStep`; kèm nút đặt lại dữ liệu mẫu.

---
## 12. ChatWidget

Nút nổi ở góc phải dưới, có mặt trên **mọi trang khách** (không có trong trang admin).

**Giao diện:**
- Nút mở chat hình tròn, đặt cao hơn `ContactBar` trên mobile để không chồng lên nhau.
- Khung chat: mobile mở toàn màn hình, desktop là cửa sổ cố định ~380 × 560px.
- Tin nhắn: bong bóng khác màu cho khách và bot, hiển thị giờ gửi, tự cuộn tới đầu câu trả lời mới.
- Lời chào + 10 gợi ý nhanh (chip bấm được): chăm sóc, dấu hiệu bệnh, khẩu phần, đồ ăn cấm, khẩn cấp, lịch trống, đặt lịch, bảng giá, giờ mở cửa, sản phẩm.
- Trạng thái: đang gõ (3 chấm động), đang gửi, lỗi mạng ("Chatbot đang bận" + nút gửi lại + link đặt lịch), hết lượt gửi (giới hạn **12 tin/phút**).
- Nút xoá cuộc trò chuyện, nút đóng (mọi kích thước màn hình); lịch sử lưu `sessionStorage` (key `pawcare.chat.v1`) để không mất khi chuyển trang.
- Nhập: Enter gửi, Shift+Enter xuống dòng, giới hạn **500 ký tự** có bộ đếm, không gửi tin rỗng.

**Bot giả** (`mocks/chatbot.mock.js`) dùng chung kiến thức và cách hiểu câu hỏi với server (bản sao ở `mocks/chat/`), chỉ khác nguồn dữ liệu là `localStorage`:

| Nhóm câu hỏi | Ví dụ | Phản hồi |
| --- | --- | --- |
| Chăm sóc, huấn luyện | "tắm cho chó con thế nào", "meo rung long" | Thẻ hướng dẫn, bài viết, sản phẩm hoặc dịch vụ liên quan |
| Dấu hiệu bệnh | "chó bị tiêu chảy" | Cách chăm tại nhà và khi nào cần gặp bác sĩ |
| Khẩn cấp | "chó vừa ăn sô cô la", "mèo không tiểu được" | Thẻ đỏ các bước làm ngay và nút gọi |
| Đồ ăn | "mèo uống sữa được không" | Được, hạn chế hoặc cấm, kèm lý do |
| Khẩu phần, tuổi | "chó 8 kg 2 tuổi ăn bao nhiêu" | Số gram và kcal mỗi ngày, tuổi người tương đương |
| Bé của khách | "Milo ăn bao nhiêu" | Tư vấn theo hồ sơ thú cưng (cần đăng nhập) |
| Cửa hàng | giá, giờ mở cửa, đặt lịch, đơn hàng, ưu đãi | Dữ liệu thật của cửa hàng |
| Lịch trống | "mai 3h chiều còn chỗ khám không" | Giờ trống thật, bấm để đặt |
| Câu nối tiếp | "còn mèo thì sao?" | Giữ chủ đề của câu trước |

---
## 13. Chất lượng kỹ thuật

### 13.1. Accessibility

- Thẻ ngữ nghĩa `header` / `nav` / `main` / `footer`, mọi ảnh có `alt`.
- Nút chỉ có biểu tượng luôn có `aria-label`; điều hướng bằng bàn phím được, có vòng focus rõ.
- `Modal` bẫy focus và đóng bằng phím `Esc`; `Drawer` cũng đóng bằng `Esc`.
- Bảng dùng `scope="col"` cho tiêu đề cột.

### 13.2. Hiệu năng

- Tất cả trang dùng `React.lazy` — tách bundle theo trang.
- `vite.config.js` tách chunk thủ công: `react`, `forms`, `charts`, `slider`, `map`.
- Ảnh dùng `loading="lazy"` (trừ banner hero).
- `useDebounce` 300ms cho ô tìm kiếm sản phẩm.

### 13.3. Trạng thái giao diện

Mọi danh sách có đủ **4 trạng thái**: đang tải (skeleton), có dữ liệu, rỗng (`EmptyState`), lỗi (`ErrorState` + nút thử lại). Dùng chung qua `components/ui/ListState.jsx`.

### 13.4. Kiểm thử

| Lệnh | Kết quả |
| --- | --- |
| `npm run build` | thành công, không lỗi |
| `npx oxlint src` | **0 lỗi, 0 cảnh báo** trên 139 file |

### 13.5. Các lỗi đã sửa trong quá trình build (để backend tránh lặp lại)

| Lỗi | Nguyên nhân | Cách sửa |
| --- | --- | --- |
| `Table is not defined` | `AdminProductsPage` dùng `<Table>` mà không import | Thêm `import Table from '../../components/ui/Table'` |
| `Button is not defined` | `ChatWidget` dùng `<Button>` trong nhánh lỗi mà không import | Thêm `import Button from '../ui/Button'` |
| `salePrice` = 0 khi để trống | `z.coerce.number()` biến `""` thành `0` | Dùng `z.preprocess` để chuyển `""` thành `undefined` |
| Trang thú cưng crash | `useEffect` gọi `reset` trước khi `useForm` khai báo (temporal dead zone) | Chuyển `useForm` lên trước `useEffect` |
| `no-undef` báo nhầm `window`/`document` | oxlint thiếu khai báo env | Thêm `.oxlintrc.json` với `env: { browser: true, es2024: true }` |
| Cảnh báo chunk > 500kB | Recharts gộp vào chunk chính | Tách `manualChunks` trong `vite.config.js` |

---
## 14. Hướng dẫn chạy dự án

```bash
cd client
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://localhost:5173
```

| Lệnh | Tác dụng |
| --- | --- |
| `npm run dev` | Chạy dev server (Vite, port 5173) |
| `npm run build` | Build production vào `dist/` |
| `npm run preview` | Xem bản build |
| `npm run lint` | Chạy oxlint |

**Đặt lại dữ liệu mẫu:** xoá key `pawcare.db.v1` trong DevTools → Application → Local Storage, hoặc bấm nút "Đặt lại dữ liệu mẫu" ở `/admin/cai-dat`.

**Các key trong `localStorage`:**

| Key | Nội dung |
| --- | --- |
| `pawcare.db.v1` | toàn bộ dữ liệu giả (11 collection) |
| `pawcare.session.v1` | phiên đăng nhập (`{ token, userId }`) |
| `pawcare.token` | token đăng nhập |
| `pawcare.user` | thông tin user đang đăng nhập |
| `pawcare.cart.v1` | giỏ hàng |
| `pawcare.chat.v1` | lịch sử chat (sessionStorage) |

---

## 15. Tóm tắt cho backend

Frontend đã sẵn sàng. Backend cần làm:

1. **Dựng** REST API theo đúng **mục 7.4** (47 endpoint).
2. **Hiện thực** các quy tắc nghiệp vụ ở **mục 8** — đặc biệt là tính giờ trống theo `capacity`, luồng trạng thái, hoàn kho khi huỷ đơn, và giá theo khoảng cân nặng.
3. **Tạo collection** theo **mục 7.2** và seed dữ liệu mẫu ở **mục 9**.
4. **Trả lỗi** đúng định dạng `{ message, code }` với message tiếng Việt, và danh sách theo `{ items, total, page, pageSize }`.
5. **Băm mật khẩu** bằng bcrypt, kiểm tra `role` cho các endpoint admin.
6. **CORS** cho phép origin `http://localhost:5173` và header `Authorization`.
7. **Đặt `VITE_USE_MOCK=false`** trong `client/.env` khi backend sẵn sàng.

Tài liệu chi tiết để giao cho nhóm backend: [`PROMPT_BACKEND.md`](./PROMPT_BACKEND.md).

---

<div align="center">

**PawCare — Frontend hoàn thành** · 26 trang · 139 file nguồn · 0 lỗi lint · build sạch

</div>
