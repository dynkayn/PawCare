import { Link } from 'react-router-dom'
import { Clock, ArrowRight } from 'lucide-react'
import { formatPrice, formatDuration } from '../../utils/format'
import { SERVICE_TYPE_LABELS } from '../../utils/constants'

// Mau badge theo loai dich vu - giup phan biet truc quan
const TYPE_TONES = {
  grooming: { badge: 'bg-mint-100 text-mint-700', glow: 'from-mint-500/80 to-mint-700/90' },
  checkup: { badge: 'bg-sky-100 text-sky-700', glow: 'from-sky-500/80 to-sky-700/90' },
  vaccine: { badge: 'bg-lilac-100 text-lilac-700', glow: 'from-lilac-500/80 to-lilac-700/90' },
  boarding: { badge: 'bg-honey-100 text-honey-800', glow: 'from-honey-500/80 to-honey-700/90' },
}

export default function ServiceCard({ service }) {
  const minPrice = service.priceTiers?.length
    ? Math.min(...service.priceTiers.map((t) => t.price))
    : 0

  const tone = TYPE_TONES[service.type] || TYPE_TONES.grooming

  return (
    <Link
      to={`/dich-vu/${service.id}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card transition-all duration-300 ease-smooth hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-lift"
    >
      <div className="relative aspect-[5/4] overflow-hidden">
        <img
          src={service.image}
          alt={service.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-110"
        />
        {/* Overlay gradient de chu tren anh doc duoc */}
        <div
          className={`absolute inset-0 bg-gradient-to-t ${tone.glow} opacity-70 mix-blend-multiply`}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent"
          aria-hidden="true"
        />

        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${tone.badge}`}
        >
          {SERVICE_TYPE_LABELS[service.type] || 'Dịch vụ'}
        </span>

        {/* Ten dich vu tren anh */}
        <h3 className="absolute inset-x-3 bottom-3 line-clamp-2 font-display text-base font-extrabold leading-snug text-white drop-shadow-md">
          {service.name}
        </h3>

        {/* Nut dat lich truot len khi hover */}
        <span
          className="absolute inset-x-3 bottom-3 flex translate-y-[120%] items-center justify-center gap-1.5 rounded-xl bg-white/95 py-2 text-xs font-bold text-brand-700 backdrop-blur transition-transform duration-300 ease-smooth group-hover:translate-y-0"
          aria-hidden="true"
        >
          Đặt lịch
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-ink-600">
          {service.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3.5">
          <div>
            <p className="text-[11px] font-medium text-ink-400">Giá từ</p>
            <p className="font-display text-lg font-extrabold text-brand-600">
              {formatPrice(minPrice)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-medium text-ink-600">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {formatDuration(service.duration)}
          </span>
        </div>
      </div>
    </Link>
  )
}
