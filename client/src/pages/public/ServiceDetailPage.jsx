import { Helmet } from 'react-helmet-async'
import { useParams, Link } from 'react-router-dom'
import { Clock, CalendarPlus, Info } from 'lucide-react'
import ListState from '../../components/ui/ListState'
import Button from '../../components/ui/Button'
import Breadcrumb from '../../components/ui/Breadcrumb'
import { useFetch } from '../../hooks/useFetch'
import { getService } from '../../api/services.api'
import { formatPrice, formatDuration } from '../../utils/format'
import { tierLabel } from '../../utils/pricing'
import { SERVICE_TYPE_LABELS, ROUTES } from '../../utils/constants'

export default function ServiceDetailPage() {
  const { id } = useParams()
  const { data: service, loading, error, reload } = useFetch(() => getService(id), [id])

  return (
    <>
      <Helmet>
        <title>{service ? `${service.name} - PawCare` : 'Chi tiết dịch vụ - PawCare'}</title>
      </Helmet>

      <div className="container-page py-6 md:py-10">
        <Breadcrumb
          className="mb-6"
          items={[
            { label: 'Trang chủ', to: ROUTES.home },
            { label: 'Dịch vụ', to: ROUTES.services },
            { label: service?.name || 'Chi tiết' },
          ]}
        />

        <ListState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && !service}
          onRetry={reload}
          title="Không tìm thấy dịch vụ"
        >
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl bg-neutral-100">
              <img
                src={service.image}
                alt={service.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <span className="inline-block rounded-full bg-secondary-50 px-3 py-1 text-xs font-medium text-secondary-700">
                {SERVICE_TYPE_LABELS[service.type]}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-neutral-900 md:text-3xl">
                {service.name}
              </h1>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-neutral-600">
                <Clock className="h-4 w-4" aria-hidden="true" />
                Thời lượng: {formatDuration(service.duration)}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-neutral-700 md:text-base">
                {service.description}
              </p>

              <h2 className="mt-7 text-lg font-bold text-neutral-900">Bảng giá</h2>
              <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-semibold">
                        Cân nặng
                      </th>
                      <th scope="col" className="px-4 py-2.5 font-semibold">
                        Giá
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {service.priceTiers.map((tier, index) => (
                      <tr key={index}>
                        <td className="px-4 py-2.5 text-neutral-700">{tierLabel(tier)}</td>
                        <td className="px-4 py-2.5 font-semibold text-primary-600">
                          {formatPrice(tier.price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Giá có thể thay đổi theo giống, tình trạng lông và độ dài của thú cưng. Vui lòng
                liên hệ PawCare để được tư vấn chính xác.
              </p>

              <Link to={`${ROUTES.booking}?serviceId=${service.id}`} className="mt-6 block">
                <Button size="lg" className="w-full sm:w-auto">
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  Đặt lịch dịch vụ này
                </Button>
              </Link>
            </div>
          </div>
        </ListState>
      </div>
    </>
  )
}
