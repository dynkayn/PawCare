import { Helmet } from 'react-helmet-async'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ServiceCard from '../../components/services/ServiceCard'
import SectionHeading from '../../components/ui/SectionHeading'
import ListState from '../../components/ui/ListState'
import { useFetch } from '../../hooks/useFetch'
import { getServices } from '../../api/services.api'
import { SERVICE_TYPES } from '../../utils/constants'

export default function ServicesPage() {
  const [params, setParams] = useSearchParams()
  const [type, setType] = useState(params.get('type') || 'all')
  const { data, loading, error, reload } = useFetch(
    () => getServices({ type, pageSize: 50 }),
    [type]
  )

  function handleType(value) {
    setType(value)
    setParams(value === 'all' ? {} : { type: value })
  }

  return (
    <>
      <Helmet>
        <title>Dịch vụ chăm sóc thú cưng - PawCare</title>
        <meta
          name="description"
          content="Danh sách dịch vụ Spa và Grooming, Khám sức khỏe, Tiêm phòng, Lưu trú cho thú cưng tại PawCare."
        />
      </Helmet>

      <div className="relative overflow-hidden border-b border-ink-200 bg-ink-50">
        <div className="mesh-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative py-10 md:py-14">
          <SectionHeading
            eyebrow="Dịch vụ"
            title="Dịch vụ chăm sóc thú cưng"
            subtitle="Chọn dịch vụ phù hợp để đặt lịch cho bé cưng của bạn"
            tone="mint"
          />
          <div className="flex flex-wrap gap-2">
            {[{ value: 'all', label: 'Tất cả' }, ...SERVICE_TYPES].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => handleType(item.value)}
                aria-pressed={type === item.value}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                  type === item.value
                    ? 'bg-gradient-to-r from-brand-500 to-coral-500 text-white shadow-glow'
                    : 'bg-white text-ink-700 ring-1 ring-ink-200 hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-page py-10 md:py-14">
        <ListState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && data?.items?.length === 0}
          onRetry={reload}
          title="Chưa có dịch vụ nào"
          description="Hiện chưa có dịch vụ nào thuộc loại bạn đang chọn."
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data?.items?.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </ListState>
      </div>
    </>
  )
}
