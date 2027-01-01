import { useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import {
  LayoutGrid,
  List,
  Download,
  Check,
  CheckCircle2,
  XCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react'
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
import { useSettings } from '../../context/SettingsContext'
import { getAppointments, updateAppointmentStatus } from '../../api/appointments.api'
import { getServices } from '../../api/services.api'
import { APPOINTMENT_STATUS, ADMIN_PAGE_SIZE } from '../../utils/constants'
import { TZ, formatDate, formatDateTime, formatTime, formatPrice } from '../../utils/format'
import { fetchAllPages, downloadCsv } from '../../utils/exportCsv'

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'pending', label: 'Chờ xử lý' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'cancelled', label: 'Đã hủy' },
]

const SPECIES = { dog: 'Chó', cat: 'Mèo' }
const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
// dayjs.day(): 0 = Chu nhat
const WEEKDAY_NAMES = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
// So lich toi da lay cho mot tuan (gioi han pageSize cua API)
const WEEK_LIMIT = 100

// Mau the lich trong luoi tuan theo trang thai
const CHIP_STYLE = {
  pending: 'border-honey-300 bg-honey-50 text-honey-900 hover:bg-honey-100',
  confirmed: 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100',
  completed: 'border-mint-300 bg-mint-50 text-mint-900 hover:bg-mint-100',
  cancelled: 'border-ink-200 bg-ink-50 text-ink-400 line-through hover:bg-ink-100',
}

const isOpen = (r) => r.status === 'pending' || r.status === 'confirmed'
// Da qua gio ket thuc ma van chua hoan thanh / huy
const isOverdue = (r) => isOpen(r) && new Date(r.endTime).getTime() < Date.now()

function statusInfo(status) {
  return APPOINTMENT_STATUS[status] || { label: status, color: 'ink' }
}

function formatDuration(minutes) {
  const m = Number(minutes)
  if (!m) return ''
  if (m % 1440 === 0) return `${m / 1440} ngày`
  const h = Math.floor(m / 60)
  const rest = m % 60
  if (!h) return `${rest} phút`
  return rest ? `${h} giờ ${rest} phút` : `${h} giờ`
}

// "09:00 – 10:30", lich qua dem thi ghi ca ngay ket thuc
function timeRange(r) {
  const sameDay = formatDate(r.startTime) === formatDate(r.endTime)
  const end = sameDay ? formatTime(r.endTime) : formatDate(r.endTime, 'HH:mm DD/MM')
  return `${formatTime(r.startTime)} – ${end}`
}

function petSummary(r) {
  const species = SPECIES[r.petSpecies] || r.petSpecies
  // Giong da ghi loai ("Mèo Ragdoll") thi khong lap lai "Mèo"
  const breedHasSpecies = species && r.petBreed?.toLowerCase().startsWith(species.toLowerCase())
  const parts = [breedHasSpecies ? null : species, r.petBreed]
  if (r.petWeight != null) parts.push(`${String(r.petWeight).replace('.', ',')} kg`)
  return parts.filter(Boolean).join(' · ')
}

// Thu Hai cua tuan chua `value`, dang YYYY-MM-DD theo gio Viet Nam
function weekStartOf(value) {
  const d = dayjs(value).tz(TZ)
  return d.subtract((d.day() + 6) % 7, 'day').format('YYYY-MM-DD')
}

function shiftDays(key, days) {
  return dayjs.tz(key, TZ).add(days, 'day').format('YYYY-MM-DD')
}

function StatusBadge({ row }) {
  const info = statusInfo(row.status)
  return (
    <div className="flex flex-col items-start gap-1">
      <Badge color={info.color} className="whitespace-nowrap">
        {info.label}
      </Badge>
      {isOverdue(row) && (
        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-coral-600">
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          Quá giờ hẹn
        </span>
      )}
    </div>
  )
}

