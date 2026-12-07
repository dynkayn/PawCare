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
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROUTES } from '../utils/constants'

const MENU_ITEMS = [
  { label: 'Dashboard', to: ROUTES.admin, icon: LayoutDashboard, end: true },
  { label: 'Lịch hẹn', to: `${ROUTES.admin}/lich-hen`, icon: CalendarDays },
  { label: 'Dịch vụ', to: `${ROUTES.admin}/dich-vu`, icon: Scissors },
  { label: 'Sản phẩm', to: `${ROUTES.admin}/san-pham`, icon: Package },
  { label: 'Danh mục', to: `${ROUTES.admin}/danh-muc`, icon: Tags },
  { label: 'Đơn hàng', to: `${ROUTES.admin}/don-hang`, icon: ShoppingBag },
  { label: 'Khách hàng', to: `${ROUTES.admin}/khach-hang`, icon: Users },
  { label: 'Trang chủ', to: `${ROUTES.admin}/trang-chu`, icon: LayoutTemplate },
  { label: 'Cài đặt', to: `${ROUTES.admin}/cai-dat`, icon: SettingsIcon },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  const sidebar = (
    <nav className="flex h-full flex-col" aria-label="Menu quản trị">
      <div className="flex h-16 shrink-0 items-center gap-2 border-b border-neutral-200 px-5">
        <PawPrint className="h-6 w-6 text-primary-600" aria-hidden="true" />
        <span className="text-lg font-extrabold text-neutral-900">PawCare Admin</span>
      </div>
      <ul className="flex-1 space-y-1 overflow-y-auto p-3">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary-500 text-white'
                      : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            </li>
          )
        })}
      </ul>
      <div className="border-t border-neutral-200 p-3">
        <Link
          to={ROUTES.home}
          className="block rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
        >
          Về trang chủ
        </Link>
      </div>
    </nav>
  )

  return (
    <div className="min-h-screen bg-neutral-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-neutral-200 bg-white lg:block">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-neutral-900/50" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-72 bg-white">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-neutral-200 bg-white px-4">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Mở menu quản trị"
            className="rounded-lg p-2 text-neutral-700 transition hover:bg-neutral-100 lg:hidden"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <h1 className="text-base font-bold text-neutral-900">Quản trị PawCare</h1>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-neutral-600 sm:inline">{user?.name}</span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Đăng xuất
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