import { Helmet } from 'react-helmet-async'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ServiceCard from '../../components/services/ServiceCard'
import SectionTitle from '../../components/common/SectionTitle'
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

      <div className="border-b border-neutral-200 bg-white">
        <div className="container-page py-8 md:py-12">
          <SectionTitle
            title="Dịch vụ chăm sóc thú cưng"
            subtitle="Chọn dịch vụ phù hợp để đặt lịch cho bé cưng của bạn"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleType('all')}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                type === 'all'
                  ? 'bg-primary-500 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              Tất cả
            </button>
            {SERVICE_TYPES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => handleType(item.value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  type === item.value
                    ? 'bg-primary-500 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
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
