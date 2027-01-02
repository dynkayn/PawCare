# Chạy web PawCare và trình bày theo từng quyền

## 1. Cài đặt lần đầu (chỉ làm trên máy mới)

Máy cần có Node.js 20 trở lên và MongoDB. Máy đã chạy web rồi thì bỏ qua mục này.

```powershell
cd server
npm install
copy .env.example .env
npm run seed          # nạp dữ liệu mẫu, XÓA dữ liệu đang có trong database

cd ..\client
npm install
copy .env.example .env
```

Sau đó mở `client/.env`, đổi `VITE_USE_MOCK=true` thành `false`. Nếu file `.env` đã có sẵn thì không chạy lệnh `copy`, để khỏi ghi đè.

`npm run seed` cần database đang chạy (Terminal 1 ở mục 2).

## 2. Chạy web

Mở VS Code tại thư mục `PawCare`, mở 3 terminal (PowerShell). Chạy theo đúng thứ tự.

**Terminal 1: cơ sở dữ liệu**

```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "$env:USERPROFILE\PawCare-mongo-data" --bind_ip 127.0.0.1 --wiredTigerCacheSizeGB 0.5 --quiet
```

Thư mục `PawCare-mongo-data` phải có sẵn (máy mới thì tạo thư mục trống). Nếu dịch vụ MongoDB của Windows đang chạy được thì bỏ qua Terminal 1.

**Terminal 2: máy chủ**

```powershell
cd server
npm run dev
```

Chờ dòng `PawCare API đang chạy tại http://localhost:5000/api`.

**Terminal 3: giao diện**

```powershell
cd client
npm run dev
```

Mở http://localhost:5173. Dừng từng phần bằng `Ctrl + C`.

- PowerShell không cho chạy `npm` thì dùng `npm.cmd`.
- Báo trùng cổng là web đang chạy sẵn ở cửa sổ khác. Dùng luôn hoặc tắt cửa sổ đó.
- Vừa `git pull` code mới thì chạy lại `npm install` ở `server` và `client`, rồi khởi động lại máy chủ.

## 3. Dữ liệu

- Web chạy dữ liệu thật: mọi thao tác lưu vào MongoDB, tắt máy vẫn còn.
- Trên máy này dữ liệu nằm ở `C:\Users\<tên bạn>\PawCare-mongo-data`. Không xóa thư mục này.
- **Không chạy `npm run seed` nếu đang có dữ liệu cần giữ.**
- Dữ liệu và khóa AI không đi theo git. Máy khác sẽ có dữ liệu riêng.

## 4. Tài khoản và quyền

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Khách hàng | `anh@gmail.com` | `khach123` |
| Nhân viên | `nhanvien@pawcare.vn` | `nhanvien123` |
| Quản trị viên | `admin@pawcare.vn` | `admin123` |

Đây là tài khoản của dữ liệu mẫu. Nếu database chưa có tài khoản nhân viên (dữ liệu nạp trước khi có chức năng này), đăng nhập admin, vào **Nhân viên → Thêm nhân viên** và tạo với email, mật khẩu như trên.

| Chức năng | Khách hàng | Nhân viên | Quản trị viên |
| --- | --- | --- | --- |
| Đặt lịch, mua hàng, yêu thích | Có | | |
| Lịch hẹn, đơn hàng (trang quản trị) | | Có | Có |
| Xem thông tin khách hàng | | Có | Có |
| Đặt lại mật khẩu khách | | Không | Có |
| Yêu cầu tư vấn | | Xử lý, không xóa | Xử lý và xóa |
| Báo cáo, dịch vụ, sản phẩm, danh mục | | Không | Có |
| Nhận tin, trang chủ, cài đặt, nhân viên | | Không | Có |

## 5. Trình bày khi demo

Mở 3 cửa sổ để đăng nhập cùng lúc:

