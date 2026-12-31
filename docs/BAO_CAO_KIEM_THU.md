# Báo cáo kiểm thử PawCare

Ngày kiểm thử: 31/12/2026 · Môi trường: Windows 11, Node 20.17, MongoDB 4.2, Chrome (headless)

## 1. Tóm tắt

| Hạng mục | Kết quả |
| --- | --- |
| Test tự động backend (`server`: `npm test`) | **160/160 đạt** (6 file, vitest + supertest) |
| Test tự động frontend (`client`: `npm test`) | **97/97 đạt** (20 file, Vitest + React Testing Library) |
| Lint frontend (`npm run lint`, `npx eslint .`) | 0 lỗi, 0 cảnh báo |
| Checklist nghiệm thu trên API thật | **15/15 đạt** (sau khi sửa 1 lỗi) |
| Responsive 360 / 768 / 1280px | 23 trang × 3 cỡ = 69 lượt: **không tràn ngang, không lỗi console** |
| Lighthouse (10 trang × mobile/desktop) | Accessibility 94–100 · Best Practices 100 · SEO 91–92 · Performance 45–100 |

Trong quá trình kiểm thử đã tìm và **sửa 5 lỗi**, trong đó có 1 lỗi nghiêm trọng làm khách hàng không hủy hoặc đổi được lịch hẹn nào (mục 5). Còn 3 việc nên làm tiếp (mục 6).

## 2. Cách chạy lại

```bash
# Backend: test tu dong (dung CSDL rieng pawcare_test, khong dung vao du lieu dev)
cd server && npm test

# Frontend: test tu dong + lint
cd client && npm test && npm run lint

# Checklist nghiem thu tren server that
cd server
npm run seed
npm run dev                              # terminal khac
node scripts/acceptance-check.mjs        # in ĐẠT / LỖI tung muc
npm run seed                             # script co ghi du lieu thu -> nap lai du lieu mau
```

Lighthouse và kiểm tra responsive chạy trên **bản build production** (`vite build` + `vite preview`, `VITE_USE_MOCK=false`), vì server dev của Vite không phản ánh đúng hiệu năng thật.

## 3. Test tự động

### Backend: 160 test

| Nhóm | Số test | Nội dung chính |
| --- | --- | --- |
| Xác thực và phân quyền | 3 | Sai mật khẩu trả 401, khách gọi API admin trả 403, không sửa được thú cưng của người khác |
| Đặt lịch, giờ trống, đổi lịch | 13 | Ngày đã qua, ngoài giờ mở cửa, quá 30 ngày, dịch vụ đang ẩn, trùng giờ cùng thú cưng, lịch dài chiếm chỗ các khung sau |
| Đơn hàng và tồn kho | 5 | Không bán vượt kho (kể cả đặt cùng lúc), hủy đơn hoàn kho đúng 1 lần, giá lấy từ server |
| Tìm kiếm không dấu, danh mục trùng tên, phân trang | 7 | |
| Chatbot đặt lịch | 3 | Đi hết các bước tạo lịch thật trong CSDL |
| **Chatbot tư vấn chăm sóc (mới)** | 45 | Hiểu câu có dấu và không dấu; khẩn cấp luôn được ưu tiên; đồ ăn được hay cấm; khẩu phần và tuổi; câu hỏi nối tiếp; mọi nút gợi ý đều có câu trả lời; chỉ đọc hồ sơ thú cưng của chính khách; hạt gợi ý đúng độ tuổi |
| **Xem lịch còn trống (mới)** | 25 | Tổng quan 30 ngày khớp giờ trống từng ngày, không lộ thông tin khách; ngày kín; hiểu "mai", "thứ 7", "5/1", "3h chiều"; đặt lịch từ giờ trống trong chat |
| **Thanh toán chuyển khoản (mới)** | 7 | Khách báo đã chuyển, chỉ admin xác nhận tiền; chưa nhận tiền thì chưa giao được; hủy đơn đã chuyển phải qua cửa hàng; tìm đơn bằng nội dung chuyển khoản; bật tắt trong Cài đặt |
| Tin tức | 4 | Danh sách (không kèm nội dung), lọc theo loại, phân trang, chi tiết có nội dung, 404 tiếng Việt |
| **Thông tin dịch vụ (mới)** | 3 | Chi tiết có ảnh phụ, quy trình, lưu ý; admin lưu lại được dịch vụ mẫu; khoảng cân nặng chồng lấn thật vẫn bị từ chối |
| **Báo cáo (mới)** | 5 | Chỉ admin xem được; số liệu khớp CSDL; doanh thu theo ngày cộng lại bằng tổng; dashboard cập nhật ngay khi có lịch mới |
| **Hủy lịch theo mốc 2 giờ (mới)** | 3 | Còn dưới 2 giờ trả 400; còn trên 2 giờ thì hủy được; lịch của người khác trả 404 |
| **Chuyển trạng thái sai (mới)** | 7 | Lịch hẹn: `pending → completed`, `completed → pending`, `cancelled → confirmed` trả 400. Đơn hàng: `pending → completed` trả 400, khách không hủy được đơn đang giao, admin hủy đơn đang giao thì hoàn kho |
| **Cài đặt ảnh hưởng giờ trống (mới)** | 3 | Giảm `capacity` thì khung đã có lịch bị khóa ngay; đổi `slotStep` thì lưới giờ đổi theo; giờ mở cửa sau giờ đóng cửa trả 400 |
| **Thông báo lỗi tiếng Việt (mới)** | 3 | Thiếu trường, giá trị enum lạ, ưu tiên message riêng trong schema |
| **Nội dung trang chủ (mới)** | 4 | Chỉ admin sửa được; sửa một phần thì giữ nguyên phần còn lại; ảnh thư viện tối đa 12; lưu lựa chọn hiện chữ trên banner |
| **Sản phẩm, dịch vụ đang ẩn (mới)** | 3 | Khách nhận 404 và không lấy được qua `includeHidden`, admin vẫn xem được; đánh dấu nổi bật không làm sản phẩm bị ẩn |
| **Form liên hệ và nhận tin (mới)** | 8 | Gửi không cần đăng nhập; validate; admin xem, xử lý, xóa; email chuẩn hóa chữ thường; đăng ký lại không tạo trùng; vượt 8 lần/giờ trả 429 |
| **Giỏ hàng ở máy chủ (mới)** | 9 | Bắt buộc đăng nhập; thêm, đổi, xóa, hoàn tác; mỗi tài khoản một giỏ; gộp giỏ không vượt kho và không cộng đôi khi gửi lại; giá và tồn kho luôn mới; hai thiết bị thêm cùng lúc không mất hàng; đặt hàng xong chỉ bỏ sản phẩm đã đặt |

