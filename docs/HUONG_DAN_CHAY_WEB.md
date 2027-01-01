# Chạy web PawCare từ code và trình bày theo từng quyền

## 1. Chạy web

Mở VS Code tại thư mục `PawCare`, mở 3 terminal (PowerShell), mỗi terminal chạy một phần.

Nếu web đang mở sẵn, đóng các cửa sổ `mongod.exe`, `PawCare 2 - Backend API` và `PawCare 3 - Web` trước, để không bị báo trùng cổng.

**Terminal 1: cơ sở dữ liệu**

```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "$env:USERPROFILE\PawCare-mongo-data" --bind_ip 127.0.0.1 --wiredTigerCacheSizeGB 0.5 --quiet
```

**Terminal 2: backend**

```powershell
cd server
npm run dev
```

Chờ thấy dòng `PawCare API đang chạy tại http://localhost:5000/api`.

**Terminal 3: giao diện**

```powershell
cd client
npm run dev
```

Mở http://localhost:5173. Dừng từng phần bằng `Ctrl + C`.

Nếu PowerShell không cho chạy `npm`, dùng `npm.cmd` thay cho `npm`.

## 2. Chứng minh web chạy dữ liệu thật

- `client/.env` có `VITE_USE_MOCK=false`, nghĩa là không dùng dữ liệu giả.
- Trong Chrome bấm `F12`, mở tab **Network**, thao tác trên web sẽ thấy các lệnh gọi tới `localhost:5000/api`.
- Terminal 2 in ra từng yêu cầu backend nhận được.

## 3. Trình bày theo quyền

Dùng hai cửa sổ: một cửa sổ thường cho khách, một cửa sổ ẩn danh (`Ctrl + Shift + N`) cho admin. Như vậy hai tài khoản đăng nhập cùng lúc được.

Tài khoản: khách `anh@gmail.com` / `khach123`, admin `admin@pawcare.vn` / `admin123`.

### Khách vãng lai (chưa đăng nhập)

| Thao tác | Kết quả | Code |
| --- | --- | --- |
| Xem trang chủ, dịch vụ, sản phẩm, tin tức | Xem được | `client/src/App.jsx` |
| Bấm Đặt lịch | Chuyển sang trang đăng nhập | `client/src/routes/PrivateRoute.jsx` |
| Gõ địa chỉ `/admin` | Bị chặn | `client/src/routes/AdminRoute.jsx` |

### Khách hàng và quản trị

Làm theo đúng thứ tự để thấy một bên đổi trạng thái thì bên kia thấy gì.

| # | Ai | Thao tác | Kết quả | Code ở backend (`server/src`) |
| --- | --- | --- | --- | --- |
| 1 | Khách | Đăng nhập | Vào được khu tài khoản | `services/auth.service.js` |
| 2 | Khách | Gõ địa chỉ `/admin` | Báo không có quyền | `middlewares/auth.js` |
| 3 | Khách | Thêm thú cưng | Có hồ sơ, giá tính theo cân nặng | `services/pet.service.js` |
| 4 | Khách | Đặt lịch 4 bước | Lịch "Chờ xử lý" | `services/appointment.service.js` |
| 5 | Admin | Lịch hẹn, bấm Xác nhận | Khách tải lại thấy "Đã xác nhận" | `services/appointment.service.js` |
| 6 | Admin | Bấm Hoàn thành | Được ghi nhận đã thu tiền | `services/appointment.service.js` |
| 7 | Khách | Bấm tim một sản phẩm | Có trong "Sản phẩm yêu thích" | `services/favorite.service.js` |
| 8 | Khách | Thêm vào giỏ, đặt hàng COD | Đơn "Chờ xử lý", kho bị trừ | `services/order.service.js` |
| 9 | Admin | Đơn hàng, bấm Giao hàng | Khách thấy "Đang giao", không tự hủy được | `services/order.service.js` |
| 10 | Admin | Bấm Hoàn thành | Đơn "Hoàn thành" | `services/order.service.js` |
| 11 | Admin | Khách hàng, bấm Xem chi tiết, nhập mật khẩu mới, bấm Đặt mật khẩu mới (dùng khi khách quên) | Khách đăng nhập bằng mật khẩu mới | `services/auth.service.js` |

### Điểm nên nói khi giảng viên hỏi

- **Phân quyền kiểm tra ở cả hai phía.** Giao diện chặn trang, backend chặn lệnh gọi (`requireAuth`, `requireAdmin` trong `middlewares/auth.js`). Chỉ chặn ở giao diện thì không đủ.
- **Chống đặt vượt sức chứa.** Các yêu cầu đặt lịch được xử lý lần lượt (`utils/bookingLock.js`).
- **Chống bán vượt kho.** Kho chỉ bị trừ khi còn đủ hàng (`createOrder` trong `services/order.service.js`).
- **Luồng đi của một chức năng:** trang (`client/src/pages`) gọi `client/src/api`, tới `server/src/routes`, rồi `services`, rồi `models`.

## 4. Chatbot AI

Chatbot gọi AI của NVIDIA. Khóa nằm ở dòng `NVIDIA_API_KEY` trong `server/.env` (lấy ở https://build.nvidia.com). Đổi khóa hoặc model xong phải chạy lại backend.

- Model chính: `nvidia/nemotron-3-ultra-550b-a55b`.
- Model dự phòng khi model chính lỗi: `qwen/qwen4-35b-a3b`.
- Muốn đổi model chính, thêm vào `server/.env` dòng `NVIDIA_MODEL=tên_model`.
- Giới hạn tài khoản: tối đa 40 lượt gọi mỗi phút, một câu hỏi tốn vài lượt.
- AI lỗi hoặc quá 30 giây thì chatbot tự trả lời theo luật.

Code: `server/src/services/aiChat.service.js` (prompt và công cụ AI được dùng), `server/src/utils/nvidia.js` (gọi NVIDIA).

Điểm nên nói: AI chỉ đọc dữ liệu qua công cụ do mình viết, không tự đặt lịch, không nhận tên, số điện thoại, email, địa chỉ của khách. Tình huống khẩn cấp trả lời theo luật, không phụ thuộc AI.

## 5. Lưu ý

- Dữ liệu nằm ở `C:\Users\<tên bạn>\PawCare-mongo-data`, là bản chép từ dữ liệu gốc.
- Nếu sau này dịch vụ MongoDB của Windows chạy lại được thì bỏ qua Terminal 1, và chạy một lần `node scripts/rename-image-paths.mjs` trong thư mục `server` để ảnh không bị lỗi.