| Cửa sổ | Đăng nhập |
| --- | --- |
| Chrome thường | Khách hàng |
| Chrome ẩn danh (`Ctrl + Shift + N`) | Nhân viên |
| Edge | Quản trị viên |

Các cửa sổ ẩn danh dùng chung phiên đăng nhập, nên admin phải ở trình duyệt khác.

Làm theo đúng thứ tự từ trên xuống.

### A. Khách vãng lai (chưa đăng nhập)

| # | Thao tác | Kết quả |
| --- | --- | --- |
| 1 | Xem Dịch vụ, mở chi tiết một dịch vụ | Bảng giá theo cân nặng, lịch còn trống |
| 2 | Sản phẩm: tìm theo tên | Lọc được danh sách |
| 3 | Tin tức, mở một bài | Đọc được bài |
| 4 | Chatbot: "Chó 8kg tắm giá bao nhiêu ạ?" | Trả lời theo bảng giá cửa hàng |
| 5 | Liên hệ: gửi yêu cầu tư vấn | Gửi thành công |
| 6 | Cuối trang: đăng ký nhận tin | Đăng ký thành công |
| 7 | Bấm Đặt lịch, rồi gõ `/admin` | Đều chuyển sang trang đăng nhập |
| 8 | Đăng ký tài khoản mới (email chưa dùng) | Đăng nhập luôn |

### B. Khách hàng (dùng tài khoản vừa đăng ký)

| # | Thao tác | Kết quả |
| --- | --- | --- |
| 9 | Gõ `/admin` | Báo không có quyền |
| 10 | Xem hồ sơ cá nhân, thêm thú cưng | Có hồ sơ thú cưng |
| 11 | Đặt lịch 4 bước | "Chờ xử lý" |
| 12 | Đổi lịch sang ngày khác, rồi hủy lịch | "Đã hủy" |
| 13 | Đặt lại một lịch mới | "Chờ xử lý" |
| 14 | Mở chatbot, nhắn "Đặt lịch", chọn dịch vụ, thú cưng, ngày, giờ, bấm Xác nhận | "Đặt lịch thành công" |

Ở bước 14 chọn ngày khác với lịch ở bước 13, để không bị trùng giờ.

### C. Quản trị viên và nhân viên xử lý lịch

| # | Ai | Thao tác | Kết quả |
| --- | --- | --- | --- |
| 15 | Admin | Nhân viên: xem hoặc tạo tài khoản | Trang ghi rõ quyền của nhân viên |
| 16 | Nhân viên | Đăng nhập | Menu chỉ có 4 mục |
| 17 | Nhân viên | Lịch hẹn: tìm theo tên thú cưng, Xác nhận | Khách tải lại thấy "Đã xác nhận" |
| 18 | Nhân viên | Xem Lịch tuần, rồi quay lại Danh sách, bấm Hoàn thành | Được ghi nhận đã thu tiền |

### D. Mua hàng

| # | Ai | Thao tác | Kết quả |
| --- | --- | --- | --- |
| 19 | Khách | Bấm tim một sản phẩm, xem Yêu thích | Có trong danh sách |
| 20 | Khách | Thêm vào giỏ, đặt hàng COD | Đơn "Chờ xử lý" |
| 21 | Khách | Đơn hàng của tôi: Hủy đơn | Đơn hủy, kho được hoàn |
| 22 | Khách | Đặt một đơn mới | Đơn "Chờ xử lý" |
| 23 | Nhân viên | Đơn hàng: Giao hàng | Khách thấy "Đang giao", không tự hủy được |
| 24 | Nhân viên | Hoàn thành đơn | "Hoàn thành" |

### E. Chăm sóc khách và phân quyền

