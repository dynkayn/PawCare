import { Phone, MapPin, CalendarPlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import SocialIcon from './SocialIcon'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES } from '../../utils/constants'

// Thanh lien he co dinh o day man hinh tren dien thoai.
// Nut "Dat lich" o giua noi bat (mau cam) giong thiet ke.
export default function ContactBar() {
  const { settings } = useSettings()
  const phone = String(settings.phone || '').replace(/\s/g, '')
  const mapHref = `https://maps.google.com/?q=${encodeURIComponent(settings.address || '')}`

  const itemClass =
    'flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold text-ink-600 transition active:bg-cream-100'

  return (
    <nav
      aria-label="Liên hệ nhanh"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(30,91,83,0.08)] backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-5 items-end">
        <a href={`tel:${phone}`} className={itemClass}>
          <Phone className="h-5 w-5 text-forest-700" aria-hidden="true" />
          Gọi điện
        </a>
        <a href={mapHref} target="_blank" rel="noreferrer" className={itemClass}>
          <MapPin className="h-5 w-5 text-forest-700" aria-hidden="true" />
          Chỉ đường
        </a>
        <Link to={ROUTES.booking} className="flex flex-col items-center gap-0.5 pb-2 text-[10px] font-bold text-brand-600">
          <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-white shadow-glow ring-4 ring-white">
            <CalendarPlus className="h-5 w-5" aria-hidden="true" />
          </span>
          Đặt lịch
        </Link>
        <a href={`https://zalo.me/${phone}`} target="_blank" rel="noreferrer" className={itemClass}>
          <span className="flex h-5 items-center text-[11px] font-extrabold text-[#0068FF]">Zalo</span>
          Nhắn Zalo
        </a>
        <a href="https://m.me/" target="_blank" rel="noreferrer" className={itemClass}>
          <SocialIcon name="messenger" className="h-5 w-5 text-[#1877F2]" />
          Messenger
        </a>
      </div>
    </nav>
  )
}
