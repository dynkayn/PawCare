import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { CalendarPlus, CalendarSearch, Check, Clock, Info, Phone, PawPrint, Users } from 'lucide-react'
import ListState from '../../components/ui/ListState'
import PageHeader from '../../components/common/PageHeader'
import ServiceCard from '../../components/services/ServiceCard'
import ServiceAvailability from '../../components/services/ServiceAvailability'
import { PawHeading } from '../../components/home/PawHeading'
import { useFetch } from '../../hooks/useFetch'
import { getService, getServices } from '../../api/services.api'
import { useSettings } from '../../context/SettingsContext'
import { formatPrice, formatDuration } from '../../utils/format'
import { tierLabel } from '../../utils/pricing'
import { SERVICE_TYPE_LABELS, ROUTES } from '../../utils/constants'

const STEPS = [
  'Ghi nhận tình trạng của bé, chụp hình trước khi làm',
  'Thực hiện dịch vụ theo đúng quy trình, dụng cụ sạch sẽ',
  'Chụp hình sau khi làm, trao đổi với ba mẹ khi đón bé',
]

// Uu tien dich vu cung loai, thieu thi them loai khac cho du 3 the
function RelatedServices({ service }) {
  const { data } = useFetch(() => getServices({ pageSize: 50 }), [])
  const others = (data?.items || []).filter((s) => s.id !== service.id)
  const items = [
    ...others.filter((s) => s.type === service.type),
    ...others.filter((s) => s.type !== service.type),
  ].slice(0, 3)
  if (items.length === 0) return null

  return (
    <section className="mt-20">
      <PawHeading title="Dịch vụ khác" />
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
    </section>
  )
}

