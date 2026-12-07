import { Link, Outlet } from 'react-router-dom'
import { PawPrint } from 'lucide-react'
import { ROUTES } from '../utils/constants'

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to={ROUTES.home} className="flex items-center gap-2">
            <PawPrint className="h-7 w-7 text-primary-600" aria-hidden="true" />
            <span className="text-xl font-extrabold text-primary-600">PawCare</span>
          </Link>
          <Link
            to={ROUTES.home}
            className="text-sm font-medium text-neutral-600 transition hover:text-primary-600"
          >
            Về trang chủ
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
