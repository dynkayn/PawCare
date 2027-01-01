# Báo cáo chức năng và tiến độ PawCare

Ngày kiểm tra: 01/01/2027

## 1. Tóm tắt

**Tiến độ khoảng 95%** (27,5/29 điểm).

| Trạng thái | Số chức năng | Điểm |
| --- | --- | --- |
| ✅ Đã xong | 27 | 27 |
| 🟡 Xong một phần (gửi email) | 1 | 0,5 |
| ❌ Chưa làm (quản lý tin tức) | 1 | 0 |
| **Tổng** | **29** | **27,5** |

Tự lấy lại mật khẩu qua email (khách liên hệ cửa hàng, admin đặt mật khẩu mới), mã giảm giá và thanh toán online (trả tại cửa hàng) đã được loại khỏi phạm vi.

## 2. Kết quả chạy thử (sau khi sửa)

| Hạng mục | Kết quả |
| --- | --- |
| Test tự động backend | 179/179 đạt |
| Test tự động frontend | 99/99 đạt |
| Lint (soát lỗi cú pháp, quy tắc code) | 0 lỗi, 0 cảnh báo |
| Build (đóng gói để chạy thật) | Thành công |

## 3. Danh sách chức năng

### Khách hàng

| # | Chức năng | Trạng thái | Ghi chú |
| --- | --- | --- | --- |
| 1 | Trang chủ | ✅ | |
| 2 | Đăng ký, đăng nhập, hồ sơ, đổi mật khẩu | ✅ | |
| 3 | Quản lý thú cưng | ✅ | Đã sửa lỗi khi xóa |
| 4 | Xem dịch vụ và chi tiết | ✅ | |
| 5 | Xem lịch còn trống | ✅ | |
| 6 | Đặt lịch | ✅ | Đã sửa lỗi đặt vượt sức chứa |
| 7 | Xem, hủy, đổi lịch hẹn | ✅ | |
| 8 | Tìm và lọc sản phẩm | ✅ | |
| 9 | Giỏ hàng | ✅ | |
| 10 | Đặt hàng trả tiền khi nhận (COD) | ✅ | |
| 11 | Chuyển khoản qua mã VietQR | ✅ | Admin xác nhận đã nhận tiền bằng tay |
| 12 | Xem và hủy đơn hàng | ✅ | |
| 13 | Tin tức | ✅ | |
| 14 | Liên hệ, đăng ký nhận tin | ✅ | |
| 15 | Chatbot tư vấn bằng AI (NVIDIA) | ✅ | Không có khóa hoặc AI lỗi thì trả lời theo luật |
| 16 | Yêu thích sản phẩm | ✅ | Lưu theo tài khoản trên máy chủ, có trang danh sách |
| 17 | Tự lấy lại mật khẩu qua email | Không làm | Khách liên hệ cửa hàng |
| 18 | Mã giảm giá | Không làm | |
| 19 | Thanh toán online (VNPay, MoMo) | Không làm | |

### Quản trị và hệ thống

| # | Chức năng | Trạng thái | Ghi chú |
| --- | --- | --- | --- |
| 20 | Bảng tổng quan, báo cáo | ✅ | |
| 21 | Quản lý lịch hẹn | ✅ | |
| 22 | Quản lý dịch vụ | ✅ | |
| 23 | Quản lý sản phẩm | ✅ | |
| 24 | Quản lý danh mục | ✅ | |
| 25 | Quản lý đơn hàng | ✅ | |
| 26 | Danh sách khách hàng, đặt lại mật khẩu cho khách | ✅ | |
| 27 | Yêu cầu tư vấn | ✅ | |
| 28 | Danh sách đăng ký nhận tin | ✅ | |
| 29 | Sửa nội dung trang chủ | ✅ | |
| 30 | Cài đặt cửa hàng | ✅ | |
| 31 | Gửi email thông báo | 🟡 | Mặc định chỉ ghi ra màn hình, cần cấu hình SMTP để gửi thật |
| 32 | Quản lý bài viết tin tức | ❌ | |

## 4. Lỗi đã sửa

| Lỗi | Mức độ | Cách sửa |
| --- | --- | --- |
| 10 yêu cầu cùng lúc đều đặt được một khung giờ dù sức chứa là 3 | Nghiêm trọng | Đặt lịch và đổi lịch xếp hàng xử lý lần lượt (`server/src/utils/bookingLock.js`) |
| Xóa được thú cưng đang có lịch hẹn sắp tới | Trung bình | Chặn xóa và báo khách hủy lịch trước (cả server và dữ liệu giả) |

Giới hạn: hàng đợi đặt lịch chỉ đúng khi server chạy một bản. Nếu chạy nhiều bản song song thì phải chuyển khóa sang cơ sở dữ liệu hoặc Redis.

Lịch đã hoàn thành hoặc đã qua vẫn mất tên thú cưng nếu khách xóa hồ sơ sau đó.

## 5. Bảo mật

### Đã sửa

- Khi chạy thật, server từ chối khởi động nếu `JWT_SECRET` thiếu, dùng chuỗi mẫu hoặc ngắn hơn 32 ký tự.
- Không khai báo `NODE_ENV` thì được coi là chạy thật.
- Chỉ nạp dữ liệu mẫu (`npm run seed`) được khi `NODE_ENV=development`.
- Đăng nhập sai chỉ báo chung "Email hoặc mật khẩu không đúng".
- Nâng cấp `zod`, `react-router-dom` 6 và một số thư viện phụ.

### Còn lại

| Vấn đề | Chi tiết |
| --- | --- |
| `mongoose`/`mongodb` | Còn cảnh báo mức nghiêm trọng, cần nâng lên phiên bản lớn mới và test lại |
| `react-router` | Còn cảnh báo mức cao, cần nâng lên phiên bản 7 và test lại |
| Công cụ phát triển (`vite`, `vitest`...) | Còn cảnh báo, không nằm trong bản chạy thật |
| Đăng ký tài khoản | Vẫn báo "Email này đã được sử dụng" |
| Tài khoản mẫu | Nếu dữ liệu mẫu đã nạp lên máy chủ thật thì phải đổi mật khẩu |

## 6. Việc còn lại

- Trang quản lý bài viết tin tức (chờ duyệt hướng làm).
- Ảnh đã bỏ logo và biển hiệu Pawie, nhưng nhiều ảnh vẫn lấy từ trang pawiepethouse.com. Cần thay bằng ảnh của cửa hàng trước khi công khai.
- Cơ sở dữ liệu cũ phải chạy `node scripts/rename-image-paths.mjs` trong thư mục `server` một lần.

## 7. Thứ tự đề xuất

1. Nâng `mongoose` và `react-router` lên phiên bản mới.
2. Làm trang quản lý tin tức.
3. Thay ảnh thật của cửa hàng.

## 8. Phạm vi kiểm tra

- Đã đọc kỹ phần lõi backend: đăng nhập, phân quyền, đặt lịch, đơn hàng, giỏ hàng.
- Phần còn lại chủ yếu dựa vào test, lint và build, chưa đọc từng dòng.
- Đã bấm thử trên trình duyệt với server và cơ sở dữ liệu thật: đặt lịch, đơn hàng, yêu thích, đặt lại mật khẩu. Chưa thử được VietQR vì chưa cấu hình tài khoản ngân hàng.
- Dịch vụ MongoDB trên máy đang dừng do lỗi (mã 1067). Web đang chạy trên bản chép của dữ liệu gốc, dữ liệu gốc không bị sửa.
