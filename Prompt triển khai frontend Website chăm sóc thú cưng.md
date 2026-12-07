# Prompt triển khai frontend: Website chăm sóc thú cưng

Dec 7, 2026 · @khanh

## Vai trò và mục tiêu

Bạn là senior frontend engineer, nhiệm vụ là xây dựng toàn bộ giao diện của website chăm sóc thú cưng kèm đặt lịch và chatbot, chạy được hoàn toàn bằng dữ liệu giả trước khi có backend.

**Cách dùng tài liệu:** dán toàn bộ nội dung bên dưới vào công cụ lập trình AI (Claude Code, Cursor, v.v.) và yêu cầu làm theo từng giai đoạn ở mục cuối.

**Bối cảnh dự án:** đây là đồ án môn Công nghệ phần mềm của nhóm sinh viên. Hệ thống phục vụ 1 cửa hàng chăm sóc thú cưng (spa, grooming, khám, tiêm phòng, lưu trú) và có bán sản phẩm (thức ăn, đồ chơi, phụ kiện). Về sau backend sẽ dùng MERN (Node.js, Express, MongoDB), nên frontend phải sẵn sàng để nối API thật mà không phải viết lại.

**Kết quả cần đạt:**

- Website tiếng Việt, mobile-first, giao diện hiện đại, đồng nhất
- Đủ trang cho khách và cho admin (danh sách ở các mục dưới)
- Đặt lịch chọn dịch vụ, thú cưng, ngày và giờ trống
- Có cửa hàng với giỏ hàng và đặt hàng thanh toán khi nhận hàng (COD)
- Có khung chatbot (ChatWidget) chạy được với bot giả
- Mọi dữ liệu đi qua một lớp API có thể đổi từ dữ liệu giả sang API thật bằng một biến môi trường

## Phạm vi và nguyên tắc

Giai đoạn này chỉ làm frontend, mọi thứ cần backend đều được thay bằng dữ liệu giả có cùng hình dạng với API thật.

**Không làm ở giai đoạn này:**

- Không viết backend, không kết nối MongoDB, không gọi API LLM thật, không dùng khóa bí mật
- Không sao chép ảnh, văn bản, logo hay tên thương hiệu của bất kỳ website nào; dùng tên tiệm giả "PetCare" và ảnh giữ chỗ (placeholder) hoặc ảnh miễn phí
- Không thêm thư viện ngoài danh sách ở mục Công nghệ nếu chưa cần thiết; cần thì nêu lý do

**Nguyên tắc bắt buộc:**

1. **Mobile-first:** thiết kế cho màn hình 360px trước, sau đó mở rộng lên tablet (768px) và desktop (1280px)
2. **Ngôn ngữ:** toàn bộ chữ trên giao diện, thông báo lỗi và dữ liệu mẫu bằng tiếng Việt có dấu
3. **Tách lớp:** component chỉ hiển thị; việc lấy dữ liệu nằm trong `api/` và hook; logic dùng chung nằm trong `hooks/` và `utils/`
4. **Một nguồn dữ liệu:** trang không import trực tiếp dữ liệu mẫu; luôn gọi qua `api/` để sau này đổi sang backend thật
5. **Định dạng:** tiền tệ `Intl.NumberFormat('vi-VN')` kèm "đ"; ngày giờ theo múi giờ `Asia/Ho_Chi_Minh`, hiển thị `dd/MM/yyyy HH:mm`
6. **Trạng thái giao diện:** mọi danh sách và trang lấy dữ liệu đều có đủ 4 trạng thái: đang tải (skeleton), có dữ liệu, rỗng, lỗi (kèm nút thử lại)
7. **Phân quyền giao diện:** giao diện ẩn/chặn theo vai trò `customer` và `admin`; đây chỉ là lớp trải nghiệm, backend sau này mới là nơi kiểm soát thật

## Công nghệ và thư viện

Dùng đúng bộ công nghệ dưới đây, bằng JavaScript (JSX), không dùng TypeScript để phù hợp trình độ nhóm.

| Mục đích | Công nghệ |
| --- | --- |
| Nền tảng | React 18 + Vite |
| Điều hướng | React Router v6 (có `lazy` và route lồng nhau) |
| Giao diện | Tailwind CSS; icon bằng `lucide-react` |
| Gọi API | axios (một instance dùng chung) |
| Trạng thái toàn cục | React Context + `useReducer` cho Auth, Cart, Toast (không dùng Redux) |
| Form và kiểm tra dữ liệu | `react-hook-form` + `zod` |
| Slider | Swiper |
| Biểu đồ | Recharts |
| Bản đồ | Leaflet (`react-leaflet`) hoặc iframe Google Maps |
| Ngày giờ | `dayjs` (plugin `utc`, `timezone`, `customParseFormat`) |
| Thông báo | `react-hot-toast` |
| SEO cơ bản | `react-helmet-async` (đặt title từng trang) |
| Chất lượng mã | ESLint + Prettier |

