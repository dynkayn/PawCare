import ServiceCard from '../services/ServiceCard'
import ListState from '../ui/ListState'
import { useFetch } from '../../hooks/useFetch'
import { getServices } from '../../api/services.api'

export default function StepService({ selectedId, onSelect }) {
  const { data, loading, error, reload } = useFetch(() => getServices({ pageSize: 50 }), [])

  return (
    <div>
      <h2 className="text-lg font-bold text-neutral-900">Chọn dịch vụ</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Chọn dịch vụ bạn muốn sử dụng cho bé cưng.
      </p>

      <div className="mt-5">
        <ListState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && data?.items?.length === 0}
          onRetry={reload}
          title="Chưa có dịch vụ nào"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data?.items?.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => onSelect(service)}
                className={`text-left transition ${
                  selectedId === service.id ? 'scale-[1.02]' : ''
                }`}
              >
                <div
                  className={`rounded-xl ring-offset-2 transition ${
                    selectedId === service.id
                      ? 'ring-2 ring-primary-500'
                      : 'hover:ring-2 hover:ring-neutral-200'
                  }`}
                >
                  <ServiceCard service={service} />
                </div>
              </button>
            ))}
          </div>
        </ListState>
      </div>
    </div>
  )
}