### Frontend: 97 test

| File | Số test | Nội dung |
| --- | --- | --- |
| `utils/pricing.test.js` | 9 | Chọn khoảng giá theo cân nặng (2 đầu mút, khoảng cuối không giới hạn, không khớp thì lấy khoảng cuối) |
| `utils/validators.test.js` | 11 | Email, mật khẩu, số điện thoại VN, đăng ký, thú cưng, sản phẩm (giá khuyến mãi để trống không bị ép thành 0), cài đặt |
| `utils/format.test.js` | 11 | Tiền `350.000 đ`, ngày giờ theo `Asia/Ho_Chi_Minh` (chạy với `TZ=UTC` để không phụ thuộc giờ máy), `hoursUntil`, tuổi thú cưng |
| `mocks/availability.test.js` | 11 | Thuật toán giờ trống của bản dữ liệu giả: khung cuối theo thời lượng dịch vụ, `capacity`, lịch dài, lịch hủy, lưu trú, khung đã qua, đổi `capacity`/`slotStep` |
| `components/chat/ChatWidget.test.jsx` | 4 | Thẻ hướng dẫn và nút gợi ý, đóng và mở lại, nút Gửi lại, kiến thức bản giả giống hệt server |
| `utils/vietqr.test.js` | 3 | Mã VietQR đúng ngân hàng, tài khoản, số tiền, nội dung, mã kiểm tra; nhãn tình trạng tiền |
| `components/orders/TransferPanel.test.jsx` | 2 | Hiện mã QR và thông tin, bấm "Tôi đã chuyển khoản"; đơn COD và đơn đã trả không hiện mã |
| `utils/rateLimiter.test.js` | 1 | Giới hạn số tin chatbot mỗi phút |
| `components/ui/ListState.test.jsx` | 4 | Đủ 4 trạng thái: tải, lỗi (bấm "Thử lại"), rỗng, có dữ liệu |
| `components/booking/StepSchedule.test.jsx` | 2 | Chuyển ngày tới và lùi, xem đủ 30 ngày, thứ tiếng Việt; nhãn Còn chỗ, Sắp kín, Hết chỗ |
| `components/services/ServiceAvailability.test.jsx` | 2 | Bấm giờ trống sang trang đặt lịch chọn sẵn; giờ bị đặt mất thì quay về chọn giờ |
| `pages/public/ContactPage.test.jsx` | 3 | Gửi thật lên API, chặn số điện thoại sai, API lỗi thì giữ nội dung đã nhập |
| `pages/public/ProductsPage.test.jsx` | 2 | Tìm từ menu khi đang ở trang sản phẩm; gõ tìm kiếm giữ bộ lọc và về trang 1 |
| `utils/exportCsv.test.js` | 3 | Lấy đủ mọi trang khi xuất file, dừng khi hết dữ liệu, giữ đúng dấu phẩy và dấu nháy |
| `components/common/ScrollToTop.test.jsx` | 4 | Lên đầu trang khi sang trang khác hoặc bấm lại link; giữ vị trí khi lọc và khi bấm Quay lại |
| `pages/public/NewsPage.test.jsx` | 4 | Tải từ API, tab lọc ghi lên URL, đọc bộ lọc từ URL, lỗi rồi thử lại |
| `pages/public/NewsDetailPage.test.jsx` | 4 | Hiện bài viết và bài liên quan, bài không tồn tại, tách khối nội dung, mọi bài đều có nội dung |
| `context/accountData.test.jsx` | 8 | Giỏ hàng, yêu thích, khung chat riêng từng tài khoản: đăng xuất thì trống, đăng nhập lại còn nguyên, gộp giỏ chọn lúc chưa đăng nhập |
| `context/notifications.test.jsx` | 8 | Hoàn tác xóa khỏi giỏ, báo giới hạn tồn kho, hỏi lại khi đăng xuất, hết phiên đăng nhập, máy chủ lỗi không làm mất phiên, mất mạng và có mạng lại, lý do cần đăng nhập |
| `pages/customer/MyAppointmentsPage.test.jsx` | 1 | Nút Hủy và Đổi lịch bật khi còn trên 2 giờ, khóa khi còn dưới 2 giờ |