**Biến môi trường** (`.env.example` phải có đủ):

- `VITE_API_URL=http://localhost:5000/api`
- `VITE_USE_MOCK=true` (bật dữ liệu giả; đặt `false` khi có backend)
- `VITE_STORE_NAME=PetCare`

**Font:** dùng `Be Vietnam Pro` (hoặc `Nunito`) từ Google Fonts, vì hỗ trợ tốt tiếng Việt có dấu; tải với `display=swap`.

## Cấu trúc thư mục và routing

Tạo dự án trong thư mục `client/` với cấu trúc dưới đây; mỗi thư mục chỉ chứa đúng một loại việc.

```text
client/
├── .env.example
├── index.html
├── tailwind.config.js
└── src/
    ├── main.jsx
    ├── App.jsx                  # khai báo router
    ├── api/                     # lớp gọi dữ liệu (mock hoặc axios)
    │   ├── http.js              # axios instance + interceptor
    │   ├── auth.api.js  pets.api.js  services.api.js
    │   ├── appointments.api.js  products.api.js  orders.api.js
    │   ├── reports.api.js  settings.api.js  chat.api.js
    ├── mocks/                   # dữ liệu giả và hàm giả lập API
    ├── context/                 # AuthContext, CartContext, ToastContext
    ├── hooks/                   # useFetch, useDebounce, useAvailability...
    ├── layouts/                 # PublicLayout, AdminLayout, AuthLayout
    ├── routes/                  # PrivateRoute, AdminRoute
    ├── components/
    │   ├── ui/                  # Button, Input, Select, Modal, Badge, Table, Skeleton, Pagination...
    │   ├── common/              # Header, Footer, ContactBar, SectionTitle, EmptyState, ErrorState
    │   ├── home/  services/  products/  booking/  pets/  chat/  admin/
    ├── pages/
    │   ├── public/  customer/  admin/
    └── utils/                   # format.js, constants.js, validators.js
```

**Bảng routing** (dùng `lazy` để tách bundle; trang không tồn tại hiển thị 404):

| Đường dẫn | Trang | Quyền |
| --- | --- | --- |
| `/` | Trang chủ | Công khai |
| `/dich-vu`, `/dich-vu/:id` | Danh sách và chi tiết dịch vụ | Công khai |
| `/san-pham`, `/san-pham/:slug` | Danh sách và chi tiết sản phẩm | Công khai |
| `/gio-hang` | Giỏ hàng | Công khai |
| `/tin-tuc` | Tin tức, khuyến mãi (tùy chọn) | Công khai |
| `/lien-he` | Liên hệ | Công khai |
| `/dang-nhap`, `/dang-ky` | Đăng nhập, đăng ký | Khách chưa đăng nhập |
| `/dat-lich` | Đặt lịch nhiều bước | Đã đăng nhập |
| `/thanh-toan` | Đặt hàng (COD) | Đã đăng nhập |
| `/tai-khoan` | Hồ sơ cá nhân | Đã đăng nhập |
| `/tai-khoan/thu-cung` | Hồ sơ thú cưng | Đã đăng nhập |
| `/tai-khoan/lich-hen` | Lịch hẹn của tôi | Đã đăng nhập |
| `/tai-khoan/don-hang` | Đơn hàng của tôi | Đã đăng nhập |
| `/admin` | Dashboard | Admin |
| `/admin/lich-hen` | Quản lý lịch hẹn | Admin |
| `/admin/dich-vu` | Quản lý dịch vụ | Admin |
| `/admin/san-pham` | Quản lý sản phẩm | Admin |
| `/admin/danh-muc` | Quản lý danh mục | Admin |
| `/admin/don-hang` | Quản lý đơn hàng | Admin |
| `/admin/khach-hang` | Danh sách khách hàng | Admin |
| `/admin/cai-dat` | Cài đặt cửa hàng | Admin |

Khi chưa đăng nhập mà vào trang cần quyền, chuyển về `/dang-nhap` và nhớ đường dẫn cũ để quay lại sau khi đăng nhập. Người không phải admin vào `/admin` thì hiển thị trang "Không có quyền truy cập".

## Hệ thống thiết kế

