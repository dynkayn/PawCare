import { Link } from 'react-router-dom'
import { Check, Clock } from 'lucide-react'
import { formatPrice, formatDuration } from '../../utils/format'
import { SERVICE_TYPE_LABELS } from '../../utils/constants'

// The dich vu kieu pawiepethouse.com: anh bo goc, ten dam can giua, mo ta ngan.
// linked=false khi the nam trong nut bam khac (vd. buoc chon dich vu khi dat lich).
export default function ServiceCard({ service, linked = true }) {
  const minPrice = service.priceTiers?.length
    ? Math.min(...service.priceTiers.map((t) => t.price))
    : 0

  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-sand-100">
        <img
          src={service.image}
          alt={service.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-forest-700 shadow-sm">
          {SERVICE_TYPE_LABELS[service.type] || 'Dịch vụ'}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-2 pt-4 text-center">
        <h3 className="line-clamp-2 font-bold leading-snug text-ink-900 transition group-hover:text-forest-700">
          {service.name}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-600">{service.description}</p>
        {service.includes?.length > 0 && (
          <ul className="mx-auto mt-3 space-y-1 text-left text-xs text-ink-700">
            {service.includes.slice(0, 3).map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-700" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-center gap-3 pt-3 text-sm">
          <span className="font-display font-extrabold text-forest-700">
            Từ {formatPrice(minPrice)}
          </span>
          <span className="h-4 w-px bg-sand-400" aria-hidden="true" />
          <span className="inline-flex items-center gap-1 text-ink-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDuration(service.duration)}
          </span>
        </div>
      </div>
    </>
  )

  const className = 'group flex h-full flex-col'
  if (!linked) return <div className={className}>{body}</div>
  return (
    <Link to={`/dich-vu/${service.id}`} className={className}>
      {body}
    </Link>
  )
}
