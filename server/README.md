# PawCare API

REST API cho website chăm sóc thú cưng **PawCare** — Node.js + Express + MongoDB (Mongoose), xác thực JWT.

Khớp **chính xác** hợp đồng API mà frontend `client/` đang gọi: đổi `VITE_USE_MOCK=false` trong `client/.env` là chạy được ngay.

---

## Chạy nhanh

```bash
cd server
npm install
cp .env.example .env     # chỉnh MONGODB_URI / JWT_SECRET nếu cần
npm run seed             # tạo dữ liệu mẫu
npm run dev              # http://localhost:5000/api
```

Kiểm tra: `GET http://localhost:5000/api/health` → `{ "status": "ok" }`.

### Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị | `admin@pawcare.vn` | `admin123` |
| Khách hàng | `anh@gmail.com` | `khach123` |
| Khách hàng | `ngoc@gmail.com` | `khach123` |
| Khách hàng | `long@gmail.com` | `khach123` |

---

## Biến môi trường

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `PORT` | `5000` | Cổng chạy server |
| `NODE_ENV` | `production` | Để trống được coi là `production`: tắt morgan, chặn nạp và reset dữ liệu mẫu |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/pawcare` | Chuỗi kết nối MongoDB |
| `JWT_SECRET` | — | Khóa ký token. Khi chạy thật phải là chuỗi riêng từ 32 ký tự, nếu không server không khởi động |
| `JWT_EXPIRES_IN` | `7d` | Hạn token |
| `CORS_ORIGIN` | `http://localhost:5173` | Origin của frontend |

---

## Cấu trúc

```text
server/
├── src/
│   ├── index.js              # khởi động server
│   ├── app.js                # express, middleware, route
│   ├── config/               # env.js, db.js
│   ├── models/               # 10 schema Mongoose
│   ├── controllers/          # (logic nằm trong services/)
│   ├── services/             # logic nghiệp vụ
│   ├── routes/               # định nghĩa endpoint
│   ├── middlewares/          # auth, validate, errorHandler
│   ├── schemas/              # validate zod
│   ├── utils/                # ApiError, asyncHandler, datetime, slugify…
│   └── seed/                 # dữ liệu mẫu + script
└── tests/                    # script test tay từng giai đoạn
```

---

## Endpoint

Toàn bộ endpoint đều mount dưới `/api`. Xem chi tiết từng nhóm trong [`docs/PROMPT_BACKEND.md`](../docs/PROMPT_BACKEND.md) mục 5.

**Bảo mật**: `helmet` bật sẵn security header (tắt CSP vì API chỉ trả JSON), `express-rate-limit` chặn
300 req/phút cho toàn `/api`, 10 lần/15 phút cho `/auth/login` + `/auth/register`, 8 lần/giờ cho form
liên hệ và đăng ký nhận tin. Cấu hình ở `src/middlewares/rateLimit.js`.

| Nhóm | Tiền tố | Ghi chú |
| --- | --- | --- |
| Xác thực | `/auth`, `/users` | đăng ký, đăng nhập, hồ sơ, đổi mật khẩu |
| Thú cưng | `/pets` | chỉ thấy thú cưng của mình |
| Dịch vụ | `/services` | `includeHidden=true` cho admin |
| Đặt lịch | `/appointments` | `availability`, `me`, `cancel`, `reschedule`, admin `status` |
| Sản phẩm | `/products` | lọc, sắp xếp, phân trang |
| Danh mục | `/categories` | kèm `productCount` |
| Đơn hàng | `/orders` | trừ kho khi đặt, hoàn kho khi hủy |
| Báo cáo | `/admin/reports` | 7 endpoint, chỉ admin |
| Khách hàng | `/admin/users` | chỉ admin |
| Cài đặt | `/settings` | `capacity` + `slotStep` quyết định lưới giờ |
| Trang chủ | `/home-content` | admin sửa, đồng bộ ngay lên `/` |
| Tin tức | `/news` | công khai: `GET /` (lọc `type`, phân trang, mới nhất trước, không kèm `content`), `GET /:id` (kèm `content`) |
| Chat | `/chat` | trả về `blocks` |
| Liên hệ | `/contact-requests` | public `POST`, admin `GET/PUT/DELETE` tại `/admin/contact-requests`; gửi mail báo shop |
| Nhận tin | `/newsletter` | public `POST`, admin `GET` và `PUT /:id/unsubscribe` tại `/admin/newsletter` |

