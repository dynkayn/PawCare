import { Link } from 'react-router-dom'
import { PawPrint } from 'lucide-react'

// Tieu de khoi kieu Pawie: logo vang phia tren + chu in hoa dam mau xanh ngoc
export function PawHeading({ title, subtitle, light = false, align = 'center', className = '' }) {
  const center = align === 'center'
  return (
    <div className={`mb-10 ${center ? 'text-center' : ''} ${className}`}>
      <img
        src="/images/pawcare/trangchu/logo.webp"
        alt=""
        aria-hidden="true"
        width="480"
        height="350"
        className={`h-14 w-auto ${center ? 'mx-auto' : 'mx-auto lg:mx-0'}`}
      />
      <h2
        className={`mt-3 font-display text-3xl font-extrabold uppercase tracking-tight md:text-[2.6rem] ${
          light ? 'text-white' : 'text-forest-700'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-ink-700">{subtitle}</p>
      )}
    </div>
  )
}

// Nut vien xanh ngoc co dau chan lon ben trai ("Xem them", "Xem tat ca dich vu"...)
export function PawButton({ to, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`group inline-flex items-center gap-3 rounded-full border-2 border-forest-700 bg-cream-50 px-6 py-3 text-sm font-semibold text-ink-700 transition hover:bg-forest-700 hover:text-white ${className}`}
    >
      <PawPrint className="h-7 w-7 fill-current text-forest-700 transition group-hover:text-white" aria-hidden="true" />
      {children}
    </Link>
  )
}
