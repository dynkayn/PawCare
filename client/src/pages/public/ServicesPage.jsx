import { Helmet } from 'react-helmet-async'
import { useSearchParams } from 'react-router-dom'
import ServiceCard from '../../components/services/ServiceCard'
import PageHeader from '../../components/common/PageHeader'
import ListState from '../../components/ui/ListState'
import Reveal from '../../components/ui/Reveal'
import ComboPricing from '../../components/home/ComboPricing'
import RegisterService from '../../components/home/RegisterService'
import { useFetch } from '../../hooks/useFetch'
import { getServices } from '../../api/services.api'
import { ROUTES, SERVICE_TYPES, SERVICE_TYPE_LABELS } from '../../utils/constants'

export default function ServicesPage() {
  const [params, setParams] = useSearchParams()
  // Doc loai dich vu truc tiep tu URL de menu "Dich vu" o header luon dung
  const type = params.get('type') || 'all'
  const typeLabel = SERVICE_TYPE_LABELS[type]
  const { data, loading, error, reload } = useFetch(
    () => getServices({ type, pageSize: 50 }),
    [type]
  )

  function handleType(value) {
    setParams(value === 'all' ? {} : { type: value }, { state: { keepScroll: true } })
  }

  return (
    <>
      <Helmet>
        <title>{typeLabel ? `${typeLabel} - PawCare` : 'Dịch vụ chăm sóc thú cưng - PawCare'}</title>
        <meta
          name="description"
          content="Danh sách dịch vụ Spa và Grooming, Khám sức khỏe, Tiêm phòng, Lưu trú cho thú cưng tại PawCare."
        />
      </Helmet>

      <PageHeader
        title={typeLabel || 'Dịch vụ'}
        crumbs={
          typeLabel
            ? [{ label: 'Dịch vụ', to: ROUTES.services }, { label: typeLabel }]
            : [{ label: 'Dịch vụ' }]
        }
      />

      <div className="container-page pb-16">
        <div className="mb-10 flex justify-start gap-2 overflow-x-auto pb-1 hide-scrollbar md:justify-center">
          {[{ value: 'all', label: 'Tất cả' }, ...SERVICE_TYPES].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => handleType(item.value)}
              aria-pressed={type === item.value}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold uppercase transition ${
                type === item.value
                  ? 'bg-sand-300 text-forest-800'
                  : 'border border-dashed border-sand-500 text-ink-700 hover:bg-sand-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <h2 className="sr-only">Danh sách dịch vụ</h2>
        {/* Giu cho khi dang tai de phan ben duoi khong bi day xuong */}
        <div className={loading ? 'min-h-screen' : ''}>
          <ListState
            loading={loading}
            error={error}
            isEmpty={!loading && !error && data?.items?.length === 0}
            onRetry={reload}
            title="Chưa có dịch vụ nào"
            description="Hiện chưa có dịch vụ nào thuộc loại bạn đang chọn."
          >
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {data?.items?.map((service, i) => (
                <Reveal key={service.id} delay={(i % 3) * 70}>
                  <ServiceCard service={service} />
                </Reveal>
              ))}
            </div>
          </ListState>
        </div>
      </div>

      <div className="border-t border-sand-200">
        <ComboPricing />
      </div>
      <RegisterService />
    </>
  )
}