Xây hệ thống thiết kế trước, rồi mọi trang chỉ ghép các thành phần này; khai báo màu và cỡ chữ trong `tailwind.config.js`, không viết giá trị màu rải rác trong component.

**Phong cách:** thân thiện, sạch, nhiều khoảng trắng, góc bo tròn mềm, ảnh thú cưng là điểm nhấn. Tránh giao diện rối nhiều màu.

**Màu sắc** (gợi ý, được phép tinh chỉnh nhưng phải giữ đúng vai trò):

| Vai trò | Giá trị gợi ý | Dùng cho |
| --- | --- | --- |
| `primary` | cam ấm `#F97316` (kèm dải 50-900) | Nút chính, liên kết nổi bật, tab đang chọn |
| `secondary` | xanh ngọc `#0D9488` | Điểm nhấn phụ, huy hiệu, biểu tượng |
| `neutral` | xám xanh (slate) | Chữ, viền, nền |
| `success` / `warning` / `danger` | xanh lá, vàng, đỏ | Trạng thái lịch hẹn, đơn hàng, thông báo |

Nền trang trắng hoặc `neutral-50`; chữ chính `neutral-900`; độ tương phản chữ/nền tối thiểu 4.5:1.

**Chữ:** tiêu đề đậm (`font-bold`), thân bài 16px, dòng cao 1.6; thang cỡ chữ 12 / 14 / 16 / 20 / 24 / 32 / 40.

**Khoảng cách và hình khối:** lưới 4px (dùng bậc Tailwind), bo góc `rounded-xl` cho thẻ và `rounded-lg` cho nút/ô nhập, bóng nhẹ `shadow-sm`, vùng chứa tối đa `max-w-7xl` với lề ngang 16px trên mobile.

**Component dùng chung trong `components/ui/`** (mỗi cái nhận props rõ ràng và có biến thể):

