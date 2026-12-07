import { Link } from 'react-router-dom'
import { CalendarPlus, Check, Clock } from 'lucide-react'
import Button from '../ui/Button'
import { formatPrice, formatDuration } from '../../utils/format'
import { ROUTES } from '../../utils/constants'

export default function ChatBlocks({ blocks = [], onAction }) {
  if (!blocks.length) return null

  return (
    <div className="space-y-2">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'slots':
            return (
              <div key={index} className="rounded-lg bg-white p-2.5 text-neutral-800 shadow-sm">
                {block.label && (
                  <p className="mb-2 text-xs font-medium text-neutral-600">{block.label}</p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {block.items?.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      disabled={item.disabled}
                      onClick={() =>
                        onAction?.({ name: 'select_slot', payload: { value: item.value } })
                      }
                      className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium transition hover:border-primary-500 hover:bg-primary-50 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )

          case 'products':
            return (
              <div key={index} className="space-y-2">
                {block.items?.map((item) => (
                  <Link
                    key={item.id}
                    to={`${ROUTES.products}/${item.slug}`}
                    className="flex items-center gap-2.5 rounded-lg bg-white p-2.5 shadow-sm transition hover:shadow-md"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-11 w-11 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-neutral-800">{item.name}</p>
                      <p className="text-xs font-bold text-primary-600">{formatPrice(item.price)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )

          case 'service':
            return (
              <div key={index} className="rounded-lg bg-white p-3 shadow-sm">
                <p className="text-sm font-bold text-neutral-900">{block.name}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-neutral-500">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {formatDuration(block.duration)}
                </p>
                {block.priceTiers?.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[11px] text-neutral-600">
                    {block.priceTiers.map((tier, i) => (
                      <li key={i} className="flex justify-between">
                        <span>{tier.label}</span>
                        <span className="font-semibold text-neutral-800">
                          {formatPrice(tier.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <Link to={`${ROUTES.booking}?serviceId=${block.id}`} className="mt-3 block">
                  <Button size="sm" className="w-full">
                    <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Đặt lịch
                  </Button>
                </Link>
              </div>
            )

          case 'confirm':
            return (
              <div key={index} className="rounded-lg bg-white p-3 shadow-sm">
                <p className="text-sm font-bold text-neutral-900">{block.title}</p>
                <p className="mt-1 text-xs text-neutral-600">
                  Thời gian: {block.summary?.date} - {block.summary?.time}
                </p>
                <div className="mt-3 flex gap-2">
                  {block.actions?.map((action) => (
                    <Button
                      key={action.name}
                      size="sm"
                      variant={action.name === 'confirm_appointment' ? 'primary' : 'outline'}
                      onClick={() =>
                        onAction?.({
                          name: action.name,
                          payload: {
                            date: block.summary?.date,
                            time: block.summary?.time,
                          },
                        })
                      }
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              </div>
            )

          case 'appointment':
            return (
              <div key={index} className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-800">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {block.title}
                </p>
                <p className="mt-1 text-xs text-emerald-700">
                  {block.details?.date} - {block.details?.time}
                </p>
                <Link to={ROUTES.appointments} className="mt-2 inline-block">
                  <Button size="sm" variant="outline">
                    Xem lịch hẹn
                  </Button>
                </Link>
              </div>
            )

          default:
            return null
        }
      })}
    </div>
  )
}
