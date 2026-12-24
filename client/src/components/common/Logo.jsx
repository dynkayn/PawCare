import { Link } from 'react-router-dom'
import { PawPrint } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES } from '../../utils/constants'

// Logo PawCare: o vuong cam bo goc + ten + dong mo ta nho.
// tone="dark" dung tren nen sang (header), tone="light" dung tren nen xanh dam (footer).
export default function Logo({ tone = 'dark', className = '' }) {
  const { settings } = useSettings()
  const name = settings.storeName || 'PawCare'

  return (
    <Link to={ROUTES.home} className={`group flex shrink-0 items-center gap-2.5 ${className}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 shadow-sm transition-transform duration-300 group-hover:-rotate-6">
        <PawPrint className="h-5 w-5 text-white" aria-hidden="true" />
      </span>
      <span className="leading-none">
        <span
          className={`block font-display text-xl font-extrabold tracking-tight ${
            tone === 'light' ? 'text-white' : 'text-forest-700'
          }`}
        >
          {name}
        </span>
        <span
          className={`mt-1 block text-[9px] font-semibold uppercase tracking-[0.22em] ${
            tone === 'light' ? 'text-white/60' : 'text-ink-500'
          }`}
        >
          Pet house &amp; Spa
        </span>
      </span>
    </Link>
  )
}