## 4. Checklist nghiệm thu trên API thật

Chạy bằng `server/scripts/acceptance-check.mjs` sau `npm run seed`, frontend ở chế độ `VITE_USE_MOCK=false`.

| # | Tiêu chí | Kết quả | Ghi chú |
| --- | --- | --- | --- |
| 1 | `GET /api/health` trả 200 | ĐẠT | |
| 2 | Đăng nhập admin và khách mẫu | ĐẠT | |
| 3 | Đăng ký mới; email trùng trả 409 tiếng Việt | ĐẠT | "Email này đã được sử dụng" |
| 4 | Khách gọi `/admin/reports/summary` trả 403 | ĐẠT | |
| 5 | Không endpoint nào trả trường `password` | ĐẠT | Đã kiểm 5 endpoint trả thông tin người dùng |
| 6 | Giá tính đúng theo cân nặng | ĐẠT | Milo 11,5 kg → 460.000 đ |
| 7 | Khung giờ đầy không chọn được; availability khớp với POST | ĐẠT | `capacity` 3: lịch thứ 4 trả 409 |
| 8 | Hủy lịch bị chặn khi còn dưới 2 giờ | ĐẠT | |
| 9 | Chuyển trạng thái sai trả 400 | ĐẠT | `completed → pending` |
| 10 | Đặt hàng vượt tồn kho trả 409; hủy đơn hoàn đúng kho | ĐẠT | Kho 49 → 47 → 49 |
| 11 | Đơn chỉ hủy được khi "Chờ xử lý" | ĐẠT | |
| 12 | Đổi `capacity` → lưới giờ trống đổi ngay | ĐẠT | Khung 08:00: trống (3) → kín (1) |
| 13 | Sửa nội dung trang chủ → `/` hiển thị nội dung mới | ĐẠT | |
| 14 | Dashboard có số liệu seed (60 lịch hẹn, 40 đơn) | ĐẠT | |
| 15 | Mọi lỗi trả `{ message, code }` với message tiếng Việt | ĐẠT (sau sửa) | Lần chạy đầu: thiếu trường trả `"Required"`, xem lỗi 3 ở mục 5 |

Ngoài ra đã đăng nhập thật bằng tài khoản khách và admin trên giao diện để mở các trang cần quyền (đặt lịch, tài khoản, toàn bộ trang admin).

## 5. Lỗi phát hiện và đã sửa

