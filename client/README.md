# PawCare - Website chăm sóc thú cưng (Frontend)

Frontend hoàn chỉnh cho website chăm sóc thú cưng **PawCare**: đặt lịch dịch vụ (spa, grooming,
khám bệnh, tiêm phòng, lưu trú), cửa hàng sản phẩm (thức ăn, đồ chơi, phụ kiện), chatbot tư vấn và
trang quản trị.

Toàn bộ dữ liệu chạy bằng **lớp giả lập (mock)** có hình dạng giống hệt API thật, nên có thể demo
ngay mà chưa cần backend. Khi có backend MERN, chỉ cần đổi biến môi trường là chạy được.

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

**Backend** (terminal 1) — Node.js + Express + MongoDB, cổng `5000`:

```bash
cd server
npm install
cp .env.example .env
npm run seed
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

> `VITE_USE_MOCK=true` (mặc định): chạy bằng dữ liệu giả trong `localStorage`, không cần backend.
> `VITE_USE_MOCK=false`: gọi API thật tại `VITE_API_URL`. Không cần sửa component nào.
> Chi tiết backend: [`server/README.md`](../server/README.md) ở thư mục gốc repo.

Lệnh khác:

| Lệnh | Mục đích |
| --- | --- |
| `npm run dev` | Chạy môi trường phát triển (Vite, cổng 5173) |
| `npm run build` | Đóng gói bản production vào `dist/` |
| `npm run preview` | Xem thử bản build đã đóng gói |
| `npm run lint` | Kiểm tra lỗi/cảnh báo bằng oxlint |

> Lần chạy đầu tiên dữ liệu mẫu được sinh tự động và lưu vào `localStorage` (khoá `pawcare.db.v1`).
> Nếu muốn lấy lại dữ liệu sạch: **Admin → Cài đặt → Đặt lại dữ liệu mẫu**, hoặc xoá khoá
> `pawcare.db.v1` trong DevTools.

---

## 2. Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị | `admin@pawcare.vn` | `admin123` |
| Khách hàng | `anh@gmail.com` | `khach123` |
| Khách hàng | `ngoc@gmail.com` | `khach123` |
| Khách hàng | `long@gmail.com` | `khach123` |

- Khách hàng đăng nhập vào `/admin` sẽ thấy trang **"Không có quyền truy cập"**.
- Chưa đăng nhập mà mở trang cần quyền sẽ bị chuyển về `/dang-nhap` và quay lại đúng trang cũ sau
  khi đăng nhập thành công.

---

## 3. Chuyển từ dữ liệu giả sang backend thật

Mọi màn hình chỉ gọi qua `src/api/*.api.js`. Mỗi hàm trong đó tự quyết định dùng mock hay axios
theo biến môi trường, nên **không phải sửa component nào**.

```env
# .env
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:5000/api
```

Khi `VITE_USE_MOCK=false`, `src/api/http.js` (axios instance) được dùng thay cho `src/mocks/`:

| Nhóm | Hàm → đường dẫn backend |
| --- | --- |
| Xác thực | `register` → `POST /auth/register`; `login` → `POST /auth/login`; `getMe` → `GET /auth/me`; `updateProfile` → `PUT /users/me`; `changePassword` → `PUT /users/me/password` |
| Thú cưng | `getMyPets`, `createPet`, `updatePet`, `deletePet` → `/pets` |
| Dịch vụ | `getServices` → `GET /services`; `getService(id)` → `GET /services/:id`; admin: `create/update/toggle` |
| Đặt lịch | `getAvailability(date, serviceId)` → `GET /appointments/availability`; `createAppointment` → `POST /appointments`; `getMyAppointments`; `cancelAppointment`; `rescheduleAppointment`; admin: `getAppointments`, `updateAppointmentStatus` |
| Sản phẩm | `getProducts(params)`, `getProduct(slug)` → `GET /products`; admin CRUD; `getCategories` → `GET /categories` |
| Đơn hàng | `createOrder` → `POST /orders`; `getMyOrders` → `GET /orders/me`; admin: `getOrders`, `updateOrderStatus` |
| Báo cáo | `getSummary`, `getRevenue`, `getByService`, `getTopProducts`, `getPeakHours`, `getLowStock`, `getRecentTransactions` → `/admin/reports/*` |
| Cài đặt | `getSettings` → `GET /settings`; `updateSettings` → `PUT /settings` |
| Nội dung trang chủ | `getHomeContent` → `GET /home-content`; `updateHomeContent` → `PUT /home-content` |
| Chat | `sendMessage` → `POST /chat` |

Quy ước chung:

- Danh sách luôn trả về `{ items, total, page, pageSize }`.
- Lỗi có dạng `{ message, code }` (thông điệp tiếng Việt).
- `http.js` tự gắn `Authorization: Bearer <token>` và khi gặp `401` sẽ đăng xuất rồi chuyển về
  `/dang-nhap`.
- Chatbot: đổi `src/api/chat.api.js` là nối được chatbot thật; bot giả nằm ở `src/mocks/chatbot.*`.

---

## 4. Cấu trúc thư mục

```text
client/
├── .env.example
├── index.html
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── src/
    ├── main.jsx                 # điểm vào, provider (Auth/Cart/Settings/Toast)
    ├── App.jsx                  # khai báo router (lazy + route lồng nhau)
    ├── api/                     # lớp gọi dữ liệu: mock hoặc axios
    │   ├── http.js              # axios instance + interceptor
    │   └── auth.api.js pets.api.js services.api.js appointments.api.js
    │       products.api.js orders.api.js reports.api.js settings.api.js chat.api.js
    ├── mocks/                   # dữ liệu giả và hàm giả lập API
    │   ├── seed/                # dữ liệu mẫu: users, services, products, orders...
    │   └── *.mock.js
    ├── context/                 # AuthContext, CartContext, SettingsContext
    ├── hooks/                   # useFetch, useDebounce, useAvailability, useMediaQuery
    ├── layouts/                 # PublicLayout, AdminLayout, AuthLayout
    ├── routes/                  # PrivateRoute, AdminRoute
    ├── components/
    │   ├── ui/                  # Button, Input, Modal, Badge, Table, Skeleton, Pagination...
    │   ├── common/              # Header, Footer, ContactBar, MobileMenu, SectionTitle
    │   ├── home/                # HeroSlider, FeaturedServices, GalleryGrid, PricingCard...
    │   ├── services/ products/ booking/ chat/
    ├── pages/
    │   ├── public/              # Trang chủ, dịch vụ, sản phẩm, giỏ hàng, liên hệ, 404
    │   ├── customer/            # Đặt lịch, thanh toán, hồ sơ, thú cưng, lịch hẹn, đơn hàng
    │   └── admin/               # Dashboard + 8 trang quản lý
    └── utils/                   # constants.js, format.js, validators.js, pricing.js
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
| `/dat-lich` | Đặt lịch 4 bước | Đã đăng nhập |
| `/thanh-toan` | Đặt hàng COD | Đã đăng nhập |
| `/tai-khoan` | Hồ sơ cá nhân | Đã đăng nhập |
| `/tai-khoan/thu-cung` | Thú cưng của tôi | Đã đăng nhập |
| `/tai-khoan/lich-hen` | Lịch hẹn của tôi | Đã đăng nhập |
| `/tai-khoan/don-hang` | Đơn hàng của tôi | Đã đăng nhập |
| `/admin` | Dashboard | Admin |
| `/admin/lich-hen` | Quản lý lịch hẹn | Admin |
| `/admin/dich-vu` | Quản lý dịch vụ | Admin |
| `/admin/san-pham` | Quản lý sản phẩm | Admin |
| `/admin/danh-muc` | Quản lý danh mục | Admin |
| `/admin/don-hang` | Quản lý đơn hàng | Admin |
| `/admin/khach-hang` | Quản lý khách hàng | Admin |
| `/admin/trang-chu` | Giao diện trang chủ | Admin |
| `/admin/cai-dat` | Cài đặt cửa hàng | Admin |

---

## 6. Tính năng chính

### Khách hàng

- **Trang chủ:** slider hero (Swiper), dịch vụ nổi bật, thư viện ảnh cửa hàng, sản phẩm bán chạy theo
  danh mục, khuyến mãi & phản hồi, giá trị cốt lõi, bảng giá combo, form tư vấn + bản đồ.
- **Dịch vụ:** lọc theo loại, chi tiết có bảng giá theo khoảng cân nặng và nút đặt lịch kèm
  `serviceId`.
- **Sản phẩm:** tìm kiếm (debounce 300ms), lọc danh mục / loài thú cưng / khoảng giá, sắp xếp, phân
  trang 12; bộ lọc nằm trong Drawer trên mobile; bộ lọc giữ trên URL.
- **Giỏ hàng & COD:** giỏ lưu `localStorage`, đổi số lượng không vượt tồn kho, drawer giỏ nhanh,
  checkout COD, sau khi đặt hiện mã đơn và xoá giỏ.
- **Đặt lịch 4 bước:** chọn dịch vụ → chọn thú cưng (thêm nhanh ngay trong bước này) → chọn ngày và
  khung giờ trống → xác nhận. Giá tính theo cân nặng; khung giờ đã đầy bị mờ và không bấm được.
- **Khu vực tài khoản:** hồ sơ cá nhân (đổi mật khẩu), thú cưng (thêm/sửa/xoá), lịch hẹn (hủy khi
  còn trên 2 giờ, đổi lịch), đơn hàng (hủy khi còn "Chờ xử lý").
- **ChatWidget:** nút nổi, bot giả nhận diện từ khoá tiếng Việt, thẻ nhúng `slots` / `products` /
  `service` / `confirm` / `appointment`, lịch sử lưu `sessionStorage`, giới hạn 500 ký tự và số tin
  mỗi phút.

### Quản trị

- **Dashboard:** bộ lọc khoảng thời gian, thẻ KPI có so sánh kỳ trước, biểu đồ doanh thu theo ngày
  (đường), tỷ trọng dịch vụ/sản phẩm (tròn), top dịch vụ & sản phẩm (ngang), khung giờ đông khách
  (cột), bảng sắp hết hàng, giao dịch gần đây, xuất CSV.
- **Lịch hẹn:** bảng + lưới lịch tuần, lọc trạng thái/dịch vụ, đổi trạng thái `pending → confirmed →
  completed` (có bước xác nhận "đã thu tiền") hoặc `cancelled`, xem chi tiết trong Drawer, xuất CSV.
- **Dịch vụ:** bật/tắt hiển thị nhanh, form có bảng giá theo khoảng cân nặng (thêm/xoá dòng, chặn
  khoảng chồng lấn), ảnh dịch vụ nhập bằng **dán URL hoặc tải ảnh từ máy** (`ImageUploader`).
- **Sản phẩm:** ảnh nhỏ, tồn kho tô đỏ khi sắp hết, cờ nổi bật/hiển thị, tìm kiếm và lọc danh mục,
  form có `ImageUploader` (tối đa 5 ảnh, jpg/png/webp, mỗi ảnh ≤ 2MB, kiểm tra ngay trên giao diện),
  slug tự sinh từ tên.
- **Danh mục:** thêm/sửa/xoá; danh mục đang có sản phẩm sẽ không xoá được.
- **Đơn hàng:** lọc trạng thái, xem chi tiết trong Drawer, đổi trạng thái `pending → shipping →
  completed` hoặc `cancelled` (hoàn thành sẽ ghi nhận đã thanh toán).
- **Khách hàng:** danh sách kèm số thú cưng / lịch hẹn / đơn hàng, Drawer xem toàn bộ lịch sử.
- **Cài đặt:** tên cửa hàng, địa chỉ, điện thoại, email, giờ mở/đóng cửa, `capacity` (số chỗ làm
  việc đồng thời) và `slotStep` (độ dài khung giờ) — hai giá trị này ảnh hưởng trực tiếp lưới giờ
  trống ở trang đặt lịch. Kèm nút đặt lại dữ liệu mẫu.
- **Giao diện trang chủ** (`/admin/trang-chu`): chỉnh sửa **banner hero slider** (tiêu đề, mô tả, ảnh,
  nút bấm và liên kết, bật/tắt từng banner), **ảnh không gian cửa hàng**, **tiêu đề các khối** và
  **phần giới thiệu về PawCare**. Mọi ảnh nhập bằng dán URL hoặc tải từ máy. Nội dung lưu vào
  `localStorage` (`db.home`) và trang chủ đọc động qua `HomeContentProvider`.

---

## 7. Hệ thống thiết kế

- Màu: `primary` (cam `#F97316`), `secondary` (xanh ngọc `#0D9488`), `neutral` (xám xanh), và bộ
  `success` / `warning` / `danger`. Không viết mã màu rải rác trong component.
- Font: **Be Vietnam Pro** (Google Fonts, `display=swap`) - hỗ trợ tốt tiếng Việt có dấu.
- Bo góc `rounded-xl` cho thẻ, `rounded-lg` cho nút/ô nhập, bóng nhẹ `shadow-sm`, vùng chứa
  `max-w-7xl`.
- Mobile-first: kiểm tra ở 360px / 768px / 1280px. Menu dưới 1024px thành Drawer; bảng admin trên
  mobile chuyển thành danh sách thẻ; lưới sản phẩm 2 cột (mobile) → 3 (tablet) → 4 (desktop).
- Tiền tệ dùng `Intl.NumberFormat('vi-VN')` kèm "đ"; ngày giờ theo múi giờ `Asia/Ho_Chi_Minh`,
  hiển thị `dd/MM/yyyy HH:mm`.
- Mọi danh sách có đủ 4 trạng thái: đang tải (skeleton), có dữ liệu, rỗng, lỗi (kèm nút thử lại).

### Accessibility

- Thẻ ngữ nghĩa `header` / `nav` / `main` / `footer`, mọi ảnh có `alt`.
- Nút chỉ có biểu tượng luôn có `aria-label`; điều hướng bằng bàn phím được và có vòng focus rõ.
- `Modal` bẫy focus, đóng bằng phím `Esc`; `Drawer` cũng đóng bằng `Esc`.

---

## 8. Công nghệ dùng

| Mục đích | Thư viện |
| --- | --- |
| Nền tảng | React 18 + Vite 6 |
| Điều hướng | React Router DOM v6 (`lazy` + route lồng nhau) |
| Giao diện | Tailwind CSS 3, icon `lucide-react` |
| Gọi API | axios (một instance dùng chung) |
| Trạng thái toàn cục | React Context + `useReducer` (không dùng Redux) |
| Form | `react-hook-form` + `zod` |
| Slider | Swiper |
| Biểu đồ | Recharts |
| Bản đồ | `react-leaflet` + Leaflet |
| Ngày giờ | `dayjs` (`utc`, `timezone`, `customParseFormat`) |
| Thông báo | `react-hot-toast` |
| SEO | `react-helmet-async` |
| Chất lượng mã | ESLint + Prettier (kiểm tra bằng `oxlint`) |

---

## 9. Ghi chú cho nhóm phát triển

- Component chỉ hiển thị; việc lấy dữ liệu nằm ở `api/` và hook, logic dùng chung nằm ở `hooks/` và
  `utils/`. Trang **không** import trực tiếp dữ liệu mẫu.
- Tên biến/hàm/tệp bằng tiếng Anh; chữ hiển thị trên giao diện bằng tiếng Việt; hằng số dùng nhiều
  lần gom vào `utils/constants.js`.
- Mẫu dữ liệu giả có chủ đích (email trùng, hết hàng, khung giờ đã đầy) để dùng thử các thông báo lỗi.
- Khi nối backend thật, giữ nguyên hình dạng dữ liệu trả về từ `src/mocks/` để không phải sửa UI.
