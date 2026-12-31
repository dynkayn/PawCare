import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { CalendarDays, Scissors, PawPrint, XCircle, RefreshCw, Clock } from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import ListState from '../../components/ui/ListState'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import RescheduleModal from '../../components/booking/RescheduleModal'
import { useFetch } from '../../hooks/useFetch'
import { getMyAppointments, cancelAppointment } from '../../api/appointments.api'
import { getServices } from '../../api/services.api'
import { getMyPets } from '../../api/pets.api'
import { APPOINTMENT_STATUS, CANCEL_WINDOW_HOURS, ROUTES } from '../../utils/constants'
import { formatDateTime, formatPrice, formatDuration, hoursUntil } from '../../utils/format'

const TABS = [
  { value: 'upcoming', label: 'Sắp tới' },
  { value: 'completed', label: 'Đã hoàn thành' },
  { value: 'cancelled', label: 'Đã hủy' },
]

export default function MyAppointmentsPage() {
  const [tab, setTab] = useState('upcoming')
  const [cancelling, setCancelling] = useState(null)
  const [rescheduling, setRescheduling] = useState(null)
  const [cancelLoading, setCancelLoading] = useState(false)

  const [fetchedAt, setFetchedAt] = useState(() => Date.now())
  const { data, loading, error, reload } = useFetch(async () => {
    const result = await getMyAppointments({ pageSize: 100 })
    setFetchedAt(Date.now())
    return result
  }, [])
  const { data: services } = useFetch(() => getServices({ pageSize: 50 }), [])
  const { data: pets } = useFetch(() => getMyPets(), [])

  const all = data?.items || []
  // Moc thoi gian de chia tab "Sap toi", cap nhat lai moi lan tai danh sach
  const now = fetchedAt
  const filtered = all.filter((item) => {
    const start = new Date(item.startTime).getTime()
    if (tab === 'upcoming') {
      return start >= now && item.status !== 'cancelled' && item.status !== 'completed'
    }
    if (tab === 'completed') return item.status === 'completed'
    return item.status === 'cancelled'
  })

  function serviceOf(id) {
    return services?.items?.find((s) => s.id === id)
  }

  function petOf(id) {
    return pets?.find((p) => p.id === id)
  }

  async function handleCancel() {
    setCancelLoading(true)
    try {
      await cancelAppointment(cancelling.id)
      toast.success('Đã hủy lịch hẹn')
      setCancelling(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCancelLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Lịch hẹn của tôi - PawCare</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <h1 className="text-2xl font-extrabold text-ink-900 md:text-3xl">Lịch hẹn của tôi</h1>
        <p className="mt-1.5 text-sm text-ink-600">
          Theo dõi, hủy hoặc đổi lịch các cuộc hẹn tại PawCare.
        </p>

        <div className="mt-6">
          <Tabs
            tabs={TABS.map((t) => ({
              ...t,
              count: all.filter((item) => {
                const start = new Date(item.startTime).getTime()
                if (t.value === 'upcoming') {
                  return start >= now && item.status !== 'cancelled' && item.status !== 'completed'
                }
                if (t.value === 'completed') return item.status === 'completed'
                return item.status === 'cancelled'
              }).length,
            }))}
            active={tab}
            onChange={setTab}
          />
        </div>

        <div className="mt-6">
          <ListState
            loading={loading}
            error={error}
            isEmpty={!loading && !error && filtered.length === 0}
            onRetry={reload}
            title="Không có lịch hẹn nào"
            description={
              tab === 'upcoming'
                ? 'Bạn chưa có lịch hẹn nào sắp tới. Hãy đặt lịch ngay nhé!'
                : 'Chưa có lịch hẹn nào trong mục này.'
            }
            action={
              tab === 'upcoming' ? { label: 'Đặt lịch ngay', to: ROUTES.booking } : undefined
            }
          >
            <div className="space-y-4">
              {filtered.map((item) => {
                const service = serviceOf(item.serviceId)
                const pet = petOf(item.petId)
                const canCancel =
                  item.status !== 'cancelled' &&
                  item.status !== 'completed' &&
                  hoursUntil(item.startTime) >= CANCEL_WINDOW_HOURS
                const statusInfo = APPOINTMENT_STATUS[item.status] || APPOINTMENT_STATUS.pending

                return (
                  <article key={item.id} className="card p-4 md:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="flex items-center gap-2 text-base font-bold text-ink-900">
                          <Scissors className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                          {service?.name || 'Dịch vụ'}
                        </h2>
                        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-600">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatDateTime(item.startTime)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <PawPrint className="h-3.5 w-3.5" aria-hidden="true" />
                            {pet?.name || 'Thú cưng'}
                          </span>
                          {service && (
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {formatDuration(service.duration)}
                            </span>
                          )}
                        </p>
                      </div>
                      <Badge color={statusInfo.color}>{statusInfo.label}</Badge>
                    </div>

                    {item.note && (
                      <p className="mt-3 rounded-lg bg-ink-50 p-2.5 text-xs text-ink-600">
                        Ghi chú: {item.note}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink-100 pt-4">
                      <span className="text-base font-bold text-brand-600">
                        {formatPrice(item.totalPrice)}
                      </span>
                      <div className="ml-auto flex gap-2">
                        {item.status === 'pending' || item.status === 'confirmed' ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setRescheduling(item)}
                              disabled={!canCancel}
                              aria-label="Đổi lịch hẹn"
                            >
                              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                              Đổi lịch
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => setCancelling(item)}
                              disabled={!canCancel}
                              aria-label="Hủy lịch hẹn"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Hủy
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </div>
                    {!canCancel && (item.status === 'pending' || item.status === 'confirmed') && (
                      <p className="mt-2 text-xs text-amber-600">
                        Chỉ hủy hoặc đổi lịch được khi còn trên 2 giờ trước giờ hẹn.
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
          </ListState>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
        onConfirm={handleCancel}
        loading={cancelLoading}
        danger
        title="Hủy lịch hẹn"
        confirmText="Hủy lịch"
        message="Bạn có chắc muốn hủy lịch hẹn này không?"
      />

      <RescheduleModal
        appointment={rescheduling}
        onClose={() => setRescheduling(null)}
        onDone={() => reload()}
      />
    </>
  )
}