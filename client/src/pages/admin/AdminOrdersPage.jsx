import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { Banknote, Eye, Truck, CheckCircle2, XCircle, Package } from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Select from '../../components/ui/Select'
import Input from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Pagination from '../../components/ui/Pagination'
import Drawer from '../../components/ui/Drawer'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useFetch } from '../../hooks/useFetch'
import { useDebounce } from '../../hooks/useDebounce'
import { confirmPayment, getOrders, updateOrderStatus } from '../../api/orders.api'
import { ORDER_STATUS, ADMIN_PAGE_SIZE } from '../../utils/constants'
import { formatPrice, formatDateTime } from '../../utils/format'
import { PAYMENT_METHOD, awaitsTransfer, isTransfer, paymentInfo } from '../../utils/payment'
import { transferContent } from '../../utils/vietqr'

// Don COD chua thu tien chi can ghi "COD"
function PaymentBadge({ order }) {
  const info = isTransfer(order) || order.paymentStatus === 'paid' ? paymentInfo(order) : { label: 'COD', color: 'danger' }
  return <Badge color={info.color}>{info.label}</Badge>
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'pending', label: 'Chờ xử lý' },
  { value: 'shipping', label: 'Đang giao' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'cancelled', label: 'Đã hủy' },
]

export default function AdminOrdersPage() {
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [busy, setBusy] = useState(false)
  const [paying, setPaying] = useState(null)
  const debouncedSearch = useDebounce(search, 300)

  const { data, loading, error, reload } = useFetch(
    () =>
      getOrders({
        status,
        search: debouncedSearch,
        page,
        pageSize: ADMIN_PAGE_SIZE,
      }),
    [status, debouncedSearch, page]
  )

  const rows = data?.items || []
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0

  async function changeStatus(order, nextStatus) {
    setBusy(true)
    try {
      await updateOrderStatus(order.id, { status: nextStatus })
      toast.success('Đã cập nhật trạng thái đơn hàng')
      setDetail(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handlePaid() {
    setBusy(true)
    try {
      await confirmPayment(paying.id)
      toast.success('Đã xác nhận nhận tiền, có thể giao hàng')
      setPaying(null)
      setDetail(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const columns = [
    {
      key: 'id',
      title: 'Mã đơn',
      render: (r) => <span className="font-mono text-xs text-ink-500">{r.id}</span>,
    },
    {
      key: 'customer',
      title: 'Khách hàng',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink-900">{r.name || 'Khách vãng lai'}</p>
          <p className="text-xs text-ink-500">{r.phone}</p>
        </div>
      ),
    },
    {
      key: 'items',
      title: 'Số lượng',
      render: (r) => `${r.items?.length || 0} món / ${r.items?.reduce((s, i) => s + i.qty, 0) || 0} sp`,
    },
    {
      key: 'totalPrice',
      title: 'Tổng tiền',
      render: (r) => (
        <span className="font-semibold text-brand-600">{formatPrice(r.totalPrice)}</span>
      ),
    },
    {
      key: 'createdAt',
      title: 'Ngày đặt',
      render: (r) => formatDateTime(r.createdAt),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (r) => {
        const info = ORDER_STATUS[r.status] || ORDER_STATUS.pending
        return (
          <div className="flex flex-col gap-1">
            <Badge color={info.color}>{info.label}</Badge>
            <PaymentBadge order={r} />
          </div>
        )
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
          {awaitsTransfer(r) && (
            <Button size="sm" variant="outline" onClick={() => setPaying(r)}>
              <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
              Đã nhận tiền
            </Button>
          )}
          {r.status === 'pending' && !awaitsTransfer(r) && (
            <Button size="sm" variant="outline" onClick={() => changeStatus(r, 'shipping')}>
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              Giao hàng
            </Button>
          )}
          {r.status === 'shipping' && (
            <Button size="sm" variant="secondary" onClick={() => changeStatus(r, 'completed')}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Hoàn thành
            </Button>
          )}
          {(r.status === 'pending' || r.status === 'shipping') && (
            <Button size="sm" variant="danger" onClick={() => changeStatus(r, 'cancelled')} aria-label="Hủy đơn hàng">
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
        <title>Quản lý đơn hàng - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Quản lý đơn hàng</h1>
      </div>

      <div className="card mt-5 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            type="search"
            placeholder="Tìm mã đơn, tên khách, nội dung chuyển khoản..."
            aria-label="Tìm kiếm đơn hàng"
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
        </div>
      </div>

      <div className="card mt-4 p-4 md:p-5">
        {error ? (
          <div className="py-10 text-center text-sm text-red-600">{error}</div>
        ) : (
          <Table
            columns={columns}
            rows={rows}
            loading={loading}
            emptyMessage="Không có đơn hàng nào phù hợp"
            renderCard={(r) => {
              const info = ORDER_STATUS[r.status] || ORDER_STATUS.pending
              return (
                <div key={r.id} className="rounded-xl border border-ink-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-ink-900">{r.name}</p>
                      <p className="text-xs text-ink-500">{formatDateTime(r.createdAt)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge color={info.color}>{info.label}</Badge>
                      <PaymentBadge order={r} />
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-bold text-brand-600">
                    {formatPrice(r.totalPrice)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => setDetail(r)}>
                      Chi tiết
                    </Button>
                    {awaitsTransfer(r) && (
                      <Button size="sm" variant="secondary" onClick={() => setPaying(r)}>
                        Đã nhận tiền
                      </Button>
                    )}
                    {r.status === 'pending' && !awaitsTransfer(r) && (
                      <Button size="sm" variant="secondary" onClick={() => changeStatus(r, 'shipping')}>
                        Giao hàng
                      </Button>
                    )}
                    {r.status === 'shipping' && (
                      <Button size="sm" variant="secondary" onClick={() => changeStatus(r, 'completed')}>
                        Hoàn thành
                      </Button>
                    )}
                  </div>
                </div>
              )
            }}
          />
        )}

        <Pagination className="mt-5" page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Drawer
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title="Chi tiết đơn hàng"
        footer={
          detail && (
            <div className="flex flex-wrap gap-2">
              {awaitsTransfer(detail) && (
                <Button className="flex-1" onClick={() => setPaying(detail)} disabled={busy}>
                  <Banknote className="h-4 w-4" aria-hidden="true" />
                  Đã nhận tiền
                </Button>
              )}
              {detail.status === 'pending' && !awaitsTransfer(detail) && (
                <Button
                  className="flex-1"
                  onClick={() => changeStatus(detail, 'shipping')}
                  disabled={busy}
                >
                  <Truck className="h-4 w-4" aria-hidden="true" />
                  Giao hàng
                </Button>
              )}
              {detail.status === 'shipping' && (
                <Button
                  className="flex-1"
                  onClick={() => changeStatus(detail, 'completed')}
                  disabled={busy}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Hoàn thành
                </Button>
              )}
              {(detail.status === 'pending' || detail.status === 'shipping') && (
                <Button
                  className="flex-1"
                  variant="danger"
                  onClick={() => changeStatus(detail, 'cancelled')}
                  disabled={busy}
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Hủy đơn
                </Button>
              )}
            </div>
          )
        }
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <dl className="space-y-2">
              {[
                ['Mã đơn', detail.id],
                ['Khách hàng', detail.name || 'Khách vãng lai'],
                ['Số điện thoại', detail.phone],
                ['Địa chỉ', detail.address],
                ['Ngày đặt', formatDateTime(detail.createdAt)],
                ['Thanh toán', PAYMENT_METHOD[detail.paymentMethod] || PAYMENT_METHOD.cod],
                ...(isTransfer(detail)
                  ? [
                      ['Tình trạng tiền', paymentInfo(detail).label],
                      ['Nội dung chuyển khoản', transferContent(detail.id)],
                      ['Khách báo đã chuyển', detail.transferReportedAt ? formatDateTime(detail.transferReportedAt) : 'Chưa báo'],
                      ...(detail.paidAt ? [['Xác nhận nhận tiền', formatDateTime(detail.paidAt)]] : []),
                    ]
                  : []),
                ['Ghi chú', detail.note || 'Không có'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-ink-100 pb-2">
                  <dt className="shrink-0 text-ink-500">{label}</dt>
                  <dd className="text-right font-medium text-ink-900">{value}</dd>
                </div>
              ))}
            </dl>

            <div>
              <p className="mb-2 flex items-center gap-2 font-semibold text-ink-900">
                <Package className="h-4 w-4" aria-hidden="true" />
                Sản phẩm ({detail.items?.length || 0})
              </p>
              <ul className="space-y-2">
                {(detail.items || []).map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-3 rounded-lg bg-ink-50 px-3 py-2"
                  >
                    <span className="text-ink-700">
                      {item.name} x{item.qty}
                    </span>
                    <span className="font-semibold text-ink-900">
                      {formatPrice(item.price * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-brand-50 px-4 py-3">
              <span className="font-semibold text-ink-800">Tổng cộng</span>
              <span className="text-lg font-extrabold text-brand-600">
                {formatPrice(detail.totalPrice)}
              </span>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(paying)}
        onClose={() => setPaying(null)}
        onConfirm={handlePaid}
        loading={busy}
        title="Xác nhận đã nhận tiền"
        confirmText="Đã nhận đủ tiền"
        message={
          paying
            ? `Kiểm tra tài khoản ngân hàng: phải có ${formatPrice(paying.totalPrice)} với nội dung "${transferContent(paying.id)}". Xác nhận xong không hoàn tác được.`
            : ''
        }
      />
    </>
  )
}
