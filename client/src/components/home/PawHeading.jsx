import { Link } from 'react-router-dom'
import { PawPrint } from 'lucide-react'

// Tieu de khoi kieu Pawie: dau chan nho phia tren + chu in hoa dam mau xanh ngoc
export function PawHeading({ title, subtitle, light = false, align = 'center', className = '' }) {
  const center = align === 'center'
  return (
    <div className={`mb-10 ${center ? 'text-center' : ''} ${className}`}>
      <span
        className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 ${
          light ? 'border-white/60 text-white' : 'border-sand-400 text-sand-500'
        }`}
        aria-hidden="true"
      >
        <PawPrint className="h-5 w-5" />
      </span>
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