| # | Ai | Thao tác | Kết quả |
| --- | --- | --- | --- |
| 25 | Nhân viên | Yêu cầu tư vấn: đánh dấu đã xử lý | Không có nút xóa |
| 26 | Nhân viên | Khách hàng: xem chi tiết | Không có phần đặt lại mật khẩu |
| 27 | Nhân viên | Gõ `/admin/san-pham` | Báo không có quyền |
| 28 | Admin | Tổng quan | Doanh thu, biểu đồ |
| 29 | Admin | Khách hàng: đặt mật khẩu mới cho khách vừa đăng ký | Khách dùng mật khẩu mới |
| 30 | Admin | Danh mục: thêm một danh mục thử rồi xóa | Danh mục biến mất |

### F. Sửa và lưu thật (nhớ trả lại giá trị cũ)

| # | Trang | Thao tác | Khách thấy |
| --- | --- | --- | --- |
| 31 | Dịch vụ | Thêm một câu vào mô tả, lưu | Mô tả mới ở chi tiết dịch vụ |
| 32 | Dịch vụ | Ẩn rồi hiện lại một dịch vụ | Ẩn thì khách không thấy |
| 33 | Sản phẩm | Tăng tồn kho, lưu | Số hàng còn tăng |
| 34 | Nhận tin | Xem danh sách, Xuất CSV | |
| 35 | Trang chủ | Sửa nội dung giới thiệu, lưu | Trang chủ đổi theo |
| 36 | Cài đặt | Đổi số điện thoại, lưu | Số Hotline đổi theo |

## 6. Điểm nên nói khi giảng viên hỏi

- **Phân quyền kiểm tra ở cả hai phía.** Giao diện chặn trang (`client/src/routes/AdminRoute.jsx`), máy chủ chặn lệnh gọi (`requireAdmin`, `requirePermission` trong `server/src/middlewares/auth.js`). Danh sách quyền của nhân viên ở `server/src/config/permissions.js`.
- **Chống đặt vượt sức chứa.** Yêu cầu đặt lịch được xử lý lần lượt (`server/src/utils/bookingLock.js`).
- **Chống bán vượt kho.** Kho chỉ bị trừ khi còn đủ hàng (`createOrder` trong `server/src/services/order.service.js`).
- **Luồng của một chức năng:** trang (`client/src/pages`) gọi `client/src/api`, tới `server/src/routes`, rồi `services`, rồi `models`.
- **Chứng minh dữ liệu thật:** trong Chrome bấm `F12`, mở tab **Network**, thao tác trên web sẽ thấy các lệnh gọi tới `localhost:5000/api`. Terminal 2 cũng in ra từng yêu cầu.

## 7. Chatbot AI

Chatbot gọi AI của NVIDIA, cần có internet. Khóa nằm ở dòng `NVIDIA_API_KEY` trong `server/.env` (lấy ở https://build.nvidia.com). Đổi khóa hoặc model xong phải chạy lại máy chủ. Không gửi khóa cho người khác và không đưa lên git.

- Model chính: `nvidia/nemotron-3-ultra-550b-a55b`. Model dự phòng: `qwen/qwen4-35b-a3b`.
- Muốn đổi model chính, thêm `NVIDIA_MODEL=tên_model` vào `server/.env`.
- Giới hạn tài khoản: 40 lượt gọi mỗi phút, một câu hỏi tốn vài lượt.
- Chưa có khóa, AI lỗi hoặc quá 30 giây thì chatbot trả lời theo luật.

Code: `server/src/services/aiChat.service.js`, `server/src/utils/nvidia.js`.

Điểm nên nói: AI chỉ đọc dữ liệu qua công cụ do nhóm viết, không tự đặt lịch, không nhận tên, số điện thoại, email, địa chỉ của khách. Tình huống khẩn cấp trả lời theo luật, không phụ thuộc AI.

## 8. Kiểm tra trước hôm demo

- [ ] Ba terminal chạy được, trang chủ mở được.
- [ ] Đăng nhập được cả ba tài khoản.
- [ ] Xóa khách và lịch thử không muốn thầy thấy.
- [ ] Chatbot trả lời được trên mạng ở chỗ demo.
