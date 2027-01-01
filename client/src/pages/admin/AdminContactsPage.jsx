import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Mail, Phone, Check, Trash2, MessageSquare, Inbox } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Input from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Pagination from '../../components/ui/Pagination'
import Drawer from '../../components/ui/Drawer'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useFetch } from '../../hooks/useFetch'
import { useDebounce } from '../../hooks/useDebounce'
import { useAuth } from '../../context/AuthContext'
import {
  getContactRequests,
  updateContactRequest,
  deleteContactRequest,
} from '../../api/contact.api'
import { ADMIN_PAGE_SIZE } from '../../utils/constants'
import { formatDateTime } from '../../utils/format'

const STATUS_META = {
  new: { label: 'Chưa xử lý', tone: 'honey' },
  done: { label: 'Đã xử lý', tone: 'mint' },
}

export default function AdminContactsPage() {
  // Nhan vien chi xu ly yeu cau, khong duoc xoa
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  const { data, loading, error, reload } = useFetch(
    () => getContactRequests({ search: debouncedSearch, status, page, pageSize: ADMIN_PAGE_SIZE }),
    [debouncedSearch, status, page]
  )

  const rows = data?.items || []
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0

  async function toggleStatus(row) {
    const next = row.status === 'done' ? 'new' : 'done'
    setSaving(true)
    try {
      const updated = await updateContactRequest(row.id, { status: next })
      toast.success(next === 'done' ? 'Đã đánh dấu xử lý xong' : 'Đã chuyển về chưa xử lý')
      if (detail?.id === row.id) setDetail(updated)
      reload()
    } catch (err) {
      toast.error(err.message || 'Không cập nhật được')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleting) return
    setSaving(true)
    try {
      await deleteContactRequest(deleting.id)
      toast.success('Đã xóa yêu cầu tư vấn')
      setDeleting(null)
      setDetail(null)
      reload()
    } catch (err) {
      toast.error(err.message || 'Không xóa được')
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    {
      key: 'name',
      title: 'Khách hàng',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink-900">{r.name}</p>
          <p className="text-xs text-ink-500">{r.email || 'Không có email'}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      title: 'Điện thoại',
      render: (r) => <span className="whitespace-nowrap text-ink-700">{r.phone}</span>,
    },
    {
      key: 'message',
      title: 'Lời nhắn',
      render: (r) => <p className="line-clamp-2 max-w-xs text-ink-600">{r.message}</p>,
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
      title: 'Thời gian',
      render: (r) => (
        <span className="whitespace-nowrap text-xs text-ink-500">
          {formatDateTime(r.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      title: '',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <Button size="sm" variant="outline" onClick={() => setDetail(r)}>
            Xem
          </Button>
          <Button
            size="sm"
            variant={r.status === 'done' ? 'ghost' : 'secondary'}
            disabled={saving}
            onClick={() => toggleStatus(r)}
            aria-label={r.status === 'done' ? 'Chuyển về chưa xử lý' : 'Đánh dấu đã xử lý'}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          {isAdmin && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDeleting(r)}
              aria-label={`Xóa yêu cầu của ${r.name}`}
              className="text-coral-600 hover:bg-coral-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Yêu cầu tư vấn - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-lg font-extrabold text-ink-900">Yêu cầu tư vấn</h1>
          <p className="mt-0.5 text-sm text-ink-500">
            Tin nhắn khách gửi từ form liên hệ trên website
          </p>
        </div>
        {data?.newCount > 0 && (
          <Badge tone="honey" variant="soft" icon={Inbox} size="md">
            {data.newCount} yêu cầu chưa xử lý
          </Badge>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[
          { value: 'all', label: 'Tất cả' },
          { value: 'new', label: 'Chưa xử lý' },
          { value: 'done', label: 'Đã xử lý' },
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
            placeholder="Tìm theo tên, SĐT, email..."
            aria-label="Tìm kiếm yêu cầu tư vấn"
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
            emptyMessage="Chưa có yêu cầu tư vấn nào"
            renderCard={(r) => (
              <div key={r.id} className="rounded-xl border border-ink-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink-900">{r.name}</p>
                    <p className="text-xs text-ink-500">{r.phone}</p>
                  </div>
                  <Badge tone={STATUS_META[r.status]?.tone}>{STATUS_META[r.status]?.label}</Badge>
                </div>
                <p className="mt-2 line-clamp-3 text-sm text-ink-600">{r.message}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setDetail(r)}>
                    Xem
                  </Button>
                  <Button
                    size="sm"
                    variant={r.status === 'done' ? 'ghost' : 'secondary'}
                    onClick={() => toggleStatus(r)}
                  >
                    {r.status === 'done' ? 'Hoàn tác' : 'Xong'}
                  </Button>
                </div>
              </div>
            )}
          />
        )}

        <Pagination className="mt-5" page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Drawer open={Boolean(detail)} onClose={() => setDetail(null)} title="Chi tiết yêu cầu">
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-ink-50 p-4">
              <p className="text-base font-bold text-ink-900">{detail.name}</p>
              <a
                href={`tel:${detail.phone}`}
                className="mt-1 flex items-center gap-2 text-ink-600 hover:text-brand-600"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {detail.phone}
              </a>
              {detail.email && (
                <a
                  href={`mailto:${detail.email}`}
                  className="mt-1 flex items-center gap-2 text-ink-600 hover:text-brand-600"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  {detail.email}
                </a>
              )}
              <p className="mt-1 text-xs text-ink-500">{formatDateTime(detail.createdAt)}</p>
            </div>

            <section>
              <h3 className="mb-2 flex items-center gap-1.5 font-semibold text-ink-900">
                <MessageSquare className="h-4 w-4 text-lilac-600" aria-hidden="true" />
                Lời nhắn
              </h3>
              <p className="whitespace-pre-wrap rounded-xl border border-ink-200 bg-white p-3.5 leading-relaxed text-ink-700">
                {detail.message}
              </p>
            </section>

            <div className="flex flex-wrap gap-2">
              <Button
                variant={detail.status === 'done' ? 'outline' : 'secondary'}
                disabled={saving}
                onClick={() => toggleStatus(detail)}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                {detail.status === 'done' ? 'Chuyển về chưa xử lý' : 'Đánh dấu đã xử lý'}
              </Button>
              {isAdmin && (
                <Button
                  variant="ghost"
                  onClick={() => setDeleting(detail)}
                  className="text-coral-600 hover:bg-coral-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Xóa
                </Button>
              )}
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Xóa yêu cầu tư vấn?"
        message={`Yêu cầu của "${deleting?.name || ''}" sẽ bị xóa vĩnh viễn và không thể khôi phục.`}
        confirmText="Xóa"
        danger
        loading={saving}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}
