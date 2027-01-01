import { Info } from 'lucide-react'
import { ROUTES } from '../../utils/constants'

const REASONS = [
  [ROUTES.booking, 'đặt lịch cho bé'],
  [ROUTES.checkout, 'thanh toán. Giỏ hàng của bạn vẫn được giữ'],
  [ROUTES.appointments, 'xem lịch hẹn'],
  [ROUTES.orders, 'xem đơn hàng'],
  [ROUTES.pets, 'xem hồ sơ thú cưng'],
  [ROUTES.favorites, 'xem sản phẩm yêu thích'],
  [ROUTES.admin, 'vào trang quản trị'],
]

// Noi ro vi sao khach bi dua toi trang dang nhap (from = trang dinh vao)
export default function LoginNotice({ from }) {
  if (!from) return null
  const reason = REASONS.find(([path]) => from.startsWith(path))?.[1] || 'tiếp tục'
  return (
    <p
      role="status"
      className="mt-5 flex items-start gap-2 rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-700"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      Vui lòng đăng nhập để {reason}.
    </p>
  )
}