// Anh chinh + cac anh phu bam de xem
function ServiceGallery({ service }) {
  const images = [service.image, ...(service.gallery || [])].filter(Boolean)
  const [active, setActive] = useState(0)

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border-4 border-sand-300 bg-sand-100">
        <img src={images[active]} alt={service.name} className="aspect-[4/3] w-full object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2.5">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Xem ảnh ${i + 1}`}
              aria-pressed={i === active}
              className={`overflow-hidden rounded-xl border-2 transition ${
                i === active ? 'border-forest-700' : 'border-sand-300 hover:border-forest-300'
              }`}
            >
              <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function showSchedule() {
  document.getElementById('lich-trong')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function ServiceDetailPage() {
  const { id } = useParams()
  // ?lich=1 (link tu chatbot): cuon thang toi lich trong
  const wantsSchedule = useSearchParams()[0].get('lich') === '1'
  const { settings } = useSettings()
  const { data: service, loading, error, reload } = useFetch(() => getService(id), [id])
  const loadedId = service?.id
  useEffect(() => {
    if (loadedId && wantsSchedule) showSchedule()
  }, [loadedId, wantsSchedule])
  const typeLabel = service ? SERVICE_TYPE_LABELS[service.type] : ''

  return (
    <>
      <Helmet>
        <title>{service ? `${service.name} - PawCare` : 'Chi tiết dịch vụ - PawCare'}</title>
      </Helmet>

      <PageHeader
        title={service?.name || 'Chi tiết dịch vụ'}
        crumbs={[
          { label: 'Dịch vụ', to: ROUTES.services },
          ...(service ? [{ label: typeLabel, to: `${ROUTES.services}?type=${service.type}` }] : []),
          { label: service?.name || 'Chi tiết' },
        ]}
      />

      <div className="container-page pb-20">
        <ListState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && !service}
          onRetry={reload}
          title="Không tìm thấy dịch vụ"
        >
          {service && (
            <>
              <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:grid-rows-[auto_1fr]">
                <ServiceGallery key={service.id} service={service} />

                {/* Dien thoai: gia va mo ta dung truoc quy trinh */}
                <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-forest-700 px-3 py-1 text-xs font-bold uppercase text-white">
                      {typeLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-sand-500 px-3 py-1 text-xs font-semibold text-ink-700">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDuration(service.duration)}
                    </span>
                  </div>
                  <p className="mt-5 leading-relaxed text-ink-800">{service.description}</p>

                  {service.suitableFor && (
                    <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-sand-100 p-4 text-sm text-ink-800">
                      <Users className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" aria-hidden="true" />
                      <span>
                        <strong className="text-forest-800">Phù hợp với: </strong>
                        {service.suitableFor}
                      </span>
                    </p>
                  )}

                  {service.includes?.length > 0 && (
                    <section>
                      <h2 className="mt-7 font-display text-lg font-extrabold uppercase text-forest-700">Dịch vụ bao gồm</h2>
                      <ul className="mt-3 space-y-2 text-sm text-ink-800">
                        {service.includes.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" aria-hidden="true" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <h2 className="mt-8 font-display text-lg font-extrabold uppercase text-forest-700">Bảng giá theo cân nặng</h2>
                  <div className="mt-3 overflow-hidden rounded-2xl border-2 border-forest-700 bg-white">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-sand-300 text-xs uppercase text-forest-800">
                        <tr>
                          <th scope="col" className="px-5 py-3 font-bold">Cân nặng</th>
                          <th scope="col" className="px-5 py-3 text-right font-bold">Giá</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sand-200">
                        {service.priceTiers.map((tier, index) => (
                          <tr key={index}>
                            <td className="px-5 py-3 text-ink-700">{tierLabel(tier)}</td>
                            <td className="px-5 py-3 text-right font-display font-extrabold text-forest-700">
                              {formatPrice(tier.price)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 flex items-start gap-2 text-xs text-ink-500">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    Giá có thể thay đổi theo giống, tình trạng lông của bé. Nhân viên sẽ báo giá chính xác khi tiếp nhận.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      to={`${ROUTES.booking}?serviceId=${service.id}`}
                      className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-forest-800"
                    >
                      <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                      Đặt lịch dịch vụ này
                    </Link>
                    <button
                      type="button"
                      onClick={showSchedule}
                      className="inline-flex items-center gap-2 rounded-full border-2 border-forest-700 px-6 py-2.5 text-sm font-bold text-forest-700 transition hover:bg-forest-700 hover:text-white"
                    >
                      <CalendarSearch className="h-4 w-4" aria-hidden="true" />
                      Xem lịch trống
                    </button>
                    <a
                      href={`tel:${String(settings.phone || '').replace(/\s/g, '')}`}
                      className="inline-flex items-center gap-2 rounded-full border-2 border-forest-700 px-6 py-2.5 text-sm font-bold text-forest-700 transition hover:bg-forest-700 hover:text-white"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      Gọi tư vấn {settings.phone}
                    </a>
                  </div>

                  <div className="mt-8 rounded-3xl bg-sand-300 p-6">
                    <p className="font-display text-sm font-extrabold uppercase text-forest-800">Cam kết khi làm dịch vụ</p>
                    <ul className="mt-3 space-y-2.5 text-sm text-ink-800">
                      {STEPS.map((s) => (
                        <li key={s} className="flex items-start gap-2.5">
                          <PawPrint className="mt-0.5 h-4 w-4 shrink-0 fill-forest-700 text-forest-700" aria-hidden="true" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-8">
                  {service.steps?.length > 0 && (
                    <section>
                      <h2 className="font-display text-lg font-extrabold uppercase text-forest-700">Quy trình thực hiện</h2>
                      <ol className="mt-4 space-y-3">
                        {service.steps.map((step, i) => (
                          <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-ink-800">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-700 text-xs font-bold text-white" aria-hidden="true">
                              {i + 1}
                            </span>
                            <span className="pt-1">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </section>
                  )}

                  {service.notes?.length > 0 && (
                    <section className="rounded-3xl border-2 border-dashed border-sand-500 p-6">
                      <h2 className="font-display text-lg font-extrabold uppercase text-forest-700">Lưu ý trước khi đặt</h2>
                      <ul className="mt-3 space-y-2 text-sm text-ink-800">
                        {service.notes.map((note) => (
                          <li key={note} className="flex items-start gap-2.5">
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" aria-hidden="true" />
                            {note}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              </div>

              <ServiceAvailability key={`lich-${service.id}`} service={service} />

              <RelatedServices service={service} />
            </>
          )}
        </ListState>
      </div>
    </>
  )
}
