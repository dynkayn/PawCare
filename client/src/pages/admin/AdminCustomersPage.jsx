import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Eye, PawPrint, CalendarCheck, ShoppingBag, Mail, Phone } from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Input from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Pagination from '../../components/ui/Pagination'
import Drawer from '../../components/ui/Drawer'
import ResetPasswordForm from '../../components/admin/ResetPasswordForm'
import { useFetch } from '../../hooks/useFetch'
import { useDebounce } from '../../hooks/useDebounce'
import { useAuth } from '../../context/AuthContext'
import { getUsers, getUserDetail } from '../../api/settings.api'
import { ADMIN_PAGE_SIZE, APPOINTMENT_STATUS, ORDER_STATUS } from '../../utils/constants'
import { formatDate, formatDateTime, formatPrice } from '../../utils/format'

export default function AdminCustomersPage() {
  // Dat lai mat khau khach chi danh cho quan tri vien
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  const { data, loading, error } = useFetch(
    () => getUsers({ search: debouncedSearch, page, pageSize: ADMIN_PAGE_SIZE }),
    [debouncedSearch, page]
  )

  const rows = data?.items || []
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0

  async function openDetail(row) {
    setLoadingDetail(true)
    try {
      const result = await getUserDetail(row.id)
      setDetail(result)
    } finally {
      setLoadingDetail(false)
    }
  }

  const columns = [
    {
      key: 'name',
      title: 'Khách hàng',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink-900">{r.name}</p>
          <p className="text-xs text-ink-500">{r.email}</p>
        </div>
      ),
    },
    { key: 'phone', title: 'Điện thoại' },
    {
      key: 'petCount',
      title: 'Thú cưng',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5">
          <PawPrint className="h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
          {r.petCount}
        </span>
      ),
    },
    {
      key: 'appointmentCount',
      title: 'Lịch hẹn',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5">
          <CalendarCheck className="h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
          {r.appointmentCount}
        </span>
      ),
    },
    {
      key: 'orderCount',
      title: 'Đơn hàng',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5">
          <ShoppingBag className="h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
          {r.orderCount}
        </span>
      ),
    },
    {
      key: 'createdAt',
      title: 'Ngày đăng ký',
      render: (r) => formatDate(r.createdAt),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (r) => (
        <Button size="sm" variant="ghost" onClick={() => openDetail(r)} aria-label="Xem chi tiết">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Quản lý khách hàng - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Quản lý khách hàng</h1>
      </div>

      <div className="card mt-5 p-4">
        <Input
          type="search"
          placeholder="Tìm theo tên hoặc email..."
          aria-label="Tìm kiếm khách hàng"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>

      <div className="card mt-4 p-4 md:p-5">
        {error ? (
          <div className="py-10 text-center text-sm text-red-600">{error}</div>
        ) : (
          <Table
            columns={columns}
            rows={rows}
            loading={loading}
            emptyMessage="Không có khách hàng nào phù hợp"
            renderCard={(r) => (
              <div key={r.id} className="rounded-xl border border-ink-200 bg-white p-4">
                <p className="font-semibold text-ink-900">{r.name}</p>
                <p className="text-xs text-ink-500">{r.email}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Badge color="primary">{r.petCount} thú cưng</Badge>
                  <Badge color="info">{r.appointmentCount} lịch hẹn</Badge>
                  <Badge color="neutral">{r.orderCount} đơn hàng</Badge>
                </div>
                <Button className="mt-3" size="sm" variant="outline" onClick={() => openDetail(r)}>
                  Chi tiết
                </Button>
              </div>
            )}
          />
        )}

        <Pagination className="mt-5" page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Drawer
        open={Boolean(detail) || loadingDetail}
        onClose={() => setDetail(null)}
        title="Hồ sơ khách hàng"
      >
        {loadingDetail && (
          <p className="py-6 text-center text-sm text-ink-500">Đang tải hồ sơ...</p>
        )}
        {detail && !loadingDetail && (
          <div className="space-y-5 text-sm">
            <div className="rounded-xl bg-ink-50 p-4">
              <p className="text-base font-bold text-ink-900">{detail.name}</p>
              <p className="mt-1 flex items-center gap-2 text-ink-600">
                <Mail className="h-4 w-4" aria-hidden="true" />
                {detail.email}
              </p>
              <p className="mt-1 flex items-center gap-2 text-ink-600">
                <Phone className="h-4 w-4" aria-hidden="true" />
                {detail.phone}
              </p>
              <p className="mt-1 text-xs text-ink-500">
                Đăng ký ngày {formatDate(detail.createdAt)}
              </p>
            </div>

            {isAdmin && <ResetPasswordForm key={detail.id} customer={detail} />}

            <section>
              <h3 className="mb-2 font-semibold text-ink-900">
                Thú cưng ({detail.pets?.length || 0})
              </h3>
              {detail.pets?.length ? (
                <ul className="space-y-2">
                  {detail.pets.map((pet) => (
                    <li
                      key={pet.id}
                      className="flex items-center justify-between rounded-lg border border-ink-200 px-3 py-2"
                    >
                      <span className="font-medium text-ink-800">{pet.name}</span>
                      <span className="text-xs text-ink-500">
                        {pet.breed} · {pet.weight} kg
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-500">Chưa có thú cưng nào</p>
              )}
            </section>

            <section>
              <h3 className="mb-2 font-semibold text-ink-900">
                Lịch hẹn ({detail.appointments?.length || 0})
              </h3>
              {detail.appointments?.length ? (
                <ul className="space-y-2">
                  {detail.appointments.map((appt) => {
                    const info = APPOINTMENT_STATUS[appt.status] || APPOINTMENT_STATUS.pending
                    return (
                      <li
                        key={appt.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-ink-200 px-3 py-2"
                      >
                        <div>
                          <p className="font-medium text-ink-800">{appt.serviceName}</p>
                          <p className="text-xs text-ink-500">
                            {appt.petName} · {formatDateTime(appt.startTime)}
                          </p>
                        </div>
                        <Badge color={info.color}>{info.label}</Badge>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="text-xs text-ink-500">Chưa có lịch hẹn nào</p>
              )}
            </section>

            <section>
              <h3 className="mb-2 font-semibold text-ink-900">
                Đơn hàng ({detail.orders?.length || 0})
              </h3>
              {detail.orders?.length ? (
                <ul className="space-y-2">
                  {detail.orders.map((order) => {
                    const info = ORDER_STATUS[order.status] || ORDER_STATUS.pending
                    return (
                      <li
                        key={order.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-ink-200 px-3 py-2"
                      >
                        <div>
                          <p className="font-medium text-ink-800">
                            {formatPrice(order.totalPrice)}
                          </p>
                          <p className="text-xs text-ink-500">
                            {formatDateTime(order.createdAt)}
                          </p>
                        </div>
                        <Badge color={info.color}>{info.label}</Badge>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="text-xs text-ink-500">Chưa có đơn hàng nào</p>
              )}
            </section>
          </div>
        )}
      </Drawer>
    </>
  )
}
