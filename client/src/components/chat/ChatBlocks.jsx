import { Link } from 'react-router-dom'
import { AlertTriangle, CalendarPlus, Check, Clock, Phone, Siren } from 'lucide-react'
import Button from '../ui/Button'
import { formatPrice, formatDuration } from '../../utils/format'
import { ROUTES } from '../../utils/constants'

const GUIDE_TONES = {
  info: 'border-brand-100 bg-white',
  success: 'border-emerald-200 bg-emerald-50',
  warning: 'border-amber-200 bg-amber-50',
  danger: 'border-red-200 bg-red-50',
}

// The huong dan: cac muc co tieu de va gach dau dong
function GuideBlock({ block }) {
  const danger = block.tone === 'danger'
  return (
    <div className={`rounded-lg border p-3 text-ink-800 ${GUIDE_TONES[block.tone] || GUIDE_TONES.info}`}>
      <p className={`flex items-start gap-1.5 text-sm font-bold ${danger ? 'text-red-800' : 'text-ink-900'}`}>
        {danger && <Siren className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
        {block.title}
      </p>
      {block.sections?.map((section, i) => (
        <div key={i} className="mt-2">
          {section.title && (
            <p
              className={`flex items-center gap-1 text-xs font-bold ${
                section.tone === 'warning' ? 'text-red-700' : 'text-brand-700'
              }`}
            >
              {section.tone === 'warning' && <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
              {section.title}
            </p>
          )}
          <ul className="mt-1 list-disc space-y-1 pl-4 text-[13px] leading-snug">
            {section.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
      {block.note && <p className="mt-2.5 text-[11px] italic leading-snug text-ink-600">{block.note}</p>}
    </div>
  )
}

export default function ChatBlocks({ blocks = [], onAction }) {
  if (!blocks.length) return null

  return (
    <div className="space-y-2">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'guide':
            return <GuideBlock key={index} block={block} />

          case 'articles':
            return (
              <div key={index} className="space-y-1.5">
                <p className="text-xs font-medium text-ink-600">Bài viết liên quan</p>
                {block.items?.map((item) => (
                  <Link
                    key={item.id}
                    to={`${ROUTES.news}/${item.id}`}
                    className="flex items-center gap-2.5 rounded-lg border border-ink-100 bg-white p-2 transition hover:border-brand-300"
                  >
                    <img src={item.image} alt="" loading="lazy" className="h-11 w-14 shrink-0 rounded-md object-cover" />
                    <span className="line-clamp-2 text-xs font-medium text-ink-800">{item.title}</span>
                  </Link>
                ))}
              </div>
            )

          case 'call':
            return (
              <a
                key={index}
                href={`tel:${String(block.phone).replace(/\s/g, '')}`}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {block.label}
              </a>
            )

          case 'quick':
            return (
              <div key={index} className="flex flex-wrap gap-1.5 pt-1">
                {block.items?.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onAction?.(undefined, item)}
                    className="rounded-full border border-brand-300 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 transition hover:bg-brand-100"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )

          case 'slots':
            return (
              <div key={index} className="rounded-lg bg-white p-2.5 text-ink-800 shadow-sm">
                {block.label && (
                  <p className="mb-2 text-xs font-medium text-ink-600">{block.label}</p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {block.items?.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      disabled={item.disabled}
                      onClick={() =>
                        onAction?.(
                          {
                            name: block.action || 'select_slot',
                            // Giu thong tin cac buoc truoc (dich vu, thu cung, ngay) do server gui kem
                            payload: { ...(block.payload || {}), value: item.value },
                          },
                          item.label
                        )
                      }
                      className="rounded-md border border-ink-300 px-2.5 py-1 text-xs font-medium transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through"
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
                {block.label && <p className="text-xs font-medium text-ink-600">{block.label}</p>}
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
                      <p className="truncate text-xs font-medium text-ink-800">{item.name}</p>
                      <p className="text-xs font-bold text-brand-600">{formatPrice(item.price)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )

          case 'service':
            return (
              <div key={index} className="rounded-lg bg-white p-3 shadow-sm">
                <p className="text-sm font-bold text-ink-900">{block.name}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-ink-500">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {formatDuration(block.duration)}
                </p>
                {block.priceTiers?.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[11px] text-ink-600">
                    {block.priceTiers.map((tier, i) => (
                      <li key={i} className="flex justify-between">
                        <span>{tier.label}</span>
                        <span className="font-semibold text-ink-800">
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
                <p className="text-sm font-bold text-ink-900">{block.title}</p>
                <dl className="mt-1.5 space-y-0.5 text-xs text-ink-600">
                  {block.summary?.serviceName && (
                    <div>
                      <dt className="inline font-medium">Dịch vụ: </dt>
                      <dd className="inline">{block.summary.serviceName}</dd>
                    </div>
                  )}
                  {block.summary?.petName && (
                    <div>
                      <dt className="inline font-medium">Thú cưng: </dt>
                      <dd className="inline">{block.summary.petName}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="inline font-medium">Thời gian: </dt>
                    <dd className="inline">
                      {block.summary?.time} - {block.summary?.dateLabel || block.summary?.date}
                    </dd>
                  </div>
                  {block.summary?.price != null && (
                    <div>
                      <dt className="inline font-medium">Giá dự kiến: </dt>
                      <dd className="inline font-bold text-brand-600">
                        {formatPrice(block.summary.price)}
                      </dd>
                    </div>
                  )}
                </dl>
                <div className="mt-3 flex gap-2">
                  {block.actions?.map((action) => (
                    <Button
                      key={action.name}
                      size="sm"
                      variant={action.name === 'confirm_appointment' ? 'primary' : 'outline'}
                      onClick={() =>
                        onAction?.(
                          // Gui lai toan bo thong tin de server tao lich that
                          { name: action.name, payload: { ...(block.summary || {}) } },
                          action.label
                        )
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
                  {[block.details?.serviceName, block.details?.petName].filter(Boolean).join(' · ')}
                </p>
                <p className="text-xs text-emerald-700">
                  {block.details?.time} - {block.details?.date}
                  {block.details?.price != null && ` · ${formatPrice(block.details.price)}`}
                </p>
                <Link to={ROUTES.appointments} className="mt-2 inline-block">
                  <Button size="sm" variant="outline">
                    Xem lịch hẹn
                  </Button>
                </Link>
              </div>
            )

          case 'link':
            return (
              <Link key={index} to={block.to} className="inline-block">
                <Button size="sm" variant="outline">
                  {block.label}
                </Button>
              </Link>
            )

          default:
            return null
        }
      })}
    </div>
  )
}
