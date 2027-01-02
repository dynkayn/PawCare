import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  Phone,
  MapPin,
  Clock,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  Package,
  ShoppingBag,
  CalendarDays,
  X,
  Heart,
} from 'lucide-react'
import Logo from './Logo'
import { useAuth } from '../../context/AuthContext'
import { useLogout } from '../../context/LogoutContext'
import { useCart } from '../../context/CartContext'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES, SERVICE_TYPES } from '../../utils/constants'
import { useCategories } from '../../hooks/useCategories'

// Menu chinh. `children` = danh sach tha xuong khi re chuot (desktop).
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

function AccountMenu({ user, isBackoffice, onLogout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const items = [
    { to: ROUTES.account, label: 'Hồ sơ cá nhân', icon: User },
    { to: ROUTES.pets, label: 'Thú cưng của tôi', icon: Package },
    { to: ROUTES.appointments, label: 'Lịch hẹn của tôi', icon: CalendarDays },
    { to: ROUTES.orders, label: 'Đơn hàng của tôi', icon: ShoppingBag },
    { to: ROUTES.favorites, label: 'Sản phẩm yêu thích', icon: Heart },
    ...(isBackoffice ? [{ to: ROUTES.admin, label: 'Trang quản trị', icon: LayoutDashboard }] : []),
  ]

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Tài khoản của tôi"
        className="flex h-10 items-center gap-1.5 rounded-full px-1 text-ink-700 sm:px-2.5 transition hover:bg-cream-100 hover:text-forest-700"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-50 text-xs font-bold text-forest-700">
          {(user?.name || 'U').trim().charAt(0).toUpperCase()}
        </span>
        <ChevronDown className="hidden h-4 w-4 sm:block" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 animate-scale-in overflow-hidden rounded-2xl border border-ink-100 bg-white py-1.5 shadow-lift"
        >
          <div className="border-b border-ink-100 px-4 py-2.5">
            <p className="truncate text-sm font-semibold text-ink-800">{user?.name}</p>
            <p className="truncate text-xs text-ink-500">{user?.email}</p>
          </div>
          {items.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink-700 hover:bg-cream-100 hover:text-forest-700"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onLogout()
            }}
            role="menuitem"
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  )
}

export default function Header({ onOpenCart, onOpenMenu }) {
  const navItems = withCategories(NAV_ITEMS, useCategories())
  const { user, isAuthenticated, isBackoffice } = useAuth()
  const requestLogout = useLogout()
  const { totalQuantity } = useCart()
  const { settings } = useSettings()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const searchInputRef = useRef(null)

  const phoneHref = `tel:${String(settings.phone || '').replace(/\s/g, '')}`

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Doi trang thi dong o tim kiem (cap nhat ngay khi render thay vi qua effect)
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setSearchOpen(false)
  }

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  function handleSearch(event) {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `${ROUTES.products}?search=${encodeURIComponent(query)}` : ROUTES.products)
    setSearchOpen(false)
  }

  return (
    <header className="sticky top-0 z-40">
      {/* Thanh tren cung */}
      <div className="hidden bg-forest-700 text-white md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <div className="flex min-w-0 items-center gap-5 text-white/85">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-300" aria-hidden="true" />
              <span className="truncate">{settings.address}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-brand-300" aria-hidden="true" />
              {settings.openTime} – {settings.closeTime} mỗi ngày
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3 font-medium">
            {isAuthenticated ? (
              <span className="text-white/85">
                Xin chào, <span className="font-semibold text-white">{user?.name}</span>
              </span>
            ) : (
              <>
                <Link to={ROUTES.register} className="text-white/85 transition hover:text-white">
                  Đăng ký
                </Link>
                <span className="h-3 w-px bg-white/30" aria-hidden="true" />
                <Link to={ROUTES.login} className="text-white/85 transition hover:text-white">
                  Đăng nhập
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Thanh chinh */}
      <div
        className={`border-b bg-white transition-shadow duration-300 ${
          scrolled ? 'border-transparent shadow-soft' : 'border-ink-100'
        }`}
      >
        <div className="container-page flex h-16 items-center gap-3 md:h-[4.5rem]">
          <button
            type="button"
            onClick={() => onOpenMenu?.()}
            aria-label="Mở menu"
            className="-ml-1 rounded-xl p-2 text-ink-700 transition hover:bg-cream-100 hover:text-forest-700 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Logo />

          <nav className="ml-6 hidden flex-1 lg:block xl:ml-10" aria-label="Menu chính">
            <ul className="flex items-center gap-0.5">
              {navItems.map((item) => (
                <li key={item.to} className="group relative">
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `relative inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold transition-colors xl:px-3.5 ${
                        isActive ? 'text-brand-500' : 'text-ink-700 hover:text-brand-500'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {item.label}
                        {item.children && (
                          <ChevronDown
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-500 transition-opacity ${
                            isActive ? 'opacity-100' : 'opacity-0'
                          }`}
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </NavLink>

                  {item.children && (
                    <div className="invisible absolute left-0 top-full z-50 pt-3 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      <ul className="w-56 rounded-2xl border border-ink-100 bg-white p-2 shadow-lift">
                        {item.children.map((child) => (
                          <li key={child.to}>
                            <Link
                              to={child.to}
                              className="block rounded-xl px-3 py-2 text-sm text-ink-700 transition hover:bg-cream-100 hover:text-forest-700"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                        <li className="mt-1 border-t border-ink-100 pt-1">
                          <Link
                            to={item.to}
                            className="block rounded-xl px-3 py-2 text-sm font-semibold text-brand-500 transition hover:bg-brand-50"
                          >
                            Xem tất cả {item.label.toLowerCase()} →
                          </Link>
                        </li>
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? 'Đóng tìm kiếm' : 'Tìm kiếm sản phẩm'}
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition hover:bg-cream-100 hover:text-forest-700"
            >
              {searchOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Search className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Giỏ hàng có ${totalQuantity} sản phẩm`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition hover:bg-cream-100 hover:text-forest-700"
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              {totalQuantity > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] animate-scale-in items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {totalQuantity}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <AccountMenu user={user} isBackoffice={isBackoffice} onLogout={requestLogout} />
            ) : (
              <Link
                to={ROUTES.login}
                aria-label="Đăng nhập"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition hover:bg-cream-100 hover:text-forest-700 md:hidden"
              >
                <User className="h-5 w-5" aria-hidden="true" />
              </Link>
            )}

            <a
              href={phoneHref}
              className="ml-1 hidden items-center gap-2 rounded-full bg-brand-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-600 hover:shadow-glow sm:inline-flex"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">Hotline:</span>
              {settings.phone}
            </a>
          </div>
        </div>

        {/* O tim kiem tha xuong */}
        {searchOpen && (
          <div className="animate-fade-in border-t border-ink-100 bg-cream-50">
            <form onSubmit={handleSearch} className="container-page flex gap-2 py-3" role="search">
              <label htmlFor="header-search" className="sr-only">
                Tìm kiếm sản phẩm
              </label>
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500"
                  aria-hidden="true"
                />
                <input
                  id="header-search"
                  ref={searchInputRef}
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm thức ăn, pate, cát vệ sinh..."
                  className="h-11 w-full rounded-full border border-ink-200 bg-white pl-11 pr-4 text-sm text-ink-900 placeholder:text-ink-400 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                />
              </div>
              <button
                type="submit"
                className="h-11 shrink-0 rounded-full bg-forest-700 px-6 text-sm font-bold text-white transition hover:bg-forest-800"
              >
                Tìm
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  )
}
