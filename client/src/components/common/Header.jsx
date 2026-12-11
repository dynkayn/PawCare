import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  Phone,
  MapPin,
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
      className={`sticky top-0 z-40 bg-white transition-shadow ${
        scrolled ? 'shadow-md' : 'shadow-sm'
      }`}
    >
      <div className="hidden border-b border-neutral-100 bg-neutral-50 md:block">
        <div className="container-page flex h-10 items-center justify-between text-xs text-neutral-600">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {settings.address}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {settings.phone}
            </span>
          </div>
          <span>
            Giờ mở cửa: {settings.openTime} - {settings.closeTime}
          </span>
        </div>
      </div>

      <div className="container-page flex h-16 items-center gap-3">
        <button
          type="button"
          onClick={() => onOpenMenu?.()}
          aria-label="Mở menu"
          className="rounded-lg p-2 text-neutral-700 transition hover:bg-neutral-100 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <Link to={ROUTES.home} className="flex shrink-0 items-center gap-2">
          <img src="/favicon.svg" alt="" width={36} height={36} className="rounded-lg" />
          <span className="text-xl font-extrabold tracking-tight text-primary-600">
            {settings.storeName || 'PawCare'}
          </span>
        </Link>

        <form onSubmit={handleSearch} className="ml-auto hidden flex-1 md:block lg:ml-6 lg:max-w-md">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm sản phẩm..."
              aria-label="Tìm kiếm sản phẩm"
              className="input-base pl-9"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Giỏ hàng có ${totalQuantity} sản phẩm`}
            className="relative rounded-lg p-2 text-neutral-700 transition hover:bg-neutral-100"
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            {totalQuantity > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-500 px-1 text-[11px] font-semibold text-white">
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
                className="flex items-center gap-1.5 rounded-lg p-2 text-neutral-700 transition hover:bg-neutral-100"
              >
                <User className="h-5 w-5" aria-hidden="true" />
                <span className="hidden max-w-24 truncate text-sm lg:inline">{user?.name}</span>
                <ChevronDown className="hidden h-4 w-4 lg:inline" aria-hidden="true" />
              </button>
              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-neutral-200 bg-white py-1 shadow-lg"
                >
                  <div className="border-b border-neutral-100 px-4 py-2.5">
                    <p className="truncate text-sm font-medium text-neutral-800">{user?.name}</p>
                    <p className="truncate text-xs text-neutral-500">{user?.email}</p>
                  </div>
                  <Link
                    to={ROUTES.account}
                    onClick={() => setAccountOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    Hồ sơ cá nhân
                  </Link>
                  <Link
                    to={ROUTES.pets}
                    onClick={() => setAccountOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    <Package className="h-4 w-4" aria-hidden="true" />
                    Thú cưng của tôi
                  </Link>
                  <Link
                    to={ROUTES.appointments}
                    onClick={() => setAccountOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    Lịch hẹn của tôi
                  </Link>
                  <Link
                    to={ROUTES.orders}
                    onClick={() => setAccountOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    Đơn hàng của tôi
                  </Link>
                  {isAdmin && (
                    <Link
                      to={ROUTES.admin}
                      onClick={() => setAccountOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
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
                className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
              >
                Đăng nhập
              </Link>
              <Link
                to={ROUTES.register}
                className="hidden rounded-lg bg-primary-500 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-600 sm:inline-block"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>

      <nav className="hidden border-t border-neutral-100 lg:block" aria-label="Menu chính">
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
                  `inline-flex items-center gap-1 border-b-2 px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-neutral-700 hover:text-primary-600'
                  }`
                }
              >
                {item.label}
                {item.hasDropdown && <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
              </NavLink>
            </div>
          ))}
          <Link
            to={ROUTES.booking}
            className="ml-auto rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-600"
          >
            Đặt lịch ngay
          </Link>
        </div>
      </nav>
    </header>
  )
}
