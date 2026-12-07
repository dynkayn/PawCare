import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { formatPrice, formatDuration } from '../../utils/format'
import { SERVICE_TYPE_LABELS } from '../../utils/constants'

export default function ServiceCard({ service }) {
  const minPrice = service.priceTiers?.length
    ? Math.min(...service.priceTiers.map((t) => t.price))
    : 0

  return (
    <Link
      to={`/dich-vu/${service.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        <img
          src={service.image}
          alt={service.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-secondary-600 px-2.5 py-1 text-xs font-medium text-white">
          {SERVICE_TYPE_LABELS[service.type] || 'Dịch vụ'}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-bold text-neutral-900 transition group-hover:text-primary-600">
          {service.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-neutral-600">{service.description}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-xs text-neutral-500">Giá từ</p>
            <p className="text-lg font-bold text-primary-600">{formatPrice(minPrice)}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDuration(service.duration)}
          </span>
        </div>
      </div>
    </Link>
  )
}
