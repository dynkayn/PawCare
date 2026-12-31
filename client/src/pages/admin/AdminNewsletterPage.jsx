import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Mail, MailX, Users, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Input from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Pagination from '../../components/ui/Pagination'
import { useFetch } from '../../hooks/useFetch'
import { useDebounce } from '../../hooks/useDebounce'
import { getNewsletterSubscribers, unsubscribeNewsletter } from '../../api/contact.api'
import { formatDateTime } from '../../utils/format'
import { fetchAllPages, downloadCsv } from '../../utils/exportCsv'

const STATUS_META = {
  active: { label: 'Đang nhận tin', tone: 'mint' },
  unsubscribed: { label: 'Đã hủy', tone: 'ink' },
}

export default function AdminNewsletterPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('active')
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState(null)
  const [exporting, setExporting] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  const { data, loading, error, reload } = useFetch(
    () => getNewsletterSubscribers({ search: debouncedSearch, status, page, pageSize: 20 }),
    [debouncedSearch, status, page]
  )

  const rows = data?.items || []
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0

  async function handleUnsubscribe(row) {
    setBusyId(row.id)
    try {
      await unsubscribeNewsletter(row.id)
      toast.success(`Đã hủy đăng ký cho ${row.email}`)
      reload()
    } catch (err) {
      toast.error(err.message || 'Không cập nhật được')
    } finally {
      setBusyId(null)
    }
  }

  // Xuat CSV de chu shop dung cho marketing (tat ca email theo bo loc, khong chi trang dang xem)
  async function exportCsv() {
    setExporting(true)
    try {
      const all = await fetchAllPages(getNewsletterSubscribers, { search: debouncedSearch, status })
      if (!all.length) {
        toast.error('Không có dữ liệu để xuất')
        return
      }
      downloadCsv(
        `pawcare-newsletter-${new Date().toISOString().slice(0, 10)}.csv`,
        ['email', 'trang_thai', 'ngay_dang_ky'],
        all.map((r) => [r.email, r.status, formatDateTime(r.createdAt)])
      )
      toast.success(`Đã xuất ${all.length} email ra file CSV`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setExporting(false)
    }
  }

  const columns = [
    {
      key: 'email',
      title: 'Email',
      render: (r) => (
        <span className="inline-flex items-center gap-2 font-medium text-ink-800">
          <Mail className="h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
          {r.email}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (r) => (
        <Badge tone={STATUS_META[r.status]?.tone}>{STATUS_META[r.status]?.label}</Badge>
      ),
    },
    {
      key: 'createdAt',
      title: 'Ngày đăng ký',
      render: (r) => (
        <span className="whitespace-nowrap text-xs text-ink-500">
          {formatDateTime(r.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      title: '',
      render: (r) =>
        r.status === 'active' ? (
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="ghost"
              loading={busyId === r.id}
              onClick={() => handleUnsubscribe(r)}
              className="text-coral-600 hover:bg-coral-50"
            >
              <MailX className="h-3.5 w-3.5" aria-hidden="true" />
              Hủy
            </Button>
          </div>
        ) : null,
    },
  ]

  return (
    <>
      <Helmet>
        <title>Đăng ký nhận tin - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-lg font-extrabold text-ink-900">Đăng ký nhận tin</h1>
          <p className="mt-0.5 text-sm text-ink-500">
            Danh sách email khách đăng ký nhận khuyến mãi ở footer
          </p>
        </div>
        <div className="flex items-center gap-2">
          {data?.activeCount > 0 && (
            <Badge tone="mint" icon={Users}>
              {data.activeCount} đang nhận tin
            </Badge>
          )}
          <Button size="sm" variant="outline" onClick={exportCsv} loading={exporting}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Xuất CSV
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[
          { value: 'active', label: 'Đang nhận tin' },
          { value: 'unsubscribed', label: 'Đã hủy' },
          { value: 'all', label: 'Tất cả' },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              setStatus(item.value)
              setPage(1)
            }}
            aria-pressed={status === item.value}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
              status === item.value
                ? 'bg-gradient-to-r from-lilac-600 to-brand-500 text-white shadow-glow-lilac'
                : 'bg-white text-ink-700 ring-1 ring-ink-200 hover:bg-lilac-50 hover:text-lilac-700'
            }`}
          >
            {item.label}
          </button>
        ))}
        <div className="ml-auto w-full sm:w-64">
          <Input
            type="search"
            placeholder="Tìm theo email..."
            aria-label="Tìm kiếm email đăng ký"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-soft md:p-5">
        {error ? (
          <div className="py-10 text-center text-sm text-coral-600">{error}</div>
        ) : (
          <Table
            columns={columns}
            rows={rows}
            loading={loading}
            emptyMessage="Chưa có email nào đăng ký"
            renderCard={(r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-ink-200 bg-white p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink-900">{r.email}</p>
                  <p className="text-xs text-ink-500">{formatDateTime(r.createdAt)}</p>
                </div>
                <Badge tone={STATUS_META[r.status]?.tone}>{STATUS_META[r.status]?.label}</Badge>
              </div>
            )}
          />
        )}

        <Pagination className="mt-5" page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </>
  )
}