| # | Lỗi | Mức độ | Nguyên nhân | Cách sửa |
| --- | --- | --- | --- | --- |
| 1 | **Nút Hủy và Đổi lịch luôn bị khóa** ở "Lịch hẹn của tôi", với cả API thật | Nghiêm trọng | `hoursUntil()` tính *bây giờ − giờ hẹn*, nên lịch tương lai luôn ra số âm (< 2) | Đảo lại thành *giờ hẹn − bây giờ* trong `client/src/utils/format.js`; có test bảo vệ |
| 2 | Bản dữ liệu giả không cho hủy bất kỳ lịch sắp tới nào | Cao | `mockCancelAppointment` mắc cùng lỗi dấu | Sửa trong `client/src/mocks/appointments.mock.js` |
| 3 | Lỗi validate thiếu trường hoặc enum lạ trả message tiếng Anh (`"Required"`) | Trung bình | Zod dùng thông báo mặc định khi schema không tự ghi message | Thêm bộ thông báo tiếng Việt dùng chung `server/src/schemas/errorMap.js` |
| 4 | Giờ trống ở bản dữ liệu giả khác server: hiện khung đúng 20:00, bỏ qua thời lượng dịch vụ và lịch dài | Trung bình | Thuật toán giả lập viết đơn giản hơn server | Tách thành hàm thuần `client/src/mocks/availability.js`, làm theo đúng quy tắc server |
| 5 | Giao diện: tràn ngang 4px ở 360px khi đã đăng nhập; trang `/admin` tràn 50px; 3 nút chỉ có icon không có tên; `aria-label` đặt trên `div`; nút ẩn/hiện mật khẩu quá nhỏ (16px); nút sản phẩm hết hàng có tên lệch chữ hiển thị; 3 trang thiếu `h1`, các trang admin có 2 `h1` | Thấp | | Sửa ở Header, AdminDashboard, AdminLayout, AdminAppointments, AdminOrders, LoginPage, ProductCard, FeedbackEvents, SectionHeading, HomePage, NewsPage, ContactPage |
| 6 | Admin không lưu lại được dịch vụ mẫu, luôn báo khoảng cân nặng chồng lấn | Cao | Khoảng chạm nhau (0–5 và 5–10) bị coi là chồng lấn | Chỉ từ chối khi chồng lấn thật, sửa ở cả server và trang quản trị |
| 7 | Form trang Liên hệ báo "Cảm ơn bạn" nhưng không gửi lên máy chủ, nhận cả số điện thoại sai | Nghiêm trọng | Trang chỉ chờ 600ms rồi báo thành công, không gọi API | Gọi `POST /contact-requests`, dùng chung bộ kiểm tra `parseContactForm` với form trang chủ |
| 8 | Admin đánh dấu "nổi bật" thì sản phẩm bị ẩn khỏi cửa hàng | Cao | `toggleProduct` đảo `isActive` mỗi khi không được gửi trường này | Chỉ đảo khi không gửi trường nào |
| 9 | Bước chọn ngày không lùi lại được; thứ hiện tiếng Anh | Trung bình | Chỉ có nút "Tuần sau"; dùng tên thứ mặc định của dayjs | Hai nút tới và lùi, 10 ngày mỗi trang; T2 đến CN |
| 10 | Tìm trên menu khi đang ở trang Sản phẩm không có tác dụng | Trung bình | Từ khóa giữ riêng trong state, không đọc lại từ URL | Từ khóa lấy từ URL |
| 11 | Xuất CSV lịch hẹn và nhận tin chỉ có trang đang xem | Trung bình | Xuất từ mảng đang hiển thị | Lấy đủ mọi trang theo bộ lọc rồi mới xuất |
| 12 | Tràn ngang ở 360px: chi tiết đơn hàng, quản lý danh mục | Trung bình | Cột lưới giãn theo tên dài | Khóa bề rộng cột `minmax(0, 1fr)` |
| 13 | Sản phẩm, dịch vụ đã ẩn vẫn xem được bằng link hoặc `includeHidden=true` | Thấp | API không kiểm tra quyền | Chỉ admin xem được mục đang ẩn |
| 14 | Thiếu `h1` ở 2 trang admin và trang thanh toán khi giỏ trống | Thấp | | Bổ sung `h1` |
| 15 | **Đăng xuất rồi giỏ hàng vẫn còn**, người dùng sau thấy giỏ của người trước | Nghiêm trọng | Giỏ lưu chung một khóa cho cả trình duyệt | Mỗi tài khoản một giỏ, lưu ở máy chủ (`/api/cart`); đăng nhập thì gộp giỏ đang chọn |
| 16 | Lịch sử khung chat còn sau khi đăng xuất | Cao | Lưu theo tab, không xóa khi đăng xuất | Xóa và mở cuộc trò chuyện mới khi đăng xuất |
| 17 | Nút yêu thích mất khi tải lại trang | Trung bình | Chỉ giữ trong state | Lưu theo tài khoản trên trình duyệt |
| 18 | 28 ô nhập (27 ở quản lý trang chủ, 1 ở hồ sơ) không gắn với nhãn | Thấp | Ô không có `id` | Tự sinh `id` bằng `useId` trong Input, Select, Textarea |
| 19 | Chữ quá nhạt ở nhiều trang; thứ tự tiêu đề sai ở `/dich-vu`, `/san-pham`, `/gio-hang` | Thấp | | Chỉnh màu chữ và cấp tiêu đề |
| 20 | Trang bị giật khi tải (CLS tới 0,32) | Trung bình | Chân trang hiện trước nội dung | Giữ chỗ khi tải; còn tối đa 0,07 trên máy tính |
| 21 | Trên máy tính không đóng được khung chat; trên điện thoại thu nhỏ thì còn màn hình trắng | Cao | Khung chat che nút đóng, nút thu nhỏ chỉ ẩn phần nội dung | Thêm nút đóng ở mọi kích thước |
| 22 | Nút "Gửi lại" của chatbot không gửi gì | Trung bình | Ô nhập đã bị xóa trước khi gửi lại | Giữ lại tin lỗi và gửi đúng nội dung đó |

