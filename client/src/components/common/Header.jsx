import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  Phone,
  MapPin,
  Clock,
  PawPrint,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  Package,
  ShoppingBag,
  CalendarDays,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES } from '../../utils/constants'

const NAV_ITEMS = [
  { label: 'Trang chủ', to: ROUTES.home },
  { label: 'Dịch vụ', to: ROUTES.services },
  { label: 'Sản phẩm', to: ROUTES.products, hasDropdown: true },
  { label: 'Tin tức', to: ROUTES.news },
  { label: 'Liên hệ', to: ROUTES.contact },
]

export default function Header({ onOpenCart, onOpenCategories, onOpenMenu }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { totalQuantity } = useCart()
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function onClickOutside(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function handleSearch(event) {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `${ROUTES.products}?search=${encodeURIComponent(query)}` : ROUTES.products)
  }

  function handleLogout() {
    logout()
    setAccountOpen(false)
    navigate(ROUTES.home)
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ease-smooth ${
        scrolled ? 'glass shadow-soft' : 'bg-white shadow-sm'
      }`}
    >
      <div className="hidden bg-gradient-to-r from-brand-600 via-brand-500 to-coral-500 md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs font-medium text-white/95">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {settings.address}
            </span>
            <span className="h-3 w-px bg-white/30" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {settings.phone}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Miễn phí tư vấn · {settings.openTime}–{settings.closeTime}
          </span>
        </div>
      </div>

      <div
        className={`container-page flex items-center gap-3 transition-all duration-300 ${
          scrolled ? 'h-14' : 'h-16 md:h-[4.5rem]'
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenMenu?.()}
          aria-label="Mở menu"
          className="rounded-xl p-2 text-ink-700 transition hover:bg-brand-50 hover:text-brand-600 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <Link to={ROUTES.home} className="group flex shrink-0 items-center gap-2">
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 to-coral-500 shadow-glow">
            <PawPrint className="h-5 w-5 text-white" aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-gradient-brand">
            {settings.storeName || 'PawCare'}
          </span>
        </Link>

        <form onSubmit={handleSearch} className="ml-auto hidden flex-1 md:block lg:ml-6 lg:max-w-md">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm sản phẩm..."
              aria-label="Tìm kiếm sản phẩm"
              className="h-10 w-full rounded-full border border-transparent bg-ink-100 pl-10 pr-3 text-sm text-ink-900
                placeholder:text-ink-400 transition-all duration-300
                focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/25"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Giỏ hàng có ${totalQuantity} sản phẩm`}
            className="relative rounded-xl p-2 text-ink-700 transition hover:bg-brand-50 hover:text-brand-600"
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            {totalQuantity > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 animate-scale-in items-center justify-center rounded-full bg-gradient-to-r from-brand-500 to-coral-500 px-1 text-[11px] font-bold text-white shadow-sm">
                {totalQuantity}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className="flex items-center gap-1.5 rounded-lg p-2 text-ink-700 transition hover:bg-ink-100"
              >
                <User className="h-5 w-5" aria-hidden="true" />
                <span className="hidden max-w-24 truncate text-sm lg:inline">{user?.name}</span>
                <ChevronDown className="hidden h-4 w-4 lg:inline" aria-hidden="true" />
              </button>
              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-ink-100 bg-white py-1.5 shadow-lift"
                >
                  <div className="border-b border-ink-100 px-4 py-2.5">
                    <p className="truncate text-sm font-medium text-ink-800">{user?.name}</p>
                    <p className="truncate text-xs text-ink-500">{user?.email}</p>
                  </div>
                  <Link
                    to={ROUTES.account}
                    onClick={() => setAccountOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-ink-700 hover:bg-ink-50"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    Hồ sơ cá nhân
                  </Link>
                  <Link
                    to={ROUTES.pets}
                    onClick={() => setAccountOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-ink-700 hover:bg-ink-50"
                  >
                    <Package className="h-4 w-4" aria-hidden="true" />
                    Thú cưng của tôi
                  </Link>
                  <Link
                    to={ROUTES.appointments}
                    onClick={() => setAccountOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-ink-700 hover:bg-ink-50"
                  >
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    Lịch hẹn của tôi
                  </Link>
                  <Link
                    to={ROUTES.orders}
                    onClick={() => setAccountOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-ink-700 hover:bg-ink-50"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    Đơn hàng của tôi
                  </Link>
                  {isAdmin && (
                    <Link
                      to={ROUTES.admin}
                      onClick={() => setAccountOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-ink-700 hover:bg-ink-50"
                    >
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      Trang quản trị
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    role="menuitem"
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                to={ROUTES.login}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-ink-700 transition hover:bg-brand-50 hover:text-brand-600"
              >
                Đăng nhập
              </Link>
              <Link
                to={ROUTES.register}
                className="hidden rounded-xl bg-gradient-to-r from-brand-500 to-coral-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:shadow-glow sm:inline-block"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>

      <nav className="hidden border-t border-ink-100/80 lg:block" aria-label="Menu chính">
        <div className="container-page flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <div key={item.to} className="relative">
              <NavLink
                to={item.to}
                onClick={(e) => {
                  if (item.hasDropdown) {
                    e.preventDefault()
                    onOpenCategories?.()
                  }
                }}
                className={({ isActive }) =>
                  `group relative inline-flex items-center gap-1 rounded-full px-4 py-2 my-2 text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-700 hover:bg-brand-50/70 hover:text-brand-600'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {item.hasDropdown && (
                      <ChevronDown
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-brand-500 to-coral-500 transition-opacity duration-300 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />
                  </>
                )}
              </NavLink>
            </div>
          ))}
          <Link
            to={ROUTES.booking}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-500 to-coral-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:shadow-glow"
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Đặt lịch ngay
          </Link>
        </div>
      </nav>
    </header>
  )
}
