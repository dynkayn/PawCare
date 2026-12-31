# Prompt triển khai Backend: PawCare API

> **Cách dùng:** dán toàn bộ nội dung file này vào Claude Code / Cursor cùng với tài liệu
> [`TOAN_BO_FRONTEND.md`](./TOAN_BO_FRONTEND.md), rồi yêu cầu build backend theo từng giai đoạn ở cuối file.
>
> Ngày cập nhật: 07/12/2026 · Phiên bản 1.0 · Tương thích frontend PawCare đã hoàn thành

---

## 1. Vai trò và mục tiêu

Bạn là senior backend engineer. Nhiệm vụ là xây dựng **REST API** cho website chăm sóc thú cưng **PawCare**, khớp **chính xác** với hợp đồng API mà frontend đã gọi sẵn.

**Bối cảnh:** đồ án môn Công nghệ phần mềm. Hệ thống phục vụ 1 cửa hàng chăm sóc thú cưng (spa, grooming, khám, tiêm phòng, lưu trú) kèm bán sản phẩm (thức ăn, đồ chơi, phụ kiện).

**Frontend đã hoàn thành 100%** và đang chạy bằng dữ liệu giả. Việc của bạn là **thay lớp giả lập bằng API thật mà không cần sửa component nào** — chỉ đổi `VITE_USE_MOCK=false` trong `client/.env`.

### Kết quả cần đạt

- API REST chạy tại `http://localhost:5000/api`, đủ **47 endpoint**
- Dữ liệu lưu trong **MongoDB** (MERN), có dữ liệu seed sẵn để demo
- Xác thực bằng **JWT**, phân quyền `admin` / `customer`
- Quy tắc nghiệp vụ (giờ trống, luồng trạng thái, hoàn kho, giá theo cân nặng) **khớp 100%** frontend
- Lỗi trả về đúng định dạng `{ message, code }` với message tiếng Việt

### Nguyên tắc bắt buộc

1. **Khớp hợp đồng tuyệt đối.** Tên đường dẫn, tên trường, kiểu dữ liệu, cấu trúc response phải giống hệt bảng ở mục 5. Frontend không có lớp chuyển đổi — sai một tên trường là hỏng cả màn hình.
2. **Ngôn ngữ:** toàn bộ message lỗi và dữ liệu mẫu bằng tiếng Việt có dấu.
3. **Mọi danh sách** trả về `{ items, total, page, pageSize }` — kể cả khi không phân trang cũng vẫn giữ cấu trúc này.
4. **Mọi lỗi** trả về `{ message, code }` với `code` là HTTP status thật.
5. **Ngày giờ:** lưu và trả về chuỗi ISO 8601 UTC (`2024-11-25T02:00:00.000Z`). Frontend tự quy đổi sang `Asia/Ho_Chi_Minh`.
6. **Tiền tệ:** số nguyên VND.
7. **Không** trả về trường `password` trong bất kỳ response nào.

---

## 2. Công nghệ đề xuất

| Mục đích | Công nghệ | Ghi chú |
| --- | --- | --- |
| Runtime | Node.js 20+ | |
| Framework | Express 4 | hoặc 5, giữ cấu trúc middleware quen thuộc |
| Database | MongoDB 7 | qua **Mongoose** |
| Xác thực | JSON Web Token | `jsonwebtoken`, hạn 7 ngày |
| Băm mật khẩu | bcryptjs | |
| Validate | zod hoặc Joi | khớp với schema của frontend (mục 8.5) |
| CORS | cors | cho phép origin `http://localhost:5173` |
| Log | morgan hoặc winston | |
| Dev | nodemon | |
| Test | vitest + supertest | khuyến nghị |

**Cấu trúc thư mục đề xuất:**

```text
server/
├── .env.example
├── package.json
├── src/
│   ├── index.js            # khởi động server + kết nối MongoDB
│   ├── app.js              # cấu hình express, middleware, route
│   ├── config/
│   │   ├── env.js          # đọc và kiểm tra biến môi trường
│   │   └── db.js           # kết nối mongoose
│   ├── models/             # 10 schema mongoose
│   │   ├── User.js  Pet.js  Service.js  Appointment.js
│   │   ├── Category.js  Product.js  Order.js
│   │   ├── Settings.js  HomeContent.js  News.js
│   ├── controllers/        # 1 file cho mỗi nhóm resource
│   ├── routes/             # định nghĩa đường dẫn
│   ├── middlewares/
│   │   ├── auth.js         # requireAuth, requireAdmin
│   │   ├── errorHandler.js # xử lý lỗi tập trung
│   │   └── validate.js     # kiểm tra body bằng zod
│   ├── services/           # logic nghiệp vụ (availability, pricing, status flow)
│   ├── utils/
│   │   ├── ApiError.js  asyncHandler.js  paginate.js
│   └── seed/               # script tạo dữ liệu mẫu
└── tests/
```

---
## 3. Biến môi trường