## 6. Responsive và Lighthouse

### Responsive

69 lượt kiểm tra (23 trang × 360 / 768 / 1280px). Mỗi lượt đo độ tràn ngang, lỗi console, số `h1`, nút không có tên.

| Lần đo | Tràn ngang | Lỗi console | Thiếu hoặc thừa `h1` | Nút không tên |
| --- | --- | --- | --- | --- |
| Trước khi sửa | 6 lượt (5 trang khách ở 360px, `/admin` ở 360px) | 0 | 30 lượt | 2 trang admin |
| **Sau khi sửa** | **0** | **0** | **0** | **0** |

Ảnh chụp minh họa nằm trong [`kiem-thu/`](./kiem-thu/):

| 360px | 768px | 1280px |
| --- | --- | --- |
| ![Trang chủ 360px](./kiem-thu/home-360.png) | ![Tin tức 768px](./kiem-thu/tin-tuc-768.png) | ![Đặt lịch 1280px](./kiem-thu/dat-lich-1280.png) |
| ![Lịch hẹn của tôi 360px](./kiem-thu/tai-khoan_lich-hen-360.png) | | |
| ![Admin 360px](./kiem-thu/admin-360.png) | | |

### Lighthouse (lần đo cuối, sau khi sửa)

| Trang | Chế độ | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- | --- |
| `/` | mobile / desktop | **45–64*** / 100 | 96 / 96 | 100 / 100 | 92 / 92 |
| `/dich-vu` | mobile / desktop | 92 / 87 | 94 / 94 | 100 / 100 | 92 / 92 |
| `/san-pham` | mobile / desktop | 95 / 100 | 94 / 94 | 100 / 100 | 92 / 92 |
| `/san-pham/:slug` | mobile / desktop | 84 / 95 | 96 / 96 | 100 / 100 | 92 / 92 |
| `/tin-tuc` | mobile / desktop | 99 / 87 | 96 / 96 | 100 / 100 | 92 / 92 |
| `/lien-he` | mobile / desktop | 99 / 100 | 95 / 95 | 100 / 100 | 91 / 91 |
| `/dang-nhap` | mobile / desktop | 100 / 100 | **100** / **100** | 100 / 100 | 91 / 91 |
| `/dat-lich` (khách) | mobile / desktop | 85 / 92 | 96 / 96 | 100 / 100 | 92 / 92 |
| `/tai-khoan/lich-hen` (khách) | mobile / desktop | 95 / 97 | 96 / 96 | 100 / 100 | 91 / 91 |
| `/admin` | mobile / desktop | 88 / 100 | 96 / 96 | 100 / 100 | 91 / 91 |

\* Điểm Performance của trang chủ trên mobile dao động giữa các lần đo (LCP 5,6–14,3 giây) vì phụ thuộc thời gian tải ảnh banner.

So với trước khi sửa, Accessibility tăng: trang chủ 91 → 96, `/admin` (mobile) 90 → 96, `/dang-nhap` 95 → 100.

### Việc còn lại

1. Ba ảnh cũ không còn dùng trên trang chủ mẫu (`hero-1.png`, `gallery-1.png`, `gallery-3.png` trong `client/public/images/pawie`, tổng khoảng 2,4 MB) vẫn nằm trong thư mục, có thể xóa khi nhóm đồng ý.
2. Bảng Lighthouse ở trên đo trước lần sửa 15–20, cần đo lại nếu đưa vào báo cáo nộp.
3. Yêu thích lưu trên trình duyệt, chưa đồng bộ giữa các máy và chưa có trang danh sách riêng. Giỏ hàng của người đã đăng nhập đã chuyển sang lưu ở máy chủ.
