import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { LayoutGrid, List, Download, CheckCircle2, XCircle, Eye } from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Table from '../../components/ui/Table'
import Pagination from '../../components/ui/Pagination'
import Drawer from '../../components/ui/Drawer'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useFetch } from '../../hooks/useFetch'
import { useDebounce } from '../../hooks/useDebounce'
import {
  getAppointments,
  updateAppointmentStatus,
} from '../../api/appointments.api'
import { getServices } from '../../api/services.api'
import { APPOINTMENT_STATUS, ADMIN_PAGE_SIZE } from '../../utils/constants'
import { formatDateTime, formatPrice } from '../../utils/format'
import { fetchAllPages, downloadCsv } from '../../utils/exportCsv'

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'pending', label: 'Chờ xử lý' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'cancelled', label: 'Đã hủy' },
]

export default function AdminAppointmentsPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [serviceId, setServiceId] = useState('all')
  const [page, setPage] = useState(1)
  const [view, setView] = useState('list')
  const [detail, setDetail] = useState(null)
  const [confirmComplete, setConfirmComplete] = useState(null)
  const [busy, setBusy] = useState(false)
  const [exporting, setExporting] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  const { data: services } = useFetch(() => getServices({ pageSize: 50 }), [])

  const { data, loading, error, reload } = useFetch(
    () =>
      getAppointments({
        status,
        serviceId: serviceId === 'all' ? undefined : serviceId,
        search: debouncedSearch,
        page,
        pageSize: ADMIN_PAGE_SIZE,
      }),
    [status, serviceId, debouncedSearch, page]
  )

  const rows = data?.items || []
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0

  async function changeStatus(row, nextStatus) {
    if (nextStatus === 'completed') {
      setConfirmComplete(row)
      return
    }
    setBusy(true)
    try {
      await updateAppointmentStatus(row.id, { status: nextStatus })
      toast.success('Đã cập nhật trạng thái lịch hẹn')
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function confirmCompleteAction() {
    setBusy(true)
    try {
      await updateAppointmentStatus(confirmComplete.id, { status: 'completed' })
      toast.success('Đã hoàn thành lịch hẹn và ghi nhận thanh toán')
      setConfirmComplete(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  // Xuat tat ca lich hen theo bo loc dang chon, khong chi trang dang xem
  async function exportCsv() {
    setExporting(true)
    try {
      const all = await fetchAllPages(getAppointments, {
        status,
        serviceId: serviceId === 'all' ? undefined : serviceId,
        search: debouncedSearch,
      })
      if (!all.length) {
        toast.error('Không có dữ liệu để xuất')
        return
      }
      downloadCsv(
        'pawcare-lich-hen.csv',
        ['Mã', 'Khách hàng', 'Thú cưng', 'Dịch vụ', 'Thời gian', 'Giá', 'Trạng thái'],
        all.map((r) => [
          r.id,
          r.customerName,
          r.petName,
          r.serviceName,
          formatDateTime(r.startTime),
          r.totalPrice,
          APPOINTMENT_STATUS[r.status]?.label || r.status,
        ])
      )
      toast.success(`Đã xuất ${all.length} lịch hẹn ra file CSV`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setExporting(false)
    }
  }

  const columns = [
    {
      key: 'id',
      title: 'Mã',
      render: (r) => <span className="font-mono text-xs text-ink-500">{r.id}</span>,
    },
    { key: 'customerName', title: 'Khách hàng' },
    { key: 'petName', title: 'Thú cưng' },
    { key: 'serviceName', title: 'Dịch vụ' },
    { key: 'startTime', title: 'Thời gian', render: (r) => formatDateTime(r.startTime) },
    {
      key: 'totalPrice',
      title: 'Giá',
      render: (r) => <span className="font-semibold text-brand-600">{formatPrice(r.totalPrice)}</span>,
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (r) => {
        const info = APPOINTMENT_STATUS[r.status] || APPOINTMENT_STATUS.pending
        return <Badge color={info.color}>{info.label}</Badge>
      },
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => setDetail(r)} aria-label="Xem chi tiết">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          {r.status === 'pending' && (
            <Button size="sm" variant="outline" onClick={() => changeStatus(r, 'confirmed')}>
              Xác nhận
            </Button>
          )}
          {r.status === 'confirmed' && (
            <Button size="sm" variant="secondary" onClick={() => changeStatus(r, 'completed')}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Hoàn thành
            </Button>
          )}
          {(r.status === 'pending' || r.status === 'confirmed') && (
            <Button size="sm" variant="danger" onClick={() => changeStatus(r, 'cancelled')} aria-label="Hủy lịch hẹn">
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Quản lý lịch hẹn - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Quản lý lịch hẹn</h1>
        <div className="ml-auto flex gap-2">
          <div className="flex rounded-lg border border-ink-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="Chế độ danh sách"
              className={`rounded-md p-1.5 transition ${
                view === 'list' ? 'bg-brand-500 text-white' : 'text-ink-500'
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Chế độ lịch tuần"
              className={`rounded-md p-1.5 transition ${
                view === 'grid' ? 'bg-brand-500 text-white' : 'text-ink-500'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <Button size="sm" variant="outline" onClick={exportCsv} loading={exporting}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Xuất CSV
          </Button>
        </div>
      </div>

      <div className="card mt-5 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            type="search"
            placeholder="Tìm mã, tên khách, tên bé..."
            aria-label="Tìm kiếm lịch hẹn"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            containerClassName="relative"
          />
          <Select
            options={STATUS_OPTIONS}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
            aria-label="Lọc trạng thái"
          />
          <Select
            options={[
              { value: 'all', label: 'Tất cả dịch vụ' },
              ...(services?.items || []).map((s) => ({ value: s.id, label: s.name })),
            ]}
            value={serviceId}
            onChange={(e) => {
              setServiceId(e.target.value)
              setPage(1)
            }}
            aria-label="Lọc dịch vụ"
          />
        </div>
      </div>

      <div className="card mt-4 p-4 md:p-5">
        {error ? (
          <div className="py-10 text-center text-sm text-red-600">{error}</div>
        ) : view === 'list' ? (
          <Table
            columns={columns}
            rows={rows}
            loading={loading}
            emptyMessage="Không có lịch hẹn nào phù hợp"
            renderCard={(r) => {
              const info = APPOINTMENT_STATUS[r.status] || APPOINTMENT_STATUS.pending
              return (
                <div key={r.id} className="rounded-xl border border-ink-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-ink-900">{r.serviceName}</p>
                      <p className="text-xs text-ink-500">{r.customerName}</p>
                    </div>
                    <Badge color={info.color}>{info.label}</Badge>
                  </div>
                  <p className="mt-2 text-xs text-ink-600">
                    {r.petName} · {formatDateTime(r.startTime)} ·{' '}
                    <span className="font-bold text-brand-600">{formatPrice(r.totalPrice)}</span>
                  </p>
                  <div className="mt-3 flex gap-1.5">
                    {r.status === 'pending' && (
                      <Button size="sm" variant="outline" onClick={() => changeStatus(r, 'confirmed')}>
                        Xác nhận
                      </Button>
                    )}
                    {r.status === 'confirmed' && (
                      <Button size="sm" variant="secondary" onClick={() => changeStatus(r, 'completed')}>
                        Hoàn thành
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => setDetail(r)}>
                      Chi tiết
                    </Button>
                  </div>
                </div>
              )
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-ink-200 text-xs uppercase text-ink-500">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">Giờ</th>
                  {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day) => (
                    <th key={day} scope="col" className="px-3 py-2 font-semibold">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {Array.from({ length: 10 }, (_, i) => {
                  const hour = `${String(8 + i).padStart(2, '0')}:00`
                  return (
                    <tr key={hour}>
                      <td className="px-3 py-2 text-xs font-medium text-ink-500">{hour}</td>
                      {Array.from({ length: 7 }, (_, d) => {
                        const row = rows[d]
                        return (
                          <td key={d} className="px-2 py-1.5">
                            {row ? (
                              <button
                                type="button"
                                onClick={() => setDetail(row)}
                                className="w-full rounded-md bg-brand-50 px-2 py-1.5 text-left text-[11px] text-brand-800 transition hover:bg-brand-100"
                              >
                                <span className="block font-semibold">{row.petName}</span>
                                <span className="block truncate">{row.serviceName}</span>
                              </button>
                            ) : null}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          className="mt-5"
          page={page}
          totalPages={totalPages}
          onChange={setPage}
        />
      </div>

      <Drawer
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title="Chi tiết lịch hẹn"
        footer={
          detail &&
          (detail.status === 'pending' || detail.status === 'confirmed') && (
            <div className="flex gap-2">
              <Button
                className="flex-1"
                variant="secondary"
                onClick={() => changeStatus(detail, 'completed')}
              >
                Hoàn thành
              </Button>
              <Button
                className="flex-1"
                variant="danger"
                onClick={() => changeStatus(detail, 'cancelled')}
              >
                Hủy lịch
              </Button>
            </div>
          )
        }
      >
        {detail && (
          <dl className="space-y-3 text-sm">
            {[
              ['Mã lịch hẹn', detail.id],
              ['Khách hàng', detail.customerName],
              ['Số điện thoại', detail.customerPhone || '-'],
              ['Thú cưng', detail.petName],
              ['Dịch vụ', detail.serviceName],
              ['Thời gian', formatDateTime(detail.startTime)],
              ['Giá', formatPrice(detail.totalPrice)],
              ['Ghi chú', detail.note || 'Không có'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-ink-100 pb-2">
                <dt className="shrink-0 text-ink-500">{label}</dt>
                <dd className="text-right font-medium text-ink-900">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(confirmComplete)}
        onClose={() => setConfirmComplete(null)}
        onConfirm={confirmCompleteAction}
        loading={busy}
        title="Xác nhận hoàn thành"
        confirmText="Đã thu tiền"
        message="Xác nhận lịch hẹn đã hoàn thành và đã thu tiền khách hàng?"
      />
    </>
  )
}