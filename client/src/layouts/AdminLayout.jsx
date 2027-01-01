import { useState } from 'react'
import { NavLink, Outlet, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  Scissors,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Settings as SettingsIcon,
  LayoutTemplate,
  Menu,
  X,
  LogOut,
  PawPrint,
  ExternalLink,
  MessageSquare,
  Mails,
  UserCog,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLogout } from '../context/LogoutContext'
import { ROUTES } from '../utils/constants'
import { ROLE_LABELS } from '../utils/permissions'

// permission: quyen can co de thay muc nay (xem utils/permissions.js), 'admin' = chi quan tri vien
const MENU_ITEMS = [
  { label: 'Dashboard', to: ROUTES.admin, icon: LayoutDashboard, end: true, permission: 'admin' },
  { label: 'Lịch hẹn', to: `${ROUTES.admin}/lich-hen`, icon: CalendarDays, permission: 'appointments' },
  { label: 'Dịch vụ', to: `${ROUTES.admin}/dich-vu`, icon: Scissors, permission: 'admin' },
  { label: 'Sản phẩm', to: `${ROUTES.admin}/san-pham`, icon: Package, permission: 'admin' },
  { label: 'Danh mục', to: `${ROUTES.admin}/danh-muc`, icon: Tags, permission: 'admin' },
  { label: 'Đơn hàng', to: `${ROUTES.admin}/don-hang`, icon: ShoppingBag, permission: 'orders' },
  { label: 'Khách hàng', to: `${ROUTES.admin}/khach-hang`, icon: Users, permission: 'customers' },
  { label: 'Yêu cầu tư vấn', to: `${ROUTES.admin}/lien-he`, icon: MessageSquare, permission: 'contacts' },
  { label: 'Đăng ký nhận tin', to: `${ROUTES.admin}/nhan-tin`, icon: Mails, permission: 'admin' },
  { label: 'Nhân viên', to: `${ROUTES.admin}/nhan-vien`, icon: UserCog, permission: 'admin' },
  { label: 'Trang chủ', to: `${ROUTES.admin}/trang-chu`, icon: LayoutTemplate, permission: 'admin' },
  { label: 'Cài đặt', to: `${ROUTES.admin}/cai-dat`, icon: SettingsIcon, permission: 'admin' },
]

export default function AdminLayout() {
  const { user, isStaff, can } = useAuth()
  const menuItems = MENU_ITEMS.filter((item) => can(item.permission))
  const roleLabel = ROLE_LABELS[user?.role] || 'Quản trị viên'
  const requestLogout = useLogout()
  const [open, setOpen] = useState(false)

  const sidebar = (
    <nav className="flex h-full flex-col bg-ink-950 text-ink-300" aria-label="Menu quản trị">
      <div className="flex h-[4.5rem] shrink-0 items-center gap-2.5 border-b border-white/10 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lilac-500 to-brand-500 shadow-glow-lilac">
          <PawPrint className="h-5 w-5 text-white" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-base font-extrabold tracking-tight text-white">
            PawCare
          </p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-lilac-300">
            {isStaff ? 'Nhân viên' : 'Quản trị'}
          </p>
        </div>
      </div>

      <div className="shrink-0 border-b border-white/10 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-coral-500 text-sm font-bold text-white">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.name || roleLabel}</p>
            <p className="truncate text-[11px] text-white/65">{user?.email}</p>
          </div>
        </div>
      </div>

      <ul className="flex-1 space-y-1 overflow-y-auto p-3 hide-scrollbar">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-lilac-600/25 text-white'
                      : 'text-white/65 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-lilac-400 transition-opacity duration-300 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? 'text-lilac-300' : 'text-white/50 group-hover:text-lilac-300'
                      }`}
                      aria-hidden="true"
                    />
                    {item.label}
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
      </ul>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          to={ROUTES.home}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          Xem trang khách
        </Link>
        <button
          type="button"
          onClick={requestLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-coral-300 transition hover:bg-coral-500/15 hover:text-coral-200"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Đăng xuất
        </button>
      </div>
    </nav>
  )

  return (
    <div className="min-h-screen bg-ink-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-72 animate-fade-in shadow-lift">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[4.5rem] items-center gap-3 border-b border-ink-200/80 bg-white/85 px-4 backdrop-blur-xl md:px-6">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Mở menu quản trị"
            className="rounded-xl p-2 text-ink-700 transition hover:bg-lilac-50 hover:text-lilac-600 lg:hidden"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-ink-500">
              Bảng điều khiển
            </p>
            <p className="truncate font-display text-base font-bold text-ink-900">
              {isStaff ? 'Nhân viên PawCare' : 'Quản trị PawCare'}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden rounded-full bg-lilac-50 px-3 py-1.5 text-xs font-semibold text-lilac-700 sm:inline-flex">
              {user?.name} · {roleLabel}
            </span>
            <button
              type="button"
              onClick={requestLogout}
              aria-label="Đăng xuất"
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 px-3 py-2 text-sm font-semibold text-ink-700 transition hover:border-coral-300 hover:bg-coral-50 hover:text-coral-700"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </header>
        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}