// labelClass: an chu tren nut khi bang hep (chi con bieu tuong, van co aria-label / title)
function RowActions({ row, busyId, onView, onAction, showView = true, labelClass = '' }) {
  const busy = busyId === row.id
  return (
    <div className="flex flex-nowrap items-center justify-end gap-1.5">
      {showView && (
        <Button size="sm" variant="ghost" className="!px-2" onClick={() => onView(row)} aria-label={`Xem chi tiết ${row.id}`}>
          <Eye className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
      {row.status === 'pending' && (
        <Button
          size="sm"
          variant="outline"
          className="whitespace-nowrap"
          loading={busy}
          onClick={() => onAction(row, 'confirmed')}
          aria-label={`Xác nhận lịch hẹn ${row.id}`}
          title="Xác nhận lịch hẹn"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span className={labelClass}>Xác nhận</span>
        </Button>
      )}
      {row.status === 'confirmed' && (
        <Button
          size="sm"
          variant="secondary"
          className="whitespace-nowrap"
          disabled={busy}
          onClick={() => onAction(row, 'completed')}
          aria-label={`Hoàn thành lịch hẹn ${row.id}`}
          title="Hoàn thành lịch hẹn"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span className={labelClass}>Hoàn thành</span>
        </Button>
      )}
      {isOpen(row) && (
        <Button
          size="sm"
          variant="ghost"
          className="!px-2 text-coral-600 hover:!bg-coral-50 hover:text-coral-700"
          disabled={busy}
          onClick={() => onAction(row, 'cancelled')}
          aria-label={`Hủy lịch hẹn ${row.id}`}
          title="Hủy lịch hẹn"
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    </div>
  )
}

function WeekCalendar({ weekStart, items, loading, settings, onSelect }) {
  const today = dayjs().tz(TZ).format('YYYY-MM-DD')
  const days = Array.from({ length: 7 }, (_, i) => shiftDays(weekStart, i))
  const openHour = Number(String(settings?.openTime || '08:00').slice(0, 2))
  const closeHour = Math.max(openHour + 1, Math.ceil(Number(String(settings?.closeTime || '20:00').replace(':', '.'))))
  const hours = Array.from({ length: closeHour - openHour }, (_, i) => openHour + i)

  // Nhom lich theo ngay + gio bat dau (gio Viet Nam); ngoai gio mo cua thi dua vao hang dau / cuoi
  const cells = useMemo(() => {
    const map = new Map()
    for (const a of items) {
      const start = dayjs(a.startTime).tz(TZ)
      const hour = Math.min(Math.max(start.hour(), openHour), closeHour - 1)
      const key = `${start.format('YYYY-MM-DD')}|${hour}`
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(a)
    }
    for (const list of map.values()) list.sort((x, y) => new Date(x.startTime) - new Date(y.startTime))
    return map
  }, [items, openHour, closeHour])

  return (
    <div className={`overflow-x-auto transition-opacity ${loading ? 'opacity-50' : ''}`}>
      <table className="w-full min-w-[860px] table-fixed border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-ink-200 text-xs text-ink-500">
            <th scope="col" className="w-16 px-2 py-2 font-semibold">
              Giờ
            </th>
            {days.map((key, i) => (
              <th
                key={key}
                scope="col"
                className={`px-2 py-2 text-center font-semibold ${key === today ? 'rounded-t-lg bg-brand-50 text-brand-700' : ''}`}
              >
                <span className="block uppercase">{WEEKDAYS[i]}</span>
                <span className="block text-[11px] font-medium">{dayjs(key).format('DD/MM')}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hours.map((hour) => (
            <tr key={hour} className="border-b border-ink-100 align-top">
              <td className="px-2 py-2 text-xs font-medium text-ink-500">{`${String(hour).padStart(2, '0')}:00`}</td>
              {days.map((key) => {
                const list = cells.get(`${key}|${hour}`) || []
                return (
                  <td key={key} className={`h-14 px-1 py-1 ${key === today ? 'bg-brand-50/40' : ''}`}>
                    <div className="space-y-1">
                      {list.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => onSelect(a)}
                          title={`${timeRange(a)} · ${a.petName} · ${a.serviceName} · ${a.customerName} · ${statusInfo(a.status).label}`}
                          className={`block w-full rounded-md border px-1.5 py-1 text-left text-[11px] leading-tight transition ${CHIP_STYLE[a.status] || CHIP_STYLE.pending}`}
                        >
                          <span className="flex items-center gap-1 font-semibold">
                            {formatTime(a.startTime)}
                            <span className="truncate">{a.petName}</span>
                            {isOverdue(a) && <AlertTriangle className="h-3 w-3 shrink-0 text-coral-600" aria-label="Quá giờ hẹn" />}
                          </span>
                          <span className="block truncate">{a.serviceName}</span>
                        </button>
                      ))}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function AdminAppointmentsPage() {
  const { settings } = useSettings()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [serviceId, setServiceId] = useState('all')
  const [page, setPage] = useState(1)
  const [view, setView] = useState('list')
  const [weekStart, setWeekStart] = useState(() => weekStartOf(new Date()))
  const [detail, setDetail] = useState(null)
  // { row, status } dang cho admin xac nhan (hoan thanh / huy)
  const [pendingAction, setPendingAction] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [exporting, setExporting] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  const filters = {
    status,
    serviceId: serviceId === 'all' ? undefined : serviceId,
    search: debouncedSearch.trim() || undefined,
  }
  const hasFilter = status !== 'all' || serviceId !== 'all' || search.trim() !== ''

  const { data: services } = useFetch(() => getServices({ pageSize: 100, includeHidden: true }), [])

  const list = useFetch(
    () => (view === 'list' ? getAppointments({ ...filters, page, pageSize: ADMIN_PAGE_SIZE }) : Promise.resolve(null)),
    [view, status, serviceId, debouncedSearch, page]
  )

  const weekEnd = shiftDays(weekStart, 6)
  const week = useFetch(
    () =>
      view === 'grid'
        ? getAppointments({ ...filters, from: weekStart, to: weekEnd, page: 1, pageSize: WEEK_LIMIT })
        : Promise.resolve(null),
    [view, status, serviceId, debouncedSearch, weekStart]
  )

  const rows = list.data?.items || []
  const total = list.data?.total ?? 0
  const totalPages = list.data ? Math.ceil(list.data.total / list.data.pageSize) : 0
  const error = view === 'list' ? list.error : week.error

  function resetFilters() {
    setSearch('')
    setStatus('all')
    setServiceId('all')
    setPage(1)
  }

  // Hoan thanh va huy can xac nhan; xac nhan lich thi lam ngay
  function requestAction(row, nextStatus) {
    if (nextStatus === 'confirmed') {
      runAction(row, nextStatus)
    } else {
      setPendingAction({ row, status: nextStatus })
    }
  }

  async function runAction(row, nextStatus) {
    setBusyId(row.id)
    try {
      const updated = await updateAppointmentStatus(row.id, { status: nextStatus })
      const messages = {
        confirmed: 'Đã xác nhận lịch hẹn',
        completed: 'Đã hoàn thành lịch hẹn và ghi nhận thanh toán',
        cancelled: 'Đã hủy lịch hẹn',
      }
      toast.success(messages[nextStatus] || 'Đã cập nhật trạng thái lịch hẹn')
      setPendingAction(null)
      // Giu thong tin da kem (ten khach, thu cung...) va cap nhat trang thai moi
      setDetail((d) => (d && d.id === row.id ? { ...d, ...updated } : d))
      if (view === 'grid') {
        week.reload()
      } else {
        const next = await list.reload()
        // Loc theo trang thai: dong vua doi co the roi khoi trang cuoi
        if (next && next.items.length === 0 && page > 1) setPage(page - 1)
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  // Xuat tat ca lich hen theo bo loc dang chon, khong chi trang dang xem
  async function exportCsv() {
    setExporting(true)
    try {
      const all = await fetchAllPages(getAppointments, filters)
      if (!all.length) {
        toast.error('Không có dữ liệu để xuất')
        return
      }
      downloadCsv(
        'pawcare-lich-hen.csv',
        [
          'Mã',
          'Khách hàng',
          'Số điện thoại',
          'Thú cưng',
          'Dịch vụ',
          'Bắt đầu',
          'Kết thúc',
          'Giá',
          'Thanh toán',
          'Trạng thái',
          'Ghi chú',
        ],
        all.map((r) => [
          r.id,
          r.customerName,
          r.customerPhone,
          r.petName,
          r.serviceName,
          formatDateTime(r.startTime),
          formatDateTime(r.endTime),
          r.totalPrice,
          r.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán',
          statusInfo(r.status).label,
          r.note,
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
      key: 'customerName',
      title: 'Khách hàng / Thú cưng',
      render: (r) => (
        <div className="min-w-[170px]">
          <p className="font-semibold text-ink-900">{r.customerName}</p>
          {r.customerPhone && <p className="whitespace-nowrap text-xs text-ink-500">{r.customerPhone}</p>}
          <p className="mt-0.5 text-xs text-ink-500">
            <span className="font-semibold text-ink-700">{r.petName || '—'}</span>
            {petSummary(r) && <span> · {petSummary(r)}</span>}
          </p>
        </div>
      ),
    },
    {
      key: 'serviceName',
      title: 'Dịch vụ',
      render: (r) => (
        <div className="min-w-[140px] max-w-[220px]">
          <p className="line-clamp-2 font-medium text-ink-900">{r.serviceName || '—'}</p>
          <p className="font-mono text-[11px] text-ink-400">{r.id}</p>
        </div>
      ),
    },
    {
      key: 'startTime',
      title: 'Thời gian',
      render: (r) => (
        <div className="whitespace-nowrap">
          <p className="font-medium text-ink-900">{formatDate(r.startTime)}</p>
          <p className="text-xs text-ink-500">{timeRange(r)}</p>
        </div>
      ),
    },
    {
      key: 'totalPrice',
      title: 'Giá',
      render: (r) => (
        <div className="whitespace-nowrap">
          <p className="font-semibold text-brand-600">{formatPrice(r.totalPrice)}</p>
          <p className={`text-xs ${r.paymentStatus === 'paid' ? 'text-mint-700' : 'text-ink-400'}`}>
            {r.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
          </p>
        </div>
      ),
    },
    { key: 'status', title: 'Trạng thái', render: (r) => <StatusBadge row={r} /> },
    {
      key: 'actions',
      title: <span className="sr-only">Thao tác</span>,
      render: (r) => (
        <RowActions
          row={r}
          busyId={busyId}
          onView={setDetail}
          onAction={requestAction}
          labelClass="hidden min-[1400px]:inline"
        />
      ),
    },
  ]

  const weekItems = week.data?.items || []
  const confirmIsCancel = pendingAction?.status === 'cancelled'

  return (
    <>
      <Helmet>
        <title>Quản lý lịch hẹn - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Quản lý lịch hẹn</h1>
          <p className="mt-0.5 text-sm text-ink-500">
            {view === 'list'
              ? list.data
                ? `${total} lịch hẹn${hasFilter ? ' phù hợp bộ lọc' : ''}`
                : 'Đang tải...'
              : `Tuần ${dayjs(weekStart).format('DD/MM')} – ${dayjs(weekEnd).format('DD/MM/YYYY')}`}
          </p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <div className="flex rounded-xl border border-ink-200 bg-white p-0.5" role="group" aria-label="Chế độ xem">
            <button
              type="button"
              onClick={() => setView('list')}
              aria-pressed={view === 'list'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                view === 'list' ? 'bg-brand-500 text-white' : 'text-ink-600 hover:bg-ink-50'
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              Danh sách
            </button>
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-pressed={view === 'grid'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                view === 'grid' ? 'bg-brand-500 text-white' : 'text-ink-600 hover:bg-ink-50'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              Lịch tuần
            </button>
          </div>
          <Button size="sm" variant="outline" onClick={exportCsv} loading={exporting}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Xuất CSV
          </Button>
        </div>
      </div>

      <div className="card mt-5 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <Input
            type="search"
            placeholder="Tìm mã, tên khách, SĐT, tên bé..."
            aria-label="Tìm kiếm lịch hẹn"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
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
          <Button variant="ghost" onClick={resetFilters} disabled={!hasFilter} className="whitespace-nowrap">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Xóa lọc
          </Button>
        </div>
      </div>

      <div className="card mt-4 p-4 md:p-5">
        {view === 'grid' && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" className="!px-2" onClick={() => setWeekStart((w) => shiftDays(w, -7))} aria-label="Tuần trước">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => setWeekStart(weekStartOf(new Date()))}>
              Tuần này
            </Button>
            <Button size="sm" variant="outline" className="!px-2" onClick={() => setWeekStart((w) => shiftDays(w, 7))} aria-label="Tuần sau">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="ml-1 text-sm font-semibold text-ink-800">
              {dayjs(weekStart).format('DD/MM')} – {dayjs(weekEnd).format('DD/MM/YYYY')}
            </span>
            <span className="text-sm text-ink-500">· {week.data ? `${week.data.total} lịch hẹn` : 'Đang tải...'}</span>
            <div className="ml-auto flex flex-wrap gap-3 text-xs text-ink-600">
              {['pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <span className={`h-3 w-3 rounded border ${CHIP_STYLE[s]}`} aria-hidden="true" />
                  {statusInfo(s).label}
                </span>
              ))}
            </div>
          </div>
        )}

        {error ? (
          <div className="py-10 text-center">
            <p className="text-sm text-coral-600">{error}</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => (view === 'list' ? list.reload() : week.reload())}>
              Thử lại
            </Button>
          </div>
        ) : view === 'list' ? (
          <>
            <Table
              columns={columns}
              rows={rows}
              loading={list.loading}
              emptyMessage={hasFilter ? 'Không có lịch hẹn nào phù hợp bộ lọc' : 'Chưa có lịch hẹn nào'}
              renderCard={(r) => (
                <div key={r.id} className="rounded-xl border border-ink-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink-900">{r.serviceName}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-400">{r.id}</p>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge row={r} />
                    </div>
                  </div>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                    <dt className="text-ink-500">Khách</dt>
                    <dd className="text-ink-800">
                      {r.customerName}
                      {r.customerPhone && <span className="text-ink-500"> · {r.customerPhone}</span>}
                    </dd>
                    <dt className="text-ink-500">Thú cưng</dt>
                    <dd className="text-ink-800">
                      {r.petName} <span className="text-ink-500">({petSummary(r)})</span>
                    </dd>
                    <dt className="text-ink-500">Thời gian</dt>
                    <dd className="text-ink-800">
                      {formatDate(r.startTime)} · {timeRange(r)}
                    </dd>
                    <dt className="text-ink-500">Giá</dt>
                    <dd className="font-bold text-brand-600">
                      {formatPrice(r.totalPrice)}
                      <span className="ml-1 font-normal text-ink-500">
                        ({r.paymentStatus === 'paid' ? 'đã thanh toán' : 'chưa thanh toán'})
                      </span>
                    </dd>
                  </dl>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-ink-100 pt-3">
                    <Button size="sm" variant="ghost" onClick={() => setDetail(r)}>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      Chi tiết
                    </Button>
                    <RowActions row={r} busyId={busyId} onView={setDetail} onAction={requestAction} showView={false} />
                  </div>
                </div>
              )}
            />
            <Pagination className="mt-5" page={page} totalPages={totalPages} onChange={setPage} />
          </>
        ) : (
          <>
            <WeekCalendar
              weekStart={weekStart}
              items={weekItems}
              loading={week.loading}
              settings={settings}
              onSelect={setDetail}
            />
            {week.data && week.data.total > weekItems.length && (
              <p className="mt-3 text-xs text-honey-800">
                Tuần này có {week.data.total} lịch hẹn, lịch chỉ hiển thị {weekItems.length} lịch đầu. Hãy thu hẹp bộ lọc
                hoặc dùng chế độ danh sách.
              </p>
            )}
            {week.data && week.data.total === 0 && (
              <p className="mt-3 text-center text-sm text-ink-500">Không có lịch hẹn nào trong tuần này.</p>
            )}
          </>
        )}
      </div>

      <Drawer
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title="Chi tiết lịch hẹn"
        footer={
          detail &&
          isOpen(detail) && (
            <div className="flex gap-2">
              {detail.status === 'pending' ? (
                <Button
                  className="flex-1"
                  variant="primary"
                  loading={busyId === detail.id}
                  onClick={() => requestAction(detail, 'confirmed')}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Xác nhận lịch
                </Button>
              ) : (
                <Button className="flex-1" variant="secondary" onClick={() => requestAction(detail, 'completed')}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Hoàn thành
                </Button>
              )}
              <Button
                className="flex-1"
                variant="outline"
                disabled={busyId === detail.id}
                onClick={() => requestAction(detail, 'cancelled')}
              >
                <XCircle className="h-4 w-4 text-coral-600" aria-hidden="true" />
                Hủy lịch
              </Button>
            </div>
          )
        }
      >
        {detail && (
          <div className="space-y-5 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-ink-500">{detail.id}</p>
                <p className="mt-1 text-base font-bold text-ink-900">{detail.serviceName}</p>
              </div>
              <StatusBadge row={detail} />
            </div>

            {[
              {
                title: 'Lịch hẹn',
                items: [
                  ['Ngày', `${WEEKDAY_NAMES[dayjs(detail.startTime).tz(TZ).day()]}, ${formatDate(detail.startTime)}`],
                  ['Giờ', timeRange(detail)],
                  ['Thời lượng', formatDuration(detail.serviceDuration) || '—'],
                ],
              },
              {
                title: 'Khách hàng',
                items: [
                  ['Họ tên', detail.customerName],
                  [
                    'Điện thoại',
                    detail.customerPhone ? (
                      <a key="tel" className="text-brand-600 hover:underline" href={`tel:${detail.customerPhone.replace(/\s/g, '')}`}>
                        {detail.customerPhone}
                      </a>
                    ) : (
                      '—'
                    ),
                  ],
                  [
                    'Email',
                    detail.customerEmail ? (
                      <a key="mail" className="break-all text-brand-600 hover:underline" href={`mailto:${detail.customerEmail}`}>
                        {detail.customerEmail}
                      </a>
                    ) : (
                      '—'
                    ),
                  ],
                ],
              },
              {
                title: 'Thú cưng',
                items: [
                  ['Tên', detail.petName || '—'],
                  ['Thông tin', petSummary(detail) || '—'],
                ],
              },
              {
                title: 'Thanh toán',
                items: [
                  ['Giá dịch vụ', <span key="price" className="font-bold text-brand-600">{formatPrice(detail.totalPrice)}</span>],
                  [
                    'Trạng thái',
                    detail.paymentStatus === 'paid'
                      ? `Đã thanh toán${detail.paidAt ? ` (${formatDateTime(detail.paidAt)})` : ''}`
                      : 'Chưa thanh toán',
                  ],
                ],
              },
            ].map((group) => (
              <section key={group.title}>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-400">{group.title}</h3>
                <dl className="space-y-2">
                  {group.items.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 border-b border-ink-100 pb-2">
                      <dt className="shrink-0 text-ink-500">{label}</dt>
                      <dd className="text-right font-medium text-ink-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-400">Ghi chú của khách</h3>
              <p className="rounded-xl bg-ink-50 p-3 text-ink-700">{detail.note || 'Không có ghi chú'}</p>
            </section>

            {isOverdue(detail) && (
              <p className="flex gap-2 rounded-xl bg-coral-50 p-3 text-xs text-coral-700">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Lịch hẹn đã qua giờ nhưng chưa được cập nhật. Hãy đánh dấu hoàn thành nếu đã phục vụ, hoặc hủy nếu
                khách không đến.
              </p>
            )}
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={() => runAction(pendingAction.row, pendingAction.status)}
        loading={Boolean(pendingAction) && busyId === pendingAction.row.id}
        danger={confirmIsCancel}
        title={confirmIsCancel ? 'Hủy lịch hẹn' : 'Xác nhận hoàn thành'}
        confirmText={confirmIsCancel ? 'Hủy lịch' : 'Đã thu tiền'}
        cancelText="Quay lại"
        message={
          pendingAction &&
          (confirmIsCancel
            ? `Hủy lịch ${pendingAction.row.serviceName} của bé ${pendingAction.row.petName} (${formatDateTime(
                pendingAction.row.startTime
              )})? Khách hàng sẽ nhận email thông báo.`
            : `Xác nhận lịch ${pendingAction.row.serviceName} của bé ${pendingAction.row.petName} đã hoàn thành và đã thu ${formatPrice(
                pendingAction.row.totalPrice
              )} từ khách?`)
        }
      />
    </>
  )
}