File `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/pawcare
JWT_SECRET=thay_bang_chuoi_bi_mat_khong_bao_lo
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

**Frontend tương ứng** (`client/.env`):

```env
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=false
VITE_STORE_NAME=PawCare
```

> `VITE_API_URL` có đuôi `/api` — vì vậy **toàn bộ route phải được mount dưới `/api`**.

---

## 4. Quy ước chung

### 4.1. Xác thực

- Đăng nhập/đăng ký trả về `{ token, user }`. Frontend lưu `token` vào `localStorage.pawcare.token` và gửi kèm mọi request: `Authorization: Bearer <token>`.
- `GET /auth/me` trả về thông tin user hiện tại (dùng để khôi phục phiên khi mở lại trang).
- Khi token hết hạn hoặc không hợp lệ → trả **401**; frontend tự xoá token và chuyển về `/dang-nhap`.

### 4.2. Phân quyền

| Nhóm endpoint | Yêu cầu |
| --- | --- |
| Công khai | `GET /services`, `GET /services/:id`, `GET /products`, `GET /products/:slug`, `GET /categories`, `GET /settings`, `GET /home-content`, `POST /chat` |
| Khách đã đăng nhập | `/pets*`, `/appointments*` (của chính họ), `/orders*` (của chính họ), `/auth/me`, `PUT /users/me*` |
| Chỉ admin | Mọi `POST`/`PUT`/`DELETE` của `/services`, `/products`, `/categories`; `GET /admin/users*`; toàn bộ `/admin/reports/*`; `PUT /settings`; `PUT /home-content`; `POST /admin/reset-sample-data` |

Khách đăng nhập nhưng gọi endpoint admin → **403**.

### 4.3. Phân trang và lọc

- Tham số: `page` (bắt đầu từ 1) và `pageSize`.
- Response: `{ items, total, page, pageSize }`.
- `total` là tổng số bản ghi **trước khi phân trang** (đã áp dụng bộ lọc).
- Sắp xếp mặc định theo trường khóa tăng dần hoặc theo quy tắc riêng từng resource (xem mục 5).

### 4.4. Định dạng lỗi

```json
{ "message": "Sản phẩm \"Thức ăn hạt cho chó\" chỉ còn 3 sản phẩm trong kho", "code": 409 }
```

| Status | Dùng khi |
| --- | --- |
| 400 | dữ liệu không hợp lệ, sai luồng trạng thái, vi phạm quy tắc nghiệp vụ |
| 401 | chưa đăng nhập, token sai/hết hạn, sai email hoặc mật khẩu |
| 403 | đã đăng nhập nhưng không đủ quyền |
| 404 | không tìm thấy bản ghi |
| 409 | xung đột: email trùng, tồn kho không đủ, khung giờ đã kín, danh mục còn sản phẩm |
| 500 | lỗi không mong muốn |

**Middleware xử lý lỗi tập trung** phải bắt cả: lỗi mongoose `ValidationError` (→ 400), `CastError` (→ 404), lỗi trùng key (→ 409), và lỗi do controller `throw` ra.

---
## 5. Danh sách endpoint đầy đủ

> Base URL: `http://localhost:5000/api`
> Mọi bảng dưới đây là **bắt buộc** — frontend đã gọi sẵn đúng những đường dẫn này.

### 5.1. Xác thực — `routes/auth.routes.js`

| Method | Đường dẫn | Body | Response |
| --- | --- | --- | --- |
| POST | `/auth/register` | `{ name, email, phone, password }` | `201` → `{ token, user }` |
| POST | `/auth/login` | `{ email, password }` | `200` → `{ token, user }` |
| GET | `/auth/me` | - | `200` → `user` |
| PUT | `/users/me` | `{ name, phone }` | `200` → `user` |
| PUT | `/users/me/password` | `{ currentPassword, newPassword }` | `200` → `{ message }` |
| POST | `/admin/reset-sample-data` | - | `200` → `{ message }` |

- `register`: email phải duy nhất (trùng → **409** "Email này đã được sử dụng"), tạo user với `role: 'customer'`, tự đăng nhập và trả token.
- `login`: sai email → **401** "Không tìm thấy tài khoản với email này"; sai mật khẩu → **401** "Mật khẩu không đúng".
- `PUT /users/me/password`: sai mật khẩu hiện tại → **400** "Mật khẩu hiện tại không đúng".
- `POST /admin/reset-sample-data`: xoá sạch collection và chạy lại seed (chỉ admin, chỉ trong môi trường dev).

### 5.2. Thú cưng — `routes/pet.routes.js`

| Method | Đường dẫn | Body | Response |
| --- | --- | --- | --- |
| GET | `/pets` | - | `200` → `pet[]` (chỉ pet của user đang đăng nhập) |
| POST | `/pets` | `{ name, species, breed, birthDate, weight, note }` | `201` → `pet` |
| PUT | `/pets/:id` | như trên | `200` → `pet` |
| DELETE | `/pets/:id` | - | `200` → `{ message }` |

- Mọi truy vấn đều lọc theo `ownerId = req.user.id` — không để khách sửa pet của người khác.
- `weight` lưu dạng số.
- `note` mặc định là chuỗi rỗng.

### 5.3. Dịch vụ — `routes/service.routes.js`

| Method | Đường dẫn | Query / Body | Response |
| --- | --- | --- | --- |
| GET | `/services` | `type`, `search`, `page`, `pageSize`, `includeHidden` | `{ items, total, page, pageSize }` |
| GET | `/services/:id` | - | `service` |
| POST | `/services` | `{ name, type, description, duration, image, priceTiers }` | `201` → `service` |
| PUT | `/services/:id` | như trên | `200` → `service` |
| PATCH | `/services/:id/toggle` | - | `200` → `service` |

**Quy tắc:**
- Mặc định `GET /services` **chỉ trả về dịch vụ `isActive: true`**. Chỉ khi có `includeHidden=true` mới trả về tất cả (dành cho admin).
- `type` lọc theo `grooming` / `checkup` / `vaccine` / `boarding`; giá trị `all` hoặc rỗng = không lọc.
- `search` lọc theo tên (không phân biệt hoa thường).
- `priceTiers` là mảng `{ minKg, maxKg, price }`. **Phải kiểm tra các khoảng không chồng lấn** — nếu chồng → **400** "Các khoảng cân nặng không được chồng lấn nhau".
- `maxKg` có thể là `null` = không giới hạn trên.
- `duration` lưu dạng số (phút).
- `PATCH /toggle` đảo ngược `isActive` và trả về bản ghi sau khi đảo.
- Nếu `image` không có, dùng ảnh mặc định `https://placehold.co/600x400/orange/white?text=Dich+vu`.

### 5.4. Đặt lịch — `routes/appointment.routes.js`

| Method | Đường dẫn | Query / Body | Response |
| --- | --- | --- | --- |
| GET | `/appointments/availability` | `date`, `serviceId` | `[{ time, available }]` |
| GET | `/appointments/availability/days` | `serviceId` | 30 ngày tới: `[{ date, open, total, status }]`, `status` là `open` / `few` (còn từ 1/4 số khung trở xuống) / `full`. Không cần đăng nhập |
| POST | `/appointments` | `{ serviceId, petId, startTime, note }` | `201` → `appointment` |
| GET | `/appointments/me` | `status`, `page`, `pageSize` | `{ items, total, page, pageSize }` |
| PUT | `/appointments/:id/cancel` | - | `appointment` |
| PUT | `/appointments/:id/reschedule` | `{ startTime }` | `appointment` |
| GET | `/appointments` | `status`, `serviceId`, `date`, `from`, `to`, `search`, `page`, `pageSize` | `{ items, total, page, pageSize }` |
| PUT | `/appointments/:id/status` | `{ status }` | `appointment` |

**Quy tắc chi tiết:**

- `GET /appointments/availability` — xem mục 7.1 (thuật toán giờ trống).
- `POST /appointments`:
  - `serviceId` không tồn tại → **404** "Không tìm thấy dịch vụ"; `petId` không thuộc về user → **404** "Không tìm thấy thú cưng".
  - Khung giờ đã đầy → **409** "Khung giờ này đã kín, vui lòng chọn giờ khác".
  - `totalPrice` = giá của tier khớp cân nặng pet; `endTime` = `startTime + service.duration` phút.
  - Tạo với `status: 'pending'`, `paymentStatus: 'unpaid'`, `paidAt: null`.
- `GET /appointments/me` — chỉ lịch của user đang đăng nhập, sắp xếp `startTime` giảm dần. Lọc `status` (giá trị `all` hoặc rỗng = không lọc).
- `PUT /appointments/:id/cancel` — chỉ chính chủ được hủy. Còn dưới **2 giờ** trước giờ hẹn → **400** "Chỉ hủy được khi còn trên 2 giờ trước giờ hẹn". Đã hủy → **400** "Lịch hẹn đã bị hủy".
- `PUT /appointments/:id/reschedule` — cập nhật `startTime`, tính lại `endTime`, reset `status` về `'pending'`.
- `GET /appointments` (admin) — lọc `status`, `serviceId`, `date` (so khớp ngày của `startTime`), `from`/`to` (so sánh `startTime`), `search` (tên khách, tên thú cưng, hoặc mã lịch). **Mỗi item phải kèm thêm** `customerName`, `customerPhone`, `petName`, `serviceName` để bảng admin hiển thị được.
- `PUT /appointments/:id/status` — theo luồng ở mục 7.2.

### 5.5. Sản phẩm & danh mục — `routes/product.routes.js`, `routes/category.routes.js`

| Method | Đường dẫn | Query / Body | Response |
| --- | --- | --- | --- |
| GET | `/products` | `category`, `petType`, `minPrice`, `maxPrice`, `featured`, `search`, `sort`, `page`, `pageSize`, `includeHidden` | `{ items, total, page, pageSize }` |
| GET | `/products/:slug` | - | `product` |
| POST | `/products` | `{ name, categoryId, petType, brand, description, price, salePrice, stock, images, isActive, isFeatured }` | `201` → `product` |
| PUT | `/products/:id` | như trên | `200` → `product` |
| DELETE | `/products/:id` | - | `200` → `{ message }` |
| PATCH | `/products/:id/toggle` | `{ isActive?, isFeatured? }` | `200` → `product` |
| GET | `/categories` | - | `category[]` kèm `productCount` |
| POST | `/categories` | `{ name }` | `201` → `category` |
| PUT | `/categories/:id` | `{ name }` | `200` → `category` |
| DELETE | `/categories/:id` | - | `200` → `{ message }` |

**Quy tắc sản phẩm:**
- Mặc định chỉ trả `isActive: true`; `includeHidden=true` mới trả tất cả.
- `category` nhận **slug hoặc id** của danh mục.
- `minPrice`/`maxPrice` so với **giá hiệu dụng** (`salePrice ?? price`).
- `search` lọc theo tên **hoặc** thương hiệu.
- `sort`: `newest` (mặc định) · `price-asc` · `price-desc` · `name-asc` (so sánh theo locale `vi`).
- `slug` tự sinh từ tên khi tạo **và** khi sửa tên. Công thức slugify: bỏ dấu tiếng Việt, đổi `đ`→`d`, chữ thường, thay ký tự không phải chữ/số bằng `-`, bỏ `-` thừa hai đầu.
- `salePrice` phải **nhỏ hơn** `price`; cho phép gửi `null` hoặc bỏ trống = không khuyến mãi.
- `DELETE` chỉ **ẩn** sản phẩm (`isActive = false`), trả message "Đã ẩn sản phẩm".
- `images` là mảng `{ url }`; ảnh đầu tiên là ảnh đại diện.

**Quy tắc danh mục:**
- `slug` tự sinh từ tên; trùng slug → **409** "Danh mục này đã tồn tại".
- `DELETE` khi danh mục còn sản phẩm → **400** "Không thể xóa danh mục đang có sản phẩm".
- `GET /categories` mỗi item kèm `productCount` = số sản phẩm **đang hoạt động** thuộc danh mục.

### 5.6. Đơn hàng — `routes/order.routes.js`

| Method | Đường dẫn | Query / Body | Response |
| --- | --- | --- | --- |
| POST | `/orders` | `{ name, phone, address, note, paymentMethod: 'cod' \| 'bank_transfer', items: [{ productId, qty }] }` | `201` → `order` |
| GET | `/orders/me` | `status`, `page`, `pageSize` | `{ items, total, page, pageSize }` |
| PUT | `/orders/:id/cancel` | - | `order` |
| PUT | `/orders/:id/report-transfer` | - | `order` (khách báo đã chuyển khoản, chưa tính là đã trả) |
| PUT | `/orders/:id/confirm-payment` | - | `order` (Admin xác nhận đã nhận tiền) |
| GET | `/orders` | `status`, `search`, `page`, `pageSize` | `{ items, total, page, pageSize }` |
| PUT | `/orders/:id/status` | `{ status }` | `order` |

**Quy tắc:**
- `items` rỗng → **400** "Giỏ hàng đang trống".
- Sản phẩm không tồn tại → **404** "Sản phẩm không tồn tại".
- Vượt tồn kho → **409** `Sản phẩm "<tên>" chỉ còn <n> sản phẩm trong kho`.
- Mỗi item lưu lại snapshot `{ productId, name, price, qty }` với `price` là giá hiệu dụng tại thời điểm đặt.
- **Trừ kho ngay** khi tạo đơn.
- `totalPrice` = tổng `price * qty`.
- Tạo với `status: 'pending'`, `paymentStatus: 'unpaid'`.
- `PUT /orders/:id/cancel` chỉ khi `status === 'pending'`, nếu không → **400** "Chỉ hủy được đơn hàng đang chờ xử lý". **Phải cộng lại kho.**
- `PUT /orders/:id/status` theo luồng ở mục 7.3; khi chuyển sang `cancelled` **phải hoàn kho**.
- **Chuyển khoản:** đơn `bank_transfer` chưa `paid` thì không chuyển sang `shipping` được (**400**). Khách không tự hủy được đơn đã báo chuyển hoặc đã trả tiền. `settings.bankAccount` trống thì không nhận `bank_transfer`.
- `GET /orders` (admin): lọc `status`, `search` (mã đơn hoặc tên khách), sắp xếp `createdAt` giảm dần.

### 5.6b. Giỏ hàng — `routes/cart.routes.js` (yêu cầu đăng nhập)

| Method | Đường dẫn | Body | Trả về |
| --- | --- | --- | --- |
| GET | `/cart` | - | `{ items: [{ product, qty }], notices: [string] }` |
| POST | `/cart/items` | `{ productId, qty }` | giỏ mới nhất (cộng dồn) |
| PUT | `/cart/items/:productId` | `{ qty, index? }` | giỏ mới nhất (đặt số lượng) |
| DELETE | `/cart/items/:productId` | - | giỏ mới nhất |
| DELETE | `/cart` | - | giỏ trống |
| POST | `/cart/merge` | `{ items: [{ productId, qty }], mergeId? }` | giỏ sau khi gộp (cùng `mergeId` chỉ gộp một lần) |

**Quy tắc:**
- Collection `carts`: `_id` là id người dùng, `items: [{ productId, qty }]`. Không lưu tên và giá, luôn lấy mới từ sản phẩm.
- Mỗi lần đọc giỏ: bỏ sản phẩm đã ẩn hoặc hết hàng, giảm số lượng vượt tồn kho, ghi lý do vào `notices`.
- Đặt hàng thành công thì bỏ các sản phẩm vừa đặt khỏi giỏ.

### 5.7. Báo cáo — `routes/report.routes.js` (đều yêu cầu admin)

| Method | Đường dẫn | Query | Response |
| --- | --- | --- | --- |
| GET | `/admin/reports/summary` | `preset`, `from`, `to` | xem bên dưới |
| GET | `/admin/reports/revenue` | `preset`, `from`, `to` | `[{ date, label, service, product }]` |
| GET | `/admin/reports/by-service` | `preset`, `from`, `to` | `[{ name, value, percent }]` |
| GET | `/admin/reports/top-products` | `preset`, `from`, `to` | `[{ name, qty, revenue }]` tối đa 5 |
| GET | `/admin/reports/peak-hours` | `preset`, `from`, `to` | `[{ hour, count }]` |
| GET | `/admin/reports/low-stock` | `threshold` | `[{ id, name, stock, price }]` |
| GET | `/admin/reports/transactions` | `limit` | `[{ id, type, customer, amount, status, time }]` |

**Khoảng thời gian (`preset`):**
- `today`: từ 00:00 hôm nay → hết ngày
- `week`: từ 6 ngày trước → hết ngày
- `month`: từ đầu tháng → hết ngày
- `custom`: dùng `from` và `to` (chuỗi ngày `YYYY-MM-DD`), mặc định lấy `from` = đầu tháng, `to` = hôm nay

**`summary` trả về:**

```json
{
  "totalRevenue": 0, "serviceRevenue": 0, "productRevenue": 0,
  "appointmentsTotal": 0, "appointmentsCompleted": 0,
  "appointmentsPending": 0, "appointmentsCancelled": 0,
  "cancelRate": 0, "ordersTotal": 0, "newCustomers": 0,
  "comparison": { "totalRevenue": 0, "...": 0 }
}
```

- Doanh thu dịch vụ = tổng `totalPrice` của lịch hẹn **không hủy** trong khoảng.
- Doanh thu sản phẩm = tổng `totalPrice` của đơn hàng **không hủy** trong khoảng.
- `cancelRate` = `round(cancelled / appointmentsTotal * 100)`.
- `comparison` = phần trăm thay đổi so với **khoảng liền trước** cùng độ dài. Nếu kỳ trước bằng 0 thì trả `100` (hoặc `0` nếu kỳ này cũng bằng 0).

**`low-stock`:** sản phẩm `isActive: true` và `stock <= threshold` (mặc định 10), sắp xếp tăng dần theo `stock`.

**`transactions`:** gộp đơn hàng và lịch hẹn, mỗi item có `type` là `'order'` hoặc `'appointment'`, sắp xếp `time` giảm dần, giới hạn `limit` (mặc định 8).

### 5.8. Cài đặt, khách hàng & nội dung trang chủ

| Method | Đường dẫn | Body / Query | Response |
| --- | --- | --- | --- |
| GET | `/settings` | - | `settings` |
| PUT | `/settings` | `{ storeName, address, phone, email, openTime, closeTime, capacity, slotStep, bankBin, bankAccount, bankHolder }` | `settings` (Admin) |
| GET | `/admin/users` | `search`, `page`, `pageSize` | `{ items, total, page, pageSize }` (Admin) |
| GET | `/admin/users/:id` | - | `{ id, name, email, phone, createdAt, pets, appointments, orders }` (Admin) |
| GET | `/home-content` | - | `homeContent` |
| PUT | `/home-content` | `{ banners, galleryImages, intro, ...9 trường tiêu đề }` | `homeContent` (Admin) |

**Quy tắc cài đặt:**
- `GET /settings` luôn trả về **đầy đủ 8 trường** (kể cả khi collection rỗng thì trả bản mặc định).
- `PUT /settings` chỉ cập nhật những trường có mặt trong body.
- `openTime` phải **trước** `closeTime`, nếu không → **400** "Giờ mở cửa phải trước giờ đóng cửa".
- `capacity` và `slotStep` lưu dạng số.
- **Đây là 2 trường quan trọng nhất**: `capacity` (số chỗ làm việc đồng thời) và `slotStep` (độ dài khung giờ) quyết định lưới giờ trống ở trang đặt lịch.

**Quy tắc khách hàng:**
- `GET /admin/users` chỉ trả user có `role: 'customer'`.
- Mỗi item kèm `petCount`, `appointmentCount`, `orderCount`.
- `search` lọc theo tên hoặc email.
- `GET /admin/users/:id` trả về kèm 3 mảng `pets`, `appointments`, `orders` của khách đó.

**Quy tắc nội dung trang chủ:**
- `GET /home-content` luôn trả về đầy đủ: `banners` (mảng), `galleryImages` (mảng URL), `intro` (`{ title, description }`), và 9 trường tiêu đề.
- `PUT /home-content` cập nhật **một phần** (partial update) — chỉ những trường có trong body.
- Mỗi banner có: `id`, `title`, `subtitle`, `image`, `buttonText`, `buttonLink`, `secondaryText`, `secondaryLink`, `isActive`.
- Banner thiếu `id` thì backend tự sinh.
- `galleryImages` giới hạn tối đa 12 ảnh, loại bỏ chuỗi rỗng.
- 9 trường tiêu đề: `featuredServicesTitle`, `featuredServicesSubtitle`, `featuredProductsTitle`, `featuredProductsSubtitle`, `galleryTitle`, `gallerySubtitle`, `promoTitle`, `contactTitle`, `contactSubtitle`.

### 5.9. Chat — `routes/chat.routes.js`

| Method | Đường dẫn | Body | Response |
| --- | --- | --- | --- |
| POST | `/chat` | `{ message, sessionId, action?, context? }` | `{ sessionId, blocks: [...], context }` |

**Cấu trúc `blocks`** — mỗi phần tử có `type`:

| `type` | Trường | Ý nghĩa |
| --- | --- | --- |
| `text` | `text` | Đoạn văn bản thường |
| `slots` | `label`, `items: [{ value, label, disabled }]` | Danh sách khung giờ trống dạng chip |
| `products` | `items: [{ id, name, slug, price, image }]` | 2-3 thẻ sản phẩm nhỏ |
| `service` | `id`, `name`, `duration`, `description`, `image`, `priceTiers: [{ minKg, maxKg, price, label }]`, `action` | Thẻ dịch vụ kèm bảng giá |
| `confirm` | `title`, `summary: { date, time }`, `actions: [{ name, label }]` | Tóm tắt lịch hẹn + 2 nút |
| `appointment` | `title`, `details: { date, time }` | Thẻ đặt lịch thành công |
| `guide` | `title`, `tone`, `sections: [{ title, tone, items }]`, `note` | Thẻ hướng dẫn chăm sóc; `tone` là `info` / `success` / `warning` / `danger` |
| `articles` | `items: [{ id, title, image }]` | Bài viết liên quan, mở `/tin-tuc/:id` |
| `call` | `label`, `phone` | Nút gọi cửa hàng |
| `quick` | `items: [string]` | Nút gợi ý, bấm thì gửi đúng câu đó |
| `link` | `label`, `to` | Nút mở một trang |

**`context`** `{ kind, topic, species }`: chủ đề của câu trả lời vừa rồi. Câu hỏi về lịch trống có thêm `date`. Client gửi lại nguyên vẹn ở tin sau để bot hiểu câu nối tiếp như "còn mèo thì sao?".

**`action` mà client gửi lên:** `{ name: 'select_slot' | 'confirm_appointment' | 'cancel_appointment', payload: {...} }`.

**Cách chatbot trả lời** (theo luật và từ khóa, không gọi dịch vụ AI bên ngoài). Mã nằm ở `server/src/chat/`:

| File | Vai trò |
| --- | --- |
| `careKnowledge.js` | Kiến thức: 39 chủ đề chăm sóc và triệu chứng, 12 tình huống khẩn cấp, 40 món ăn, 16 nhóm giống. Muốn thêm kiến thức thì sửa file này |
| `careBrain.js` | Hiểu câu hỏi có dấu hoặc không dấu, chọn chủ đề, tính khẩu phần và tuổi |
| `careReply.js` | Ghép câu trả lời với giá, sản phẩm, bài viết của cửa hàng |

**Hỏi lịch trống** ("mai còn chỗ tắm không", "thứ 7 3h chiều còn lịch khám không"): đọc loại dịch vụ, ngày, buổi, giờ rồi trả khối `slots` lấy từ giờ trống thật. Action `check_date` (bấm một ngày) và `book_slot` (bấm một giờ). Khách chưa đăng nhập được dẫn sang `/dat-lich?serviceId=&date=&time=`.

Thứ tự ưu tiên: khẩn cấp → việc của cửa hàng (đơn, lịch, giá, giờ mở cửa) → khẩu phần, đồ ăn → chủ đề chăm sóc → câu nối tiếp → hồ sơ thú cưng → giống. Không hiểu thì tìm bài viết gần nhất, rồi đưa nút gợi ý. Câu về sức khỏe luôn ghi rõ chỉ để tham khảo và khi nào cần gặp bác sĩ.

> Bot giả ở `client/src/mocks/chatbot.mock.js` dùng bản sao của ba file trên trong `client/src/mocks/chat/`. Sửa bản server xong thì chép sang; test `ChatWidget.test.jsx` báo lỗi nếu hai bên khác nhau.

## 6. Quy tắc nghiệp vụ bắt buộc

Đây là những quy tắc mà frontend **đang hiển thị và kiểm tra**. Backend phải hiện thực giống hệt, nếu không UI sẽ hiển thị sai.

### 6.1. Tính giờ trống (`GET /appointments/availability`)

Đây là quy tắc **quan trọng nhất** của hệ thống đặt lịch.

**Đầu vào:** `date` (`YYYY-MM-DD`), `serviceId`.

**Các bước:**

1. Lấy `settings.openTime`, `settings.closeTime`, `settings.slotStep`, `settings.capacity`.
2. Duyệt từ `openTime` đến `closeTime`, cộng mỗi lần `slotStep` phút, tạo danh sách khung giờ.
3. Với mỗi khung `time`:
   - Đếm số lịch hẹn có `startTime` **rơi vào đúng ngày `date`** và **đúng giờ `time`**, **loại trừ** các lịch có `status === 'cancelled'`.
   - `available = (khung giờ chưa qua) && (count < capacity)`.
4. Trả về mảng `[{ time: 'HH:mm', available: boolean }]`.

**Lưu ý:**
- So khớp ngày/giờ phải theo múi giờ `Asia/Ho_Chi_Minh`.
- Khung giờ đã qua **luôn** `available: false`.
- Một khung có thể chứa nhiều lịch (tối đa `capacity`).
- Frontend **không tự tính lại** — nó chỉ dựa vào `available` mà backend trả về.

### 6.2. Giá dịch vụ theo khoảng cân nặng

Mỗi `Service` có `priceTiers: [{ minKg, maxKg, price }]`.

**Tìm tier phù hợp với cân nặng `w`:**

```js
const tier = priceTiers.find(t => w >= t.minKg && (t.maxKg == null || w <= t.maxKg))
           || priceTiers[priceTiers.length - 1]
```

- Không khớp tier nào → lấy tier **cuối cùng**.
- Giá hiển thị ở card dịch vụ là **giá thấp nhất** trong các tier.
- Nhãn hiển thị: `maxKg == null` → "Từ {minKg} kg"; `minKg === maxKg` → "{minKg} kg"; còn lại → "{minKg} - {maxKg} kg".
- Giá tính khi đặt lịch là `tier.price` — **snapshot vào `appointment.totalPrice`**, không tính lại đọc động.

### 6.3. Luồng trạng thái lịch hẹn

```
pending   → confirmed | cancelled
confirmed → completed | cancelled
completed → (không)
cancelled → (không)
```

- Chuyển sang `completed` → **tự động** đặt `paymentStatus: 'paid'` và `paidAt = new Date()`.
- Chuyển sang trạng thái không hợp lệ → **400** `Không thể chuyển trạng thái từ "<hiện tại>" sang "<mới>"`.
- Khách tự hủy: chỉ được khi còn **trên 2 giờ** trước giờ hẹn (`CANCEL_WINDOW_HOURS = 2`), nếu không → **400** "Chỉ hủy được khi còn trên 2 giờ trước giờ hẹn".
- Đã hủy rồi mà hủy lần nữa → **400** "Lịch hẹn đã bị hủy".
- Khách đổi lịch → cập nhật `startTime`, tính lại `endTime`, reset `status` về `'pending'`.

### 6.4. Luồng trạng thái đơn hàng

```
pending   → shipping | cancelled
shipping  → completed | cancelled
completed → (không)
cancelled → (không)
```

- Chuyển sang `completed` → tự đặt `paymentStatus: 'paid'`.
- Chuyển sang `cancelled` → **hoàn kho**: cộng lại `qty` vào `stock` từng sản phẩm trong đơn.
- Tạo đơn → **trừ kho ngay**.
- Vượt tồn kho khi tạo đơn → **409**.
- Khách tự hủy chỉ được khi `status === 'pending'`, nếu không → **400** "Chỉ hủy được đơn hàng đang chờ xử lý".

## 7. Schema dữ liệu (Mongoose)

### 7.1. User

```js
{
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:     { type: String, required: true, trim: true },
  password:  { type: String, required: true, select: false },
  role:      { type: String, enum: ['admin', 'customer'], default: 'customer' },
  createdAt: { type: Date, default: Date.now }
}
```

Có `comparePassword(candidate)` trả về Promise\<boolean\>. `password` dùng `select: false` để không bao giờ lọt ra response.

### 7.2. Pet

```js
{
  ownerId:   { type: ObjectId, ref: 'User', required: true, index: true },
  name:      { type: String, required: true, trim: true },
  species:   { type: String, enum: ['dog', 'cat', 'other'], required: true },
  breed:     { type: String, required: true, trim: true },
  birthDate: { type: String, required: true },
  weight:    { type: Number, required: true, min: 0, max: 100 },
  note:      { type: String, default: '' }
}
```

### 7.3. Service

```js
{
  name:        { type: String, required: true, trim: true },
  type:        { type: String, enum: ['grooming', 'checkup', 'vaccine', 'boarding'], required: true },
  description: { type: String, required: true },
  duration:    { type: Number, required: true },
  image:       { type: String, default: 'https://placehold.co/600x400/orange/white?text=Dich+vu' },
  priceTiers: [{
    minKg: { type: Number, required: true, min: 0 },
    maxKg: { type: Number, default: null },   // null = không giới hạn trên
    price: { type: Number, required: true, min: 0 }
  }],
  isActive: { type: Boolean, default: true }
}
```

### 7.4. Appointment

```js
{
  userId:    { type: ObjectId, ref: 'User', required: true, index: true },
  petId:     { type: ObjectId, ref: 'Pet', required: true },
  serviceId: { type: ObjectId, ref: 'Service', required: true },
  startTime: { type: Date, required: true },
  endTime:   { type: Date, required: true },
  status:    { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  note:      { type: String, default: '' },
  totalPrice:{ type: Number, default: 0 },
  paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  paidAt:    { type: Date, default: null }
}
```

### 7.5. Category

```js
{ name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true } }
```

### 7.6. Product

```js
{
  name:        { type: String, required: true, trim: true },
  slug:        { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, default: '' },
  categoryId:  { type: ObjectId, ref: 'Category', required: true, index: true },
  petType:     { type: String, enum: ['dog', 'cat', 'other'], default: 'other' },
  brand:       { type: String, default: '' },
  price:       { type: Number, required: true, min: 0 },
  salePrice:   { type: Number, default: null },
  stock:       { type: Number, default: 0, min: 0 },
  images:      [{ url: String }],
  isActive:    { type: Boolean, default: true },
  isFeatured:  { type: Boolean, default: false }
}
```

### 7.7. Order

```js
{
  userId: { type: ObjectId, ref: 'User', required: true, index: true },
  items: [{
    productId: { type: ObjectId, ref: 'Product' },
    name:      String,
    price:     Number,
    qty:       Number
  }],
  totalPrice:     { type: Number, required: true },
  status:         { type: String, enum: ['pending', 'shipping', 'completed', 'cancelled'], default: 'pending' },
  address:        { type: String, required: true },
  phone:          { type: String, required: true },
  name:           { type: String, required: true },
  note:           { type: String, default: '' },
  paymentStatus:  { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  createdAt:      { type: Date, default: Date.now }
}
```

### 7.8. Settings (collection đơn, chỉ 1 document)

```js
{
  storeName: { type: String, default: 'PawCare' },
  address:   { type: String, default: '123 Nguyễn Văn Linh, Phường 7, Quận 5, TP. Hồ Chí Minh' },
  phone:     { type: String, default: '0909 123 456' },
  email:     { type: String, default: 'contact@pawcare.vn' },
  openTime:  { type: String, default: '08:00' },
  closeTime: { type: String, default: '20:00' },
  capacity:  { type: Number, default: 3, min: 1 },
  slotStep:  { type: Number, default: 30, min: 15 }
}
```

### 7.9. HomeContent (collection đơn, chỉ 1 document)

```js
{
  banners: [{
    id:           String,
    title:        String,
    subtitle:     String,
    image:        String,
    buttonText:   String,
    buttonLink:   String,
    secondaryText:String,
    secondaryLink:String,
    isActive:     { type: Boolean, default: true }
  }],
  galleryImages: [String],
  intro: { title: String, description: String },
  featuredServicesTitle:    String,
  featuredServicesSubtitle: String,
  featuredProductsTitle:    String,
  featuredProductsSubtitle: String,
  galleryTitle:    String,
  gallerySubtitle: String,
  promoTitle:      String,
  contactTitle:    String,
  contactSubtitle: String
}
```

### 7.10. News

```js
{
  title:       { type: String, required: true },
  excerpt:     { type: String, default: '' },
  image:       { type: String, default: '' },
  type:        { type: String, enum: ['promotion', 'tip', 'service', 'company'], default: 'tip' },
  publishedAt: { type: Date, default: Date.now }
}
```

---
## 8. Validate dữ liệu đầu vào

Backend **phải** validate giống hệt schema zod của frontend (`client/src/utils/validators.js`). Frontend đã validate phía client nhưng backend vẫn phải validate lại — không được tin client.

| Trường | Quy tắc | Message tiếng Việt |
| --- | --- | --- |
| `name` (đăng ký, hồ sơ, pet, service, product, category) | tối thiểu 2 ký tự | "Họ tên phải có ít nhất 2 ký tự" / "Tên dịch vụ phải có ít nhất 2 ký tự" ... |
| `email` | định dạng email | "Email không hợp lệ" |
| `phone` | khớp `^(0|\+84)\d{9,10}$` | "Số điện thoại không hợp lệ" |
| `password` | tối thiểu 8 ký tự, có chữ cái **và** chữ số | "Mật khẩu phải có ít nhất 8 ký tự" / "Mật khẩu phải có chữ cái" / "Mật khẩu phải có chữ số" |
| `currentPassword` / `newPassword` | không rỗng; `newPassword` theo luật mật khẩu | "Vui lòng nhập mật khẩu hiện tại" |
| `pet.name` | không rỗng | "Vui lòng nhập tên thú cưng" |
| `pet.species` | `dog` \| `cat` \| `other` | "Vui lòng chọn loài thú cưng" |
| `pet.breed` | không rỗng | "Vui lòng nhập giống" |
| `pet.birthDate` | không rỗng | "Vui lòng chọn ngày sinh" |
| `pet.weight` | số > 0, tối đa 100 | "Cân nặng phải lớn hơn 0" / "Cân nặng tối đa 100 kg" |
| `service.type` | `grooming` \| `checkup` \| `vaccine` \| `boarding` | "Vui lòng chọn loại dịch vụ" |
| `service.description` | tối thiểu 10 ký tự | "Mô tả phải có ít nhất 10 ký tự" |
| `service.duration` | số > 0 | "Thời lượng phải lớn hơn 0" |
| `service.priceTiers` | tối thiểu 1 tier; không chồng lấn | "Cần ít nhất một khoảng cân nặng" / "Các khoảng cân nặng không được chồng lấn nhau" |
| `product.categoryId` | không rỗng | "Vui lòng chọn danh mục" |
| `product.petType` | `dog` \| `cat` \| `other` | "Vui lòng chọn loài thú cưng" |
| `product.brand` | không rỗng | "Vui lòng nhập thương hiệu" |
| `product.description` | tối thiểu 10 ký tự | "Mô tả phải có ít nhất 10 ký tự" |
| `product.price` | số > 0 | "Giá phải lớn hơn 0" |
| `product.salePrice` | số >= 0 và **nhỏ hơn** `price` | "Giá khuyến mại không được âm" / "Giá khuyến mại phải nhỏ hơn giá gốc" |
| `product.stock` | số >= 0 | "Tồn kho không được âm" |
| `category.name` | tối thiểu 2 ký tự | "Tên danh mục phải có ít nhất 2 ký tự" |
| `checkout.name` | tối thiểu 2 ký tự | "Họ tên phải có ít nhất 2 ký tự" |
| `checkout.address` | tối thiểu 5 ký tự | "Vui lòng nhập địa chỉ nhận hàng" |
| `settings.storeName` | tối thiểu 2 ký tự | "Tên cửa hàng phải có ít nhất 2 ký tự" |
| `settings.address` | tối thiểu 5 ký tự | "Vui lòng nhập địa chỉ" |
| `settings.openTime` < `settings.closeTime` | - | "Giờ mở cửa phải trước giờ đóng cửa" |
| `settings.capacity` | số nguyên >= 1 | "Số chỗ làm việc tối thiểu là 1" |
| `settings.slotStep` | số nguyên >= 15 | "Độ dài khung giờ tối thiểu 15 phút" |

**Lưu ý về `salePrice`:** giá rỗng (`""`) phải được coi là **không có khuyến mãi** (`null`), không phải `0`. Frontend dùng `z.preprocess` để xử lý đúng trường hợp này — backend cũng phải làm vậy.

---
## 9. Dữ liệu seed

Backend cần một script seed (`npm run seed`) tạo dữ liệu mẫu **giống hệt** frontend, để khi demo thì dashboard có số liệu và màn hình không trống.

### 9.1. Tài khoản mẫu

| Vai trò | Email | Mật khẩu | Tên |
| --- | --- | --- | --- |
| Quản trị | `admin@pawcare.vn` | `admin123` | Nguyễn Quản Trị |
| Khách hàng | `anh@gmail.com` | `khach123` | Trần Minh Anh |
| Khách hàng | `ngoc@gmail.com` | `khach123` | Lê Thị Bích Ngọc |
| Khách hàng | `long@gmail.com` | `khach123` | Phạm Hoàng Long |

### 9.2. Danh mục (6)

| id | Tên | slug |
| --- | --- | --- |
| `cat-1` | Thức ăn hạt | `thuc-an` |
| `cat-2` | Cát vệ sinh | `cat-san` |
| `cat-3` | Pate & Sữa | `pate` |
| `cat-4` | Đồ chơi | `do-choi` |
| `cat-5` | Phụ kiện | `phu-kien` |
| `cat-6` | Vệ sinh | `ve-sinh` |

### 9.3. Dịch vụ (10)

| id | Tên | Loại | Thời lượng | 4 mức giá theo kg (0-5 / 5-10 / 10-20 / 20-60) |
| --- | --- | --- | --- | --- |
| `srv-1` | Tắm & Grooming cơ bản | grooming | 90 | 180k / 250k / 320k / 420k |
| `srv-2` | Tắm trắng & Chăm sóc da lông | grooming | 120 | 320k / 420k / 540k / 680k |
| `srv-3` | Cắt tỉa lông kiểu lông cục | grooming | 120 | 300k / 380k / 460k / 560k |
| `srv-4` | Tắm khô & Chải xù | grooming | 150 | 380k / 460k / 560k / 700k |
| `srv-5` | Khám sức khỏe tổng quát | checkup | 45 | 250k / 250k / 300k / 300k |
| `srv-6` | Khám da lông & ký sinh trùng | checkup | 60 | 350k / 350k / 400k / 400k |
| `srv-7` | Tiêm phòng dại | vaccine | 30 | 280k / 280k / 280k / 280k |
| `srv-8` | Tiêm vaccine tổng hợp | vaccine | 30 | 420k / 420k / 480k / 480k |
| `srv-9` | Lưu trú qua đêm | boarding | 1440 | 250k / 320k / 400k / 480k |
| `srv-10` | Lưu trú theo giờ | boarding | 480 | 150k / 180k / 220k / 260k |

### 9.4. Thú cưng (7)

| id | Chủ | Tên | Loài | Giống | Ngày sinh | Cân nặng |
| --- | --- | --- | --- | --- | --- | --- |
| `pet-1` | usr-cus-1 | Milo | dog | Corgi | 2022-03-15 | 11.5 |
| `pet-2` | usr-cus-1 | Bella | cat | Mèo vàng | 2021-08-02 | 4.2 |
| `pet-3` | usr-cus-1 | Đậu | dog | Shiba | 2023-01-20 | 7.8 |
| `pet-4` | usr-cus-2 | Mochi | cat | Mèo Ragdoll | 2020-11-10 | 5.1 |
| `pet-5` | usr-cus-2 | Bánh | dog | Pomeranian | 2022-05-05 | 3.4 |
| `pet-6` | usr-cus-3 | Mập | dog | Bulldog | 2019-02-14 | 24 |
| `pet-7` | usr-cus-3 | Sushi | cat | Mèo tai xoay | 2023-07-07 | 3.1 |

### 9.5. Sản phẩm (30)

Quy tắc sinh dữ liệu (tương đương `client/src/mocks/seed/products.js`):

- Thương hiệu xoay vòng: `PawCare`, `NutriMax`, `FreshPet`, `HappyPaw`, `PurePet`.
- Giá gốc: `45000 + index * 17000 + (index % 4) * 15000`.
- `salePrice` = 80% giá gốc, làm tròn nghìn, chỉ khi `index % 4 === 0`.
- `stock`: `0` nếu `index === 7` hoặc `index === 22` (hết hàng); `4 + (index % 5)` nếu `index % 5 === 0` (sắp hết); `25 + index * 3` còn lại.
- `isActive` = `false` khi `index === 9`; `isFeatured` = `index % 3 === 0`.
- Mỗi sản phẩm có **2 ảnh** dùng `https://placehold.co/600x600/...`.
- Phân bố theo danh mục: `cat-1` (5 sp), `cat-2` (4), `cat-3` (5), `cat-4` (5), `cat-5` (5), `cat-6` (6).
- `petType` phân bố `dog` / `cat` / `other`.
- `slug` sinh tự động từ tên (bỏ dấu, khoảng trắng thành `-`).

**Danh sách tên sản phẩm** (theo thứ tự index 0 → 29):

Thức ăn hạt cho chó vị thịt · Thức ăn hạt cho chó vị gà · Thức ăn hạt cho mèo hải sản · Thức ăn hạt mèo giàu canxi · Thức ăn hạt cho mèo con · Cát vệ sinh hạt mịn cho mèo · Cát vệ sinh gỗ tự nhiên · Cát vệ sinh hút mùi cao cấp · Cát vệ sinh cho mèo nhạy cảm · Pate gà cho mèo mọi lứa tuổi · Pate cá hồi cho mèo lưỡi · Sữa tắm cho mèo con · Sữa bột cho mèo mới sinh · Pate bò cho chó lớn · Bóng cao su chịu bền · Cần gậy mèo có lông · Bóng tennis cho chó · Đồ chơi gặm xương · Cào mèo hình cá · Dây dắt chó có đèn led · Đai yên thời trang cho chó · Áo khoác cho chó mùa đông · Giường nệm êm cho mèo · Bình nước cho chó di động · Dầu gội dịu cho chó nhạy cảm · Khăn lau tai cho mèo · Găng tay chải lông cho chó · Bột hút mùi chuồng nuôi · Bàn chải đánh răng cho chó

### 9.6. Lịch hẹn (60) và đơn hàng (40)

**Lịch hẹn:** sinh 60 bản ghi trải trong **90 ngày** gần nhất.
- `userId` xoay vòng `usr-cus-1`, `usr-cus-2`, `usr-cus-3`.
- `petId` xoay vòng `pet-1` → `pet-7`.
- `serviceId` xoay vòng `srv-1` → `srv-9`.
- `status` xoay vòng `pending`, `confirmed`, `completed`, `cancelled`.
- Giờ bắt đầu: `9 + ((i * 3) % 9)` giờ, phút `0` nếu `i` chẵn, `30` nếu `i` lẻ.
- `endTime` = `startTime + duration` của dịch vụ.
- `totalPrice` lấy theo bảng giá ở mục 9.3.
- `paymentStatus`: `paid` nếu `completed`, ngược lại `unpaid`; `paidAt` = `endTime` khi `paid`.
- `note`: "Vui lòng gọi trước khi đến." cho mỗi bản ghi thứ 5, còn lại rỗng.

**Đơn hàng:** sinh 40 bản ghi trải trong **90 ngày** gần nhất.
- `userId` xoay vòng 3 khách hàng.
- `status` xoay vòng `pending`, `shipping`, `completed`, `cancelled`.
- Mỗi đơn 1 sản phẩm, `qty` = `1 + (i % 3)`, giá xoay vòng 180000 / 95000 / 75000.
- `address`: "123 Nguyễn Văn Linh, Quận 5, TP. Hồ Chí Minh"; `phone` = `090200000{1|2|3}`.
- `paymentStatus`: `paid` nếu `completed`, ngược lại `unpaid`.

### 9.7. Tin tức (6)

| id | Tiêu đề | type |
| --- | --- | --- |
| `news-1` | Ưu đãi 20% combo Tắm & Grooming cơ bản | promotion |
| `news-2` | Hướng dẫn tắm đúng cách cho chó con | tip |
| `news-3` | PawCare mở rộng dịch vụ lưu trú theo giờ | service |
| `news-4` | 5 loại thức ăn mèo nên tránh | tip |
| `news-5` | Mua 2 tặng 1 thức ăn hạt tháng 12 | promotion |
| `news-6` | PawCare tuyển dụng nhân viên chăm sóc thú cưng | company |

### 9.8. Nội dung trang chủ

- **3 banner:** tiêu đề, phụ đề, ảnh `https://placehold.co/1200x600/...`, nút chính "Đặt lịch ngay" → `/dat-lich`, nút phụ "Xem sản phẩm" → `/san-pham`.
- **6 ảnh gallery** dùng `https://placehold.co/800x600/...`.
- **intro:** tiêu đề "Về PawCare" + đoạn mô tả.
- **9 trường tiêu đề** đầy đủ, không rỗng.

## 10. Ví dụ request / response

### 10.1. Đăng nhập

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "anh@gmail.com", "password": "khach123" }
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "usr-cus-1",
    "name": "Trần Minh Anh",
    "email": "anh@gmail.com",
    "phone": "0902000001",
    "role": "customer",
    "createdAt": "2024-02-11T02:00:00.000Z"
  }
}
```

### 10.2. Đặt lịch

```http
POST /api/appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "serviceId": "srv-1",
  "petId": "pet-1",
  "startTime": "2026-12-10T02:00:00.000Z",
  "note": "Vui lòng gọi trước khi đến."
}
```

```json
{
  "id": "apt-m1x2y3",
  "userId": "usr-cus-1",
  "petId": "pet-1",
  "serviceId": "srv-1",
  "startTime": "2026-12-10T02:00:00.000Z",
  "endTime": "2026-12-10T03:30:00.000Z",
  "status": "pending",
  "note": "Vui lòng gọi trước khi đến.",
  "totalPrice": 320000,
  "paymentStatus": "unpaid",
  "paidAt": null
}
```

### 10.3. Giờ trống

```http
GET /api/appointments/availability?date=2026-12-10&serviceId=srv-1
```

```json
[
  { "time": "08:00", "available": true },
  { "time": "08:30", "available": true },
  { "time": "09:00", "available": false },
  { "time": "09:30", "available": true }
]
```

### 10.4. Đặt hàng

```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Trần Minh Anh",
  "phone": "0902000001",
  "address": "123 Nguyễn Văn Linh, Quận 5, TP. Hồ Chí Minh",
  "note": "Gọi trước khi giao",
  "items": [{ "productId": "prd-1", "qty": 2 }]
}
```

```json
{
  "id": "ord-a1b2c3",
  "userId": "usr-cus-1",
  "items": [{ "productId": "prd-1", "name": "Thức ăn hạt cho chó vị thịt", "price": 45000, "qty": 2 }],
  "totalPrice": 90000,
  "status": "pending",
  "address": "123 Nguyễn Văn Linh, Quận 5, TP. Hồ Chí Minh",
  "phone": "0902000001",
  "name": "Trần Minh Anh",
  "note": "Gọi trước khi giao",
  "paymentStatus": "unpaid",
  "createdAt": "2026-12-07T12:00:00.000Z"
}
```

### 10.5. Danh sách có phân trang

```http
GET /api/products?category=thuc-an&petType=dog&sort=price-asc&page=1&pageSize=12
```

```json
{
  "items": [ /* ... */ ],
  "total": 5,
  "page": 1,
  "pageSize": 12
}
```

### 10.6. Lỗi

```json
{ "message": "Khung giờ này đã kín, vui lòng chọn giờ khác", "code": 409 }
```

---
## 11. Lộ trình triển khai backend

Làm lần lượt từng giai đoạn. Hết mỗi giai đoạn phải chạy được và **test tay bằng Postman/cURL**, tóm tắt những gì đã làm rồi dừng lại chờ xác nhận.

| Giai đoạn | Nội dung | Kết quả |
| --- | --- | --- |
| **0. Nền tảng** | Khởi tạo project, cài express/mongoose/bcrypt/jsonwebtoken/cors/zod, cấu trúc thư mục, `.env.example`, kết nối MongoDB, health check `GET /api/health`, middleware lỗi tập trung | Server chạy, kết nối DB thành công |
| **1. Model** | 10 schema Mongoose theo mục 7, script seed theo mục 9 | `npm run seed` tạo đủ dữ liệu mẫu |
| **2. Xác thực** | Middleware `requireAuth` / `requireAdmin`, 6 endpoint xác thực (mục 5.1) | Đăng nhập/đăng ký/đổi mật khẩu hoạt động |
| **3. Danh mục & sản phẩm** | 10 endpoint mục 5.5, có slug tự sinh, lọc theo giá hiệu dụng | Lọc, sắp xếp, phân trang đúng |
| **4. Dịch vụ & cài đặt** | 5 endpoint dịch vụ (mục 5.3), 2 endpoint settings (mục 5.8) | Chặn khoảng cân nặng chồng lấn; cài đặt ảnh hưởng giờ trống |
| **5. Thú cưng & đặt lịch** | 4 endpoint pet, 7 endpoint appointment (mục 5.2, 5.4), **thuật toán giờ trống** (mục 6.1), luồng trạng thái (mục 6.3) | Đặt lịch chạy đúng, giờ đầy bị chặn |
| **6. Đơn hàng** | 5 endpoint order (mục 5.6), trừ/hoàn kho (mục 6.4) | Vượt tồn kho bị chặn; hủy đơn hoàn đúng kho |
| **7. Báo cáo & khách hàng** | 7 endpoint báo cáo (mục 5.7), 2 endpoint user admin (mục 5.8) | Dashboard hiển thị đúng số liệu |
| **8. Nội dung trang chủ & chat** | 2 endpoint home-content, 1 endpoint chat (mục 5.8, 5.9) | Sửa trang chủ hiện ngay trên `/` |
| **9. Kết nối frontend** | Đặt `VITE_USE_MOCK=false`, chạy song song 2 server, rà soát từng màn hình | Frontend chạy hoàn toàn trên API thật |

### Quy ước mã nguồn

- Tên biến, hàm, tệp bằng tiếng Anh; **message trả về cho client bằng tiếng Việt**.
- Tách `controller` (tiếp nhận/trả về) và `service` (logic nghiệp vụ) khi logic dài hơn ~30 dòng.
- Mọi handler bất đồng bộ bọc trong `asyncHandler` để lỗi về đúng middleware.
- Dùng `ApiError` với tham số `(message, statusCode)` thay vì `throw new Error`.
- Không `console.log` rác; dùng logger.
- Gom các truy vấn MongoDB lặp lại vào `services/` để tái sử dụng.

### Cấu hình CORS

```js
app.use(cors({
  origin: process.env.CORS_ORIGIN,   // http://localhost:5173
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
```

---

## 12. Tiêu chí nghiệm thu

- [ ] `npm install` rồi `npm run seed` rồi `npm run dev` chạy được; `GET /api/health` trả `200`.
- [ ] Tất cả **47 endpoint** trong mục 5 phản hồi đúng cấu trúc đã nêu.
- [ ] Đăng nhập bằng `admin@pawcare.vn` / `admin123` và `anh@gmail.com` / `khach123`.
- [ ] Đăng ký được tài khoản mới; email trùng trả **409** với message tiếng Việt.
- [ ] Khách đăng nhập gọi `GET /admin/reports/summary` trả **403**.
- [ ] Không endpoint nào trả về trường `password`.
- [ ] Luồng đặt lịch hoàn chỉnh: giá tính **đúng theo cân nặng**; khung giờ đã đầy **không chọn được**; `GET /availability` khớp với `POST /appointments`.
- [ ] Hủy lịch bị chặn khi còn dưới **2 giờ**; hủy đơn chỉ được khi "Chờ xử lý".
- [ ] Đặt hàng vượt tồn kho trả **409**; hủy đơn **hoàn lại đúng số lượng** vào kho.
- [ ] Chuyển trạng thái không hợp lệ (ví dụ `completed → pending`) trả **400**.
- [ ] Đổi `capacity` trong cài đặt → lưới giờ trống ở trang đặt lịch thay đổi ngay.
- [ ] Sửa nội dung trang chủ ở `/admin/trang-chu` → trang `/` hiển thị lại.
- [ ] Dashboard hiển thị đúng số liệu từ seed (60 lịch hẹn, 40 đơn hàng trong 90 ngày).
- [ ] Mọi lỗi trả về `{ message, code }` với `message` tiếng Việt.

---

## 13. Bắt đầu

Bắt đầu bằng **Giai đoạn 0**. Nếu có điểm nào chưa rõ hoặc cần quyết định (ví dụ dùng Express 4 hay 5, có dùng TypeScript hay không, chatbot dùng OpenAI hay rule-based), hỏi ngắn gọn trước khi làm; còn lại tự quyết định theo tài liệu này và ghi chú lại trong phần tóm tắt cuối mỗi giai đoạn.

**Tài liệu tham chiếu đầy đủ về frontend:** [`TOAN_BO_FRONTEND.md`](./TOAN_BO_FRONTEND.md)

---

<div align="center">

**PawCare API** · 53 endpoint · 11 collection · MERN · sẵn sàng nối với frontend đã hoàn thành

</div>
