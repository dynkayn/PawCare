import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Phone, MapPin, Clock, ChevronDown } from 'lucide-react'
import Drawer from '../ui/Drawer'
import Logo from './Logo'
import { useAuth } from '../../context/AuthContext'
import { useLogout } from '../../context/LogoutContext'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES, SERVICE_TYPES } from '../../utils/constants'
import { useCategories } from '../../hooks/useCategories'

// Giong menu desktop: muc co `children` thi bam de mo danh sach con
const NAV_ITEMS = [
  { label: 'Trang chủ', to: ROUTES.home, end: true },
  {
    label: 'Dịch vụ',
    to: ROUTES.services,
    children: SERVICE_TYPES.map((t) => ({ label: t.label, to: `${ROUTES.services}?type=${t.value}` })),
  },
  {
    label: 'Sản phẩm',
    to: ROUTES.products,
  },
  { label: 'Đặt lịch', to: ROUTES.booking },
  { label: 'Tin tức', to: ROUTES.news },
  { label: 'Liên hệ', to: ROUTES.contact },
]

// Them danh muc that vao muc "San pham" cua menu
function withCategories(items, categories) {
  return items.map((item) =>
    item.to === ROUTES.products && categories.length > 0
      ? { ...item, children: categories.map((c) => ({ label: c.name, to: `${ROUTES.products}?category=${c.slug}` })) }
      : item
  )
}

const linkClass = ({ isActive }) =>
  `block flex-1 py-3 text-base font-semibold transition ${
    isActive ? 'text-brand-500' : 'text-ink-800 hover:text-brand-500'
  }`

export default function MobileMenu({ open, onClose }) {
  const navItems = withCategories(NAV_ITEMS, useCategories())
  const { isAuthenticated, isBackoffice, user } = useAuth()
  const requestLogout = useLogout()
  const { settings } = useSettings()
  const [expanded, setExpanded] = useState(null)

  const accountLinks = [
    { to: ROUTES.account, label: 'Hồ sơ cá nhân' },
    { to: ROUTES.pets, label: 'Thú cưng của tôi' },
    { to: ROUTES.appointments, label: 'Lịch hẹn của tôi' },
    { to: ROUTES.orders, label: 'Đơn hàng của tôi' },
    { to: ROUTES.favorites, label: 'Sản phẩm yêu thích' },
    ...(isBackoffice ? [{ to: ROUTES.admin, label: 'Trang quản trị' }] : []),
  ]

  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="left">
      <div className="mb-3" onClick={onClose}>
        <Logo />
      </div>
      <nav aria-label="Menu di động">
        <ul className="divide-y divide-ink-100">
          {navItems.map((item) => (
            <li key={item.to}>
              <div className="flex items-center">
                <NavLink to={item.to} end={item.end} onClick={onClose} className={linkClass}>
                  {item.label}
                </NavLink>
                {item.children && (
                  <button
                    type="button"
                    onClick={() => setExpanded((v) => (v === item.to ? null : item.to))}
                    aria-expanded={expanded === item.to}
                    aria-label={`Xem danh mục ${item.label}`}
                    className="rounded-lg p-2 text-ink-500 hover:bg-cream-100"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${expanded === item.to ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
              {item.children && expanded === item.to && (
                <ul className="mb-3 space-y-0.5 rounded-xl bg-cream-50 p-2">
                  {item.children.map((child) => (
                    <li key={child.to}>
                      <Link
                        to={child.to}
                        onClick={onClose}
                        className="block rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-white hover:text-forest-700"
                      >
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-5">
          {isAuthenticated ? (
            <div className="rounded-2xl bg-cream-50 p-3">
              <p className="px-1 text-sm text-ink-500">
                Xin chào, <span className="font-semibold text-ink-800">{user?.name}</span>
              </p>
              <ul className="mt-2 space-y-0.5">
                {accountLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onClick={onClose}
                      className="block rounded-lg px-2 py-2 text-sm text-ink-700 hover:bg-white hover:text-forest-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  requestLogout()
                }}
                className="mt-2 w-full rounded-full border border-red-200 py-2 text-sm font-semibold text-red-600"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to={ROUTES.login}
                onClick={onClose}
                className="rounded-full border-2 border-forest-700 py-2 text-center text-sm font-bold text-forest-700"
              >
                Đăng nhập
              </Link>
              <Link
                to={ROUTES.register}
                onClick={onClose}
                className="rounded-full bg-brand-500 py-2 text-center text-sm font-bold text-white"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>

        <div className="mt-6 space-y-2.5 rounded-2xl bg-forest-700 p-4 text-sm text-white/85">
          <a
            href={`tel:${String(settings.phone || '').replace(/\s/g, '')}`}
            className="flex items-start gap-2 font-semibold text-white"
          >
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
            Hotline: {settings.phone}
          </a>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
            {settings.address}
          </p>
          <p className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
            {settings.openTime} – {settings.closeTime} mỗi ngày
          </p>
        </div>
      </nav>
    </Drawer>
  )
}