- `Button` (primary, secondary, outline, ghost, danger; kích thước sm/md/lg; trạng thái loading và disabled)
- `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `DatePicker` đơn giản, đều có nhãn, thông báo lỗi và gợi ý
- `Modal`, `ConfirmDialog`, `Drawer` (dùng cho menu mobile và giỏ hàng nhanh)
- `Badge` (màu theo trạng thái), `Tabs`, `Accordion`, `Pagination`, `Breadcrumb`
- `Table` có sắp xếp, phân trang và dạng thẻ trên mobile
- `Card`, `Skeleton`, `EmptyState`, `ErrorState`, `Spinner`, `Avatar`, `Rating`, `QuantityInput`
- `ImageUploader` (chọn nhiều ảnh, xem trước, xóa, chọn ảnh đại diện; lưu tạm bằng `URL.createObjectURL`)

**Responsive:** menu thu gọn thành nút ba gạch và `Drawer` dưới 1024px; lưới sản phẩm 2 cột trên mobile, 3 cột tablet, 4 cột desktop; bảng của admin chuyển thành danh sách thẻ trên mobile.

**Truy cập (accessibility):** dùng thẻ ngữ nghĩa (`header`, `nav`, `main`, `footer`), mọi ảnh có `alt`, nút chỉ có biểu tượng phải có `aria-label`, điều hướng bằng bàn phím được và có vòng focus rõ, modal bẫy focus và đóng bằng phím Esc.

## Trang dành cho khách

Mỗi trang phải hoạt động đầy đủ với dữ liệu giả, có 4 trạng thái giao diện (tải, dữ liệu, rỗng, lỗi) và đặt title riêng.

### Khung chung (`PublicLayout`)

- **Header:** logo, địa chỉ ngắn, hotline; thanh trên có ô tìm kiếm sản phẩm, biểu tượng giỏ hàng kèm số lượng, nút Đăng nhập/Đăng ký (hoặc menu tài khoản khi đã đăng nhập)
- **Menu chính:** Trang chủ, Dịch vụ, Sản phẩm (xổ xuống theo danh mục), Tin tức, Liên hệ; cố định khi cuộn; dưới 1024px thành `Drawer`
- **Footer:** thông tin cửa hàng, giờ mở cửa lấy từ `Settings`, liên kết chính sách, mạng xã hội
- **`ContactBar`:** thanh liên hệ cố định (trên mobile nằm dưới đáy màn hình) gồm Gọi điện, Chỉ đường, Đặt lịch, Zalo, Facebook; không che nút của `ChatWidget`

### Trang chủ

Các khối theo thứ tự, mỗi khối là một component riêng trong `components/home/`:

1. **Hero slider** (Swiper): 2-3 banner, tự chuyển, có nút "Đặt lịch ngay" và "Xem sản phẩm"
2. **Dịch vụ nổi bật:** 4-6 `ServiceCard` (ảnh, tên, giá từ, nút xem chi tiết)
3. **Không gian cửa hàng:** thư viện ảnh dạng lưới, bấm để phóng to
4. **Sản phẩm bán chạy:** `CategoryTabs` (Tất cả, Thức ăn, Cát, Pate, Đồ chơi, Phụ kiện), lưới `ProductCard`
5. **Khuyến mãi và phản hồi:** 2-3 `PromoCard` và các ảnh/phản hồi khách hàng
6. **Giới thiệu và giá trị cốt lõi:** đoạn mô tả ngắn + 4 biểu tượng (Uy tín, Chất lượng, Tận tâm, Giá hợp lý)
7. **Bảng giá:** 3 `PricingCard` (Combo 1, 2, 3) với danh sách hạng mục có dấu tick, ghi chú "giá thay đổi theo giống và cân nặng", nút "Đặt lịch ngay"
8. **Liên hệ nhanh:** form nhận tư vấn (họ tên, số điện thoại, lời nhắn) + bản đồ

### Dịch vụ

- **Danh sách:** lọc theo loại dịch vụ (Spa/Grooming, Khám, Tiêm phòng, Lưu trú), `ServiceCard` hiển thị giá từ và thời lượng
- **Chi tiết:** ảnh, mô tả, thời lượng, **bảng giá theo khoảng cân nặng** (ví dụ dưới 5kg, 5-10kg, 10-20kg, trên 20kg), lưu ý, nút "Đặt lịch dịch vụ này" mang theo `serviceId` sang trang đặt lịch

### Sản phẩm

- **Danh sách:** ô tìm kiếm (có `useDebounce` 300ms), lọc theo danh mục, loại thú cưng (chó, mèo, khác), khoảng giá, sắp xếp (mới nhất, giá tăng/giảm), phân trang 12 sản phẩm; bộ lọc nằm trong `Drawer` trên mobile; giữ bộ lọc trên URL (`?category=&petType=&sort=&page=`)
- **Chi tiết:** thư viện ảnh nhiều ảnh, tên, thương hiệu, giá và giá khuyến mãi, tồn kho (hết hàng thì khóa nút mua), mô tả, `QuantityInput`, nút "Thêm vào giỏ", sản phẩm liên quan

### Giỏ hàng và đặt hàng

- **Giỏ hàng:** lưu trong `localStorage` qua `CartContext`; đổi số lượng (không vượt tồn kho), xóa, tạm tính; hiển thị gọn trong `Drawer` khi thêm hàng
- **Đặt hàng `/thanh-toan`:** form họ tên, số điện thoại, địa chỉ nhận, ghi chú; phương thức duy nhất là thanh toán khi nhận hàng (COD); tóm tắt đơn; sau khi đặt hiện trang cảm ơn kèm mã đơn và xóa giỏ

### Đặt lịch `/dat-lich` (trang quan trọng nhất)

Làm thành quy trình 4 bước có thanh tiến trình, giữ dữ liệu khi quay lại bước trước:

1. **Chọn dịch vụ** (có thể đã chọn sẵn từ trang chi tiết)
2. **Chọn thú cưng:** từ hồ sơ của khách; có nút thêm nhanh thú cưng mới ngay trong bước này; **giá được tính theo cân nặng** của thú cưng đã chọn
3. **Chọn ngày và giờ:** lịch chọn ngày (không cho chọn ngày đã qua), lưới khung giờ lấy từ `useAvailability(date, serviceId)`; khung đã đầy hiển thị mờ và không bấm được; có trạng thái đang tải và rỗng ("Hôm nay đã hết chỗ, vui lòng chọn ngày khác")
4. **Xác nhận:** tóm tắt dịch vụ, thú cưng, thời gian, giá; ô ghi chú; nút "Xác nhận đặt lịch"; thành công thì chuyển sang `/tai-khoan/lich-hen` kèm thông báo

### Khu vực tài khoản

- **Hồ sơ cá nhân:** sửa họ tên, số điện thoại; đổi mật khẩu
- **Thú cưng:** danh sách thẻ (tên, loài, giống, tuổi tính từ ngày sinh, cân nặng); thêm, sửa, xóa bằng `Modal` có kiểm tra dữ liệu; xóa phải có `ConfirmDialog`
- **Lịch hẹn của tôi:** tab (Sắp tới, Đã hoàn thành, Đã hủy); mỗi thẻ có `Badge` trạng thái; nút Hủy (chỉ khi còn trên 2 giờ trước giờ hẹn) và Đổi lịch (mở lại bước chọn giờ)
- **Đơn hàng của tôi:** danh sách và chi tiết đơn, trạng thái theo dõi dạng các mốc (Chờ xử lý, Đang giao, Hoàn thành, Đã hủy); cho hủy khi còn "Chờ xử lý"

### Đăng nhập, đăng ký, liên hệ, 404

- **Đăng ký:** họ tên, email, số điện thoại, mật khẩu (tối thiểu 8 ký tự, có chữ và số), nhập lại mật khẩu
- **Đăng nhập:** email, mật khẩu, hiện/ẩn mật khẩu, thông báo lỗi rõ ràng, chuyển về trang trước đó sau khi đăng nhập
- **Liên hệ:** thông tin cửa hàng, giờ mở cửa, bản đồ, form gửi tin nhắn
- **404:** thông báo thân thiện kèm nút về trang chủ

## Trang quản trị

Trang quản trị dùng `AdminLayout` riêng (thanh bên trái thu gọn được trên mobile, thanh trên có tên admin và nút đăng xuất) và ưu tiên bảng, bộ lọc, biểu đồ rõ ràng hơn là trang trí.

**Quy tắc chung cho mọi trang quản lý:**

- Bảng có tìm kiếm, lọc, sắp xếp, phân trang; trên mobile chuyển thành danh sách thẻ
- Thêm/sửa trong `Modal` hoặc trang riêng có kiểm tra dữ liệu bằng `zod`
- Xóa phải qua `ConfirmDialog`; với dịch vụ, sản phẩm ưu tiên "ẩn" (`isActive = false`) thay vì xóa hẳn
- Mọi thao tác thành công hay lỗi đều có `toast` và cập nhật lại bảng

### Dashboard `/admin`

- **Bộ lọc thời gian:** Hôm nay, 7 ngày, Tháng này, Tùy chọn (từ ngày - đến ngày)
- **Thẻ chỉ số (KPI):** tổng doanh thu (dịch vụ + sản phẩm), số lịch hẹn (hoàn thành / hủy / đang chờ), số đơn hàng, khách hàng mới, tỷ lệ hủy lịch; mỗi thẻ có so sánh với kỳ trước
- **Biểu đồ (Recharts):**
  - Đường: doanh thu theo ngày
  - Tròn: tỷ trọng doanh thu dịch vụ so với sản phẩm
  - Cột ngang: top dịch vụ và top sản phẩm bán chạy
  - Cột: khung giờ đông khách
- **Bảng:** sản phẩm sắp hết hàng (tồn dưới ngưỡng), giao dịch gần đây
- **Nút xuất Excel/CSV** (có thể tạo CSV phía trình duyệt ở giai đoạn này)

### Quản lý lịch hẹn

- Bảng: mã, khách hàng, thú cưng, dịch vụ, thời gian, giá, trạng thái (`Badge`)
- Lọc theo ngày, trạng thái, dịch vụ; chế độ xem **danh sách** và **lịch tuần** (lưới giờ theo ngày, có thể làm đơn giản)
- Đổi trạng thái theo luồng `pending → confirmed → completed` hoặc `cancelled`; khi chuyển sang hoàn thành thì có bước xác nhận "đã thu tiền"
- Xem chi tiết lịch trong `Drawer` (thông tin khách, thú cưng, ghi chú)

### Quản lý dịch vụ

- Danh sách dịch vụ, bật/tắt hiển thị nhanh bằng công tắc
- Form: tên, loại, mô tả, thời lượng, ảnh, và **bảng giá theo khoảng cân nặng** (thêm/xóa dòng: từ kg, đến kg, giá); kiểm tra các khoảng không chồng lấn nhau

### Quản lý sản phẩm và danh mục

- **Danh sách sản phẩm:** ảnh nhỏ, tên, danh mục, giá, tồn kho (tô đỏ khi sắp hết), nổi bật, hiển thị; tìm kiếm và lọc theo danh mục
- **Form sản phẩm:** tên (tự tạo `slug`), danh mục, loại thú cưng, thương hiệu, mô tả, giá, giá khuyến mãi (phải nhỏ hơn giá), tồn kho, bật "Nổi bật" và "Hiển thị", `ImageUploader` nhiều ảnh (tối đa 5, jpg/png/webp, mỗi ảnh tối đa 2MB, kiểm tra ngay trên giao diện)
- **Danh mục:** thêm, sửa, xóa; không cho xóa danh mục đang có sản phẩm

### Quản lý đơn hàng, khách hàng và cài đặt

- **Đơn hàng:** bảng đơn, lọc theo trạng thái, xem chi tiết, đổi trạng thái `pending → shipping → completed` hoặc `cancelled`
- **Khách hàng:** danh sách (tên, email, số điện thoại, số thú cưng, số lịch hẹn), xem chi tiết lịch sử
- **Cài đặt cửa hàng:** tên, địa chỉ, số điện thoại, giờ mở/đóng cửa, số chỗ làm việc đồng thời (`capacity`), độ dài mỗi khung giờ (`slotStep`); các giá trị này ảnh hưởng đến lưới giờ trống ở trang đặt lịch

## ChatWidget

ChatWidget là một nút nổi ở góc phải dưới, có mặt trên mọi trang của khách (không có trong trang admin) và ở giai đoạn này chạy với bot giả; chỉ cần đổi `chat.api.js` là nối được chatbot thật.

**Giao diện:**

- **Nút mở chat:** hình tròn, có biểu tượng tin nhắn, đặt cao hơn `ContactBar` trên mobile để không chồng lên nhau
- **Khung chat:** tiêu đề (tên bot + trạng thái), vùng tin nhắn cuộn, ô nhập kèm nút gửi; trên mobile mở toàn màn hình, trên desktop là cửa sổ cố định khoảng 380 × 560px
- **Tin nhắn:** bong bóng khác màu cho khách và bot, hiển thị giờ gửi, tự cuộn xuống tin mới nhất
- **Lời chào** và **gợi ý nhanh** (chip bấm được): "Bảng giá dịch vụ", "Giờ mở cửa", "Đặt lịch", "Gợi ý sản phẩm"
- **Trạng thái:** đang gõ (ba chấm động), đang gửi, lỗi mạng (hiện "Chatbot đang bận" kèm nút gửi lại và liên kết sang trang đặt lịch), hết lượt gửi (giới hạn số tin mỗi phút)
- **Hành động:** nút xóa cuộc trò chuyện, nút thu nhỏ; lưu lịch sử trong `sessionStorage` để không mất khi chuyển trang
- **Nhập:** Enter để gửi, Shift+Enter xuống dòng, giới hạn 500 ký tự có bộ đếm; không gửi tin rỗng

**Thẻ nhúng trong tin nhắn của bot** (bot trả về dữ liệu có cấu trúc, giao diện vẽ thành thẻ):

| `type` | Hiển thị |
| --- | --- |
| `text` | Đoạn văn bản thường |
| `slots` | Danh sách khung giờ trống dạng chip; bấm một chip sẽ gửi lựa chọn giờ |
| `products` | 2-3 thẻ sản phẩm nhỏ (ảnh, tên, giá) có liên kết tới trang chi tiết |
| `service` | Thẻ dịch vụ kèm giá theo cân nặng và nút đặt lịch |
| `confirm` | Tóm tắt lịch hẹn sắp tạo và hai nút "Xác nhận" / "Hủy" |
| `appointment` | Thẻ thông báo đã đặt lịch thành công |

**Hợp đồng API** (viết sẵn trong `chat.api.js`):

- `POST /chat` với body `{ message, sessionId }`
- Phản hồi `{ sessionId, blocks: [ { type, ...dữ liệu } ] }`, trong đó `blocks` là danh sách các khối thuộc bảng trên
- Khi bấm nút trong thẻ (ví dụ chọn giờ, xác nhận), gửi thêm `{ action: { name, payload } }` thay vì viết lại thành câu chữ

**Bot giả (`mocks/chatbot.mock.js`)** nhận diện từ khóa tiếng Việt (giá, giờ mở cửa, đặt lịch, thức ăn, hạt, cát...) và trả về đúng các loại khối ở trên; gặp câu ngoài chủ đề thì từ chối lịch sự và gợi ý chủ đề hỗ trợ; gặp câu về bệnh thì khuyên đưa thú cưng đến bác sĩ thú y.

## Dữ liệu giả và hợp đồng API

Mọi hàm trong `api/` có chữ ký cố định và hình dạng dữ liệu trả về giống backend thật; khi `VITE_USE_MOCK=true` chúng gọi `mocks/`, ngược lại gọi axios.

**Cách hoạt động của lớp giả lập:**

- Mỗi hàm trả về `Promise` và chờ 300-700ms ngẫu nhiên để thấy trạng thái đang tải
- Dữ liệu giữ trong bộ nhớ và `localStorage` để thao tác thêm/sửa/xóa còn nguyên sau khi tải lại trang
- Có hàm "đặt lại dữ liệu mẫu" cho nhóm dùng khi demo
- Một số lỗi giả lập có chủ đích (email trùng, hết hàng, giờ đã đầy) để thử các thông báo lỗi
- Phản hồi danh sách luôn có dạng `{ items, total, page, pageSize }`; lỗi có dạng `{ message, code }`

**Dữ liệu mẫu tối thiểu** (tiếng Việt, ảnh giữ chỗ):

- 1 tài khoản admin và 3 tài khoản khách (mật khẩu mẫu ghi trong README)
- 10 dịch vụ trải 4 loại, mỗi dịch vụ có bảng giá theo cân nặng
- 6 danh mục, 30 sản phẩm (có sản phẩm khuyến mãi, hết hàng, sắp hết hàng)
- 2-3 thú cưng cho mỗi khách
- 60 lịch hẹn và 40 đơn hàng trải trong 90 ngày với đủ các trạng thái, để dashboard có số liệu
- 6 bài tin tức/khuyến mãi

**Mô hình dữ liệu** (các trường mà giao diện dùng; `id` là chuỗi, ngày giờ là chuỗi ISO 8601):

| Thực thể | Trường |
| --- | --- |
| `User` | `id, name, email, phone, role ('admin' \| 'customer'), createdAt` |
| `Pet` | `id, ownerId, name, species ('dog' \| 'cat' \| 'other'), breed, birthDate, weight, note` |
| `Service` | `id, name, type, description, duration, image, priceTiers [{ minKg, maxKg, price }], isActive` |
| `Appointment` | `id, userId, petId, serviceId, startTime, endTime, status ('pending' \| 'confirmed' \| 'completed' \| 'cancelled'), note, totalPrice, paymentStatus ('unpaid' \| 'paid'), paidAt` |
| `Category` | `id, name, slug` |
| `Product` | `id, name, slug, description, categoryId, petType, brand, price, salePrice, stock, images [{ url }], isActive, isFeatured` |
| `Order` | `id, userId, items [{ productId, name, price, qty }], totalPrice, status ('pending' \| 'shipping' \| 'completed' \| 'cancelled'), address, phone, paymentStatus, createdAt` |
| `Settings` | `storeName, address, phone, openTime, closeTime, capacity, slotStep` |

**Danh sách hàm API cần có** (backend sau này sẽ cài đúng các đường dẫn này):

| Nhóm | Hàm → đường dẫn |
| --- | --- |
| Xác thực | `register` → `POST /auth/register`; `login` → `POST /auth/login`; `getMe` → `GET /auth/me`; `updateProfile` → `PUT /users/me` |
| Thú cưng | `getMyPets`, `createPet`, `updatePet`, `deletePet` → `/pets` |
| Dịch vụ | `getServices`, `getService(id)` → `GET /services`; admin: `create/update/toggle` |
| Đặt lịch | `getAvailability(date, serviceId)` → `GET /appointments/availability`; `createAppointment` → `POST /appointments`; `getMyAppointments`; `cancelAppointment`; `rescheduleAppointment`; admin: `getAppointments`, `updateAppointmentStatus` |
| Sản phẩm | `getProducts(params)`, `getProduct(slug)` → `GET /products`; admin: CRUD; `getCategories` |
| Đơn hàng | `createOrder` → `POST /orders`; `getMyOrders`; admin: `getOrders`, `updateOrderStatus` |
| Báo cáo | `getSummary`, `getRevenue`, `getByService`, `getTopProducts` → `/admin/reports/*` |
| Cài đặt | `getSettings`, `updateSettings` → `/settings` |
| Chat | `sendMessage` → `POST /chat` |

**Giờ trống (`getAvailability`):** trả về danh sách `{ time, available }` trong khoảng `openTime` đến `closeTime` theo `slotStep`; một khung còn trống khi số lịch trùng giờ (chưa hủy) nhỏ hơn `capacity`. Bản giả lập phải tính đúng quy tắc này từ danh sách lịch hẹn đang có.

**Xác thực giả lập:** `AuthContext` lưu token giả và thông tin người dùng trong `localStorage`; `http.js` tự gắn `Authorization: Bearer <token>` và khi gặp lỗi 401 thì đăng xuất và chuyển về `/dang-nhap`.

## Chất lượng, lộ trình và nghiệm thu

Làm lần lượt từng giai đoạn dưới đây; hết mỗi giai đoạn phải chạy được `npm run build` không lỗi, tóm tắt những gì đã làm và dừng lại chờ xác nhận rồi mới sang giai đoạn kế tiếp.

**Lộ trình giao việc:**

1. **Giai đoạn 0, nền tảng:** khởi tạo Vite + React + Tailwind, ESLint/Prettier, `.env.example`, cấu trúc thư mục, font, `tailwind.config.js` với màu và cỡ chữ
2. **Giai đoạn 1, thành phần dùng chung:** toàn bộ `components/ui/`, `PublicLayout`, `AdminLayout`, `AuthLayout`, `ContactBar`, trang mẫu để xem từng component (có thể đặt ở `/ui-kit` chỉ khi chạy chế độ phát triển)
3. **Giai đoạn 2, lớp dữ liệu:** `api/`, `mocks/` với dữ liệu mẫu đầy đủ, `AuthContext`, `CartContext`, `ToastContext`, route guard, hook `useFetch`, `useAvailability`
4. **Giai đoạn 3, trang công khai:** Trang chủ, Dịch vụ, Sản phẩm, Liên hệ, Đăng nhập, Đăng ký, 404
5. **Giai đoạn 4, mua hàng:** chi tiết sản phẩm, giỏ hàng, đặt hàng COD, đơn hàng của tôi
6. **Giai đoạn 5, đặt lịch:** hồ sơ thú cưng, quy trình đặt lịch 4 bước, lịch hẹn của tôi (hủy, đổi lịch), hồ sơ cá nhân
7. **Giai đoạn 6, chatbot:** `ChatWidget`, các thẻ nhúng, bot giả
8. **Giai đoạn 7, quản trị:** Dashboard, lịch hẹn, dịch vụ, sản phẩm, danh mục, đơn hàng, khách hàng, cài đặt
9. **Giai đoạn 8, hoàn thiện:** rà soát responsive ở 360 / 768 / 1280px, accessibility, hiệu năng (lazy load, ảnh `loading="lazy"`), viết `README.md`

**Quy ước mã nguồn:**

- Component viết dạng hàm, tên `PascalCase`, mỗi tệp một component chính, không quá khoảng 200 dòng (dài hơn thì tách)
- Tên biến, hàm, tệp bằng tiếng Anh; chữ hiển thị trên giao diện bằng tiếng Việt, gom hằng số chữ dùng nhiều lần vào `utils/constants.js`
- Không viết CSS tùy biến trực tiếp nếu Tailwind làm được; không dùng `style={{}}` trừ giá trị động
- Không để `console.log`, mã chết hay bình luận thừa; chỉ chú thích những chỗ logic khó (ví dụ tính giờ trống)
- Mỗi nhóm thay đổi có thông điệp commit rõ ràng, làm trên nhánh `feature/<tên>`

**Tiêu chí nghiệm thu cuối cùng:**

- [ ] `npm install` rồi `npm run dev` chạy được ngay với `VITE_USE_MOCK=true`, không cần backend
- [ ] `npm run build` và `npm run lint` không lỗi
- [ ] Đăng nhập bằng tài khoản admin và khách mẫu; khách không vào được `/admin`
- [ ] Luồng đặt lịch hoàn chỉnh: chọn dịch vụ, thú cưng, giờ trống, xác nhận; giá tính đúng theo cân nặng; giờ đã đầy không chọn được
- [ ] Luồng mua hàng hoàn chỉnh: thêm vào giỏ, đổi số lượng, đặt hàng COD, xem đơn; không mua vượt tồn kho
- [ ] Hủy lịch bị chặn khi còn dưới 2 giờ; đơn chỉ hủy được khi "Chờ xử lý"
- [ ] Admin thêm/sửa/ẩn dịch vụ và sản phẩm (kèm ảnh), đổi trạng thái lịch hẹn và đơn hàng, và dashboard cập nhật theo
- [ ] ChatWidget trả lời đúng các câu hỏi mẫu về giá, giờ mở cửa, đặt lịch, gợi ý sản phẩm; từ chối câu ngoài chủ đề
- [ ] Mọi trang đạt 4 trạng thái giao diện (tải, dữ liệu, rỗng, lỗi) và hiển thị tốt ở 360px, 768px, 1280px
- [ ] Thao tác bằng bàn phím được, ảnh có `alt`, không có cảnh báo đáng kể trong Lighthouse mục Accessibility
- [ ] `README.md` có: cách chạy, cấu trúc thư mục, tài khoản mẫu, cách chuyển từ dữ liệu giả sang backend thật (đổi `VITE_USE_MOCK` và `VITE_API_URL`)

**Bắt đầu bằng Giai đoạn 0.** Nếu có điểm nào chưa rõ hoặc cần quyết định (ví dụ đổi màu chủ đạo), hỏi ngắn gọn trước khi làm; còn lại tự quyết định theo tài liệu này và ghi chú lại trong phần tóm tắt cuối mỗi giai đoạn.