**Định dạng chung**

- Mọi danh sách: `{ items, total, page, pageSize }`
- Mọi lỗi: `{ message, code }` với message tiếng Việt
- Ngày giờ: chuỗi ISO 8601 UTC
- Tiền: số nguyên VND

---

## Quy tắc nghiệp vụ

- **Giờ trống**: duyệt `openTime → closeTime` theo `slotStep`, khung đã qua hoặc đã đủ `capacity` lịch (không tính lịch hủy) thì `available: false`. So khớp theo múi giờ `Asia/Ho_Chi_Minh`.
- **Giá theo cân nặng**: chọn tier khớp cân nặng thú cưng, không khớp thì lấy tier cuối; snapshot vào `totalPrice`.
- **Luồng lịch hẹn**: `pending → confirmed → completed`, nhánh `cancelled`; `completed` tự đánh dấu `paid`.
- **Luồng đơn hàng**: `pending → shipping → completed`, nhánh `cancelled`; hủy hoàn kho.
- **Hủy lịch** chỉ khi còn trên 2 giờ; **hủy đơn** chỉ khi `pending`.
- **Kho**: trừ khi tạo đơn, cộng lại khi hủy.

---

## Script

| Lệnh | Việc |
| --- | --- |
| `npm run dev` | chạy có nodemon |
| `npm start` | chạy production |
| `npm run seed` | xoá và tạo lại dữ liệu mẫu |
| `npm test` | chạy test tự động (vitest + supertest) |
| `npm run test:watch` | chạy test và tự chạy lại khi sửa code |
| `node scripts/acceptance-check.mjs` | chạy checklist nghiệm thu trên server đang chạy (xem `docs/BAO_CAO_KIEM_THU.md`) |

### Test tự động

`tests/api.test.js` kiểm tra có đúng/sai (28 test): phân quyền, quy tắc đặt lịch / đổi lịch,
giờ trống, tồn kho khi đặt hàng, tìm kiếm không dấu, danh mục trùng, giới hạn `pageSize`.

Test dùng CSDL riêng **`pawcare_test`** (cấu hình trong `vitest.config.js`) và tự nạp lại dữ liệu mẫu
mỗi lần chạy, nên **không đụng vào dữ liệu dev** `pawcare`. Chỉ cần MongoDB đang chạy.

### Quy tắc đặt lịch (server kiểm tra)

- Không đặt vào thời điểm đã qua, tối đa trước **30 ngày**.
- Giờ hẹn phải đúng khung (`openTime` + bội số `slotStep`) và dịch vụ phải **kết thúc trước giờ đóng cửa**.
- Một lịch chiếm chỗ **suốt thời lượng dịch vụ**; số lịch đồng thời không vượt `capacity`.
- Một bé không có 2 lịch chồng giờ. Dịch vụ đang ẩn không đặt được.
- Dịch vụ **lưu trú** (`type: boarding`): chỉ cần giờ gửi bé nằm trong giờ mở cửa, không tính vào `capacity`.
- Đổi lịch: chỉ với lịch `pending`/`confirmed`, còn trên 2 giờ, và áp dụng đủ các quy tắc trên.

### Test tay từng giai đoạn

Các script trong `tests/` khởi động app trên cổng ngẫu nhiên rồi gọi API thật:

```bash
node tests/stage2.auth.mjs
node tests/stage3.catalog.mjs
node tests/stage4.services.mjs
node tests/stage5.appointments.mjs
node tests/stage6.orders.mjs
node tests/stage7.reports.mjs
node tests/stage8.content.mjs
```

> Chạy `npm run seed` trước khi test lại từ đầu, vì các script tạo dữ liệu mới.

## Chatbot AI (NVIDIA)

Điền `NVIDIA_API_KEY` vào `server/.env` (lấy ở https://build.nvidia.com). Để trống thì chatbot trả lời theo luật.

- `NVIDIA_MODEL` mặc định `nvidia/nemotron-3-ultra-550b-a55b`, `NVIDIA_FALLBACK_MODEL` mặc định `qwen/qwen4-35b-a3b`.
- Tin khách nhắn, lịch hẹn, đơn hàng và thú cưng (không gồm tên, số điện thoại, email, địa chỉ) được gửi tới NVIDIA để trả lời.
