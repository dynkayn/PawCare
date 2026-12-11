import { Link } from 'react-router-dom'
import { Phone, MapPin } from 'lucide-react'
import Drawer from '../ui/Drawer'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES, CATEGORY_SLUGS } from '../../utils/constants'

const NAV_ITEMS = [
  { label: 'Trang chủ', to: ROUTES.home },
  { label: 'Dịch vụ', to: ROUTES.services },
  { label: 'Tin tức', to: ROUTES.news },
  { label: 'Liên hệ', to: ROUTES.contact },
]

export default function MobileMenu({ open, onClose }) {
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const { settings } = useSettings()

  const linkClass =
    'block border-b border-neutral-100 py-3 text-base font-medium text-neutral-800 transition hover:text-primary-600'

  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="left">
      <nav aria-label="Menu di động">
        {NAV_ITEMS.map((item) => (
          <Link key={item.to} to={item.to} onClick={onClose} className={linkClass}>
            {item.label}
          </Link>
        ))}

        <p className="mt-4 text-xs font-semibold uppercase text-neutral-400">Danh mục sản phẩm</p>
        {CATEGORY_SLUGS.map((cat) => (
          <Link
            key={cat.slug}
            to={`${ROUTES.products}?category=${cat.slug}`}
            onClick={onClose}
            className="block border-b border-neutral-100 py-2.5 text-sm text-neutral-600"
          >
            {cat.label}
          </Link>
        ))}

        <div className="mt-5 flex flex-col gap-2">
          {isAuthenticated ? (
            <>
              <p className="text-sm text-neutral-500">Xin chào, {user?.name}</p>
              <Link to={ROUTES.account} onClick={onClose} className={linkClass}>
                Hồ sơ cá nhân
              </Link>
              <Link to={ROUTES.pets} onClick={onClose} className={linkClass}>
                Thú cưng của tôi
              </Link>
              <Link to={ROUTES.appointments} onClick={onClose} className={linkClass}>
                Lịch hẹn của tôi
              </Link>
              <Link to={ROUTES.orders} onClick={onClose} className={linkClass}>
                Đơn hàng của tôi
              </Link>
              {isAdmin && (
                <Link to={ROUTES.admin} onClick={onClose} className={linkClass}>
                  Trang quản trị
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  logout()
                  onClose()
                }}
                className="mt-2 rounded-lg border border-red-200 py-2 text-sm font-medium text-red-600"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link
                to={ROUTES.login}
                onClick={onClose}
                className="rounded-lg border border-neutral-300 py-2 text-center text-sm font-medium text-neutral-700"
              >
                Đăng nhập
              </Link>
              <Link
                to={ROUTES.register}
                onClick={onClose}
                className="rounded-lg bg-primary-500 py-2 text-center text-sm font-medium text-white"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>

        <div className="mt-6 space-y-2 border-t border-neutral-100 pt-4 text-sm text-neutral-600">
          <p className="flex items-start gap-2">
            <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {settings.phone}
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {settings.address}
          </p>
        </div>
      </nav>
    </Drawer>
  )
}
