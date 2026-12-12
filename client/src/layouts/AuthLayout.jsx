import { Link, Outlet } from 'react-router-dom'
import { PawPrint, Check } from 'lucide-react'
import { ROUTES } from '../utils/constants'

const BENEFITS = [
  'Đặt lịch spa, khám bệnh chỉ trong 30 giây',
  'Theo dõi lịch sử chăm sóc của bé cưng',
  'Nhận ưu đãi dành riêng cho khách hàng thân thiết',
]

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      <header className="border-b border-ink-200/70 bg-white/80 backdrop-blur-xl">
        <div className="container-page flex h-[4.5rem] items-center justify-between">
          <Link to={ROUTES.home} className="group flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-coral-500 shadow-glow">
              <PawPrint className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-gradient-brand">
              PawCare
            </span>
          </Link>
          <Link
            to={ROUTES.home}
            className="rounded-xl px-3 py-2 text-sm font-semibold text-ink-600 transition hover:bg-brand-50 hover:text-brand-600"
          >
            Về trang chủ
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center px-4 py-10 md:py-14">
        <div className="container-page">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="mx-auto w-full max-w-md">
              <Outlet />
            </div>

            {/* Panel gradient ben phai - chi desktop */}
            <aside className="relative hidden overflow-hidden rounded-4xl bg-gradient-to-br from-brand-500 via-coral-500 to-lilac-600 p-10 text-white shadow-glow lg:block">
              <div className="mesh-bg-strong pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
              <div className="blob -right-10 top-0 h-52 w-52 animate-float bg-white/25" aria-hidden="true" />

              <div className="relative">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
                  <PawPrint className="h-6 w-6" aria-hidden="true" />
                </span>

                <h2 className="mt-6 font-display text-3xl font-extrabold leading-tight tracking-tight">
                  Chăm sóc bé cưng
                  <br />
                  dễ dàng hơn mỗi ngày
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  Tạo tài khoản để quản lý lịch hẹn, theo dõi sức khỏe và nhận ưu đãi từ PawCare.
                </p>

                <ul className="mt-8 space-y-3.5">
                  {BENEFITS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-white/90">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/25">
                        <Check className="h-3 w-3" aria-hidden="true" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}
