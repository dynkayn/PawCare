import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Package, ShoppingBag, XCircle, MapPin, Phone } from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import ListState from '../../components/ui/ListState'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useFetch } from '../../hooks/useFetch'
import { getMyOrders, cancelOrder } from '../../api/orders.api'
import { PAYMENT_METHOD, awaitsTransfer, paymentInfo } from '../../utils/payment'
import { ORDER_STATUS, ROUTES } from '../../utils/constants'
import { formatPrice, formatDateTime } from '../../utils/format'

const TIMELINE = ['pending', 'shipping', 'completed']

export default function MyOrdersPage() {
  const [cancelling, setCancelling] = useState(null)
  const [cancelLoading, setCancelLoading] = useState(false)

  const { data, loading, error, reload } = useFetch(() => getMyOrders({ pageSize: 50 }), [])

  async function handleCancel() {
    setCancelLoading(true)
    try {
      await cancelOrder(cancelling.id)
      toast.success('Đã hủy đơn hàng')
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
        <title>Đơn hàng của tôi - PawCare</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <h1 className="text-2xl font-extrabold text-ink-900 md:text-3xl">Đơn hàng của tôi</h1>
        <p className="mt-1.5 text-sm text-ink-600">
          Theo dõi trạng thái và lịch sử mua hàng tại PawCare.
        </p>

        <div className="mt-8">
          <ListState
            loading={loading}
            error={error}
            isEmpty={!loading && !error && data?.items?.length === 0}
            onRetry={reload}
            title="Chưa có đơn hàng nào"
            description="Hãy chọn thêm sản phẩm cho bé cưng nhé."
            action={{ label: 'Mua sắm ngay', to: ROUTES.products }}
          >
            <div className="space-y-4">
              {data?.items?.map((order) => {
                const statusInfo = ORDER_STATUS[order.status] || ORDER_STATUS.pending
                const currentStep = TIMELINE.indexOf(order.status)
                return (
                  <article key={order.id} className="card p-4 md:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="flex items-center gap-2 text-base font-bold text-ink-900">
                          <ShoppingBag className="h-4 w-4 text-brand-600" aria-hidden="true" />
                          Đơn #{order.id}
                        </h2>
                        <p className="mt-1 text-xs text-ink-500">
                          Đặt lúc {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <Badge color={statusInfo.color}>{statusInfo.label}</Badge>
                    </div>

                    {order.status !== 'cancelled' && (
                      <ol className="mt-4 flex items-center gap-1">
                        {TIMELINE.map((step, index) => {
                          const info = ORDER_STATUS[step]
                          const reached = index <= currentStep
                          return (
                            <li key={step} className="flex flex-1 items-center gap-1">
                              <div className="min-w-0 flex-1">
                                <span
                                  className={`block h-1.5 rounded ${
                                    reached ? 'bg-mint-600' : 'bg-ink-200'
                                  }`}
                                />
                                <span
                                  className={`mt-1.5 block truncate text-[11px] ${
                                    reached ? 'font-medium text-mint-700' : 'text-ink-500'
                                  }`}
                                >
                                  {info.label}
                                </span>
                              </div>
                            </li>
                          )
                        })}
                      </ol>
                    )}

                    <ul className="mt-4 space-y-2 border-t border-ink-100 pt-4">
                      {order.items?.map((item, index) => (
                        <li key={`${item.productId}-${index}`} className="flex gap-3 text-sm">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-500">
                            <Package className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-ink-800">{item.name}</p>
                            <p className="text-xs text-ink-500">
                              {formatPrice(item.price)} × {item.qty}
                            </p>
                          </div>
                          <span className="font-semibold text-ink-800">
                            {formatPrice(item.price * item.qty)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 space-y-1.5 rounded-lg bg-ink-50 p-3 text-xs text-ink-600">
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {order.address}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {order.phone}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink-100 pt-4">
                      <span className="text-base font-bold text-brand-600">
                        {formatPrice(order.totalPrice)}
                      </span>
                      <span className="text-xs text-ink-500">
                        {PAYMENT_METHOD[order.paymentMethod] || PAYMENT_METHOD.cod}
                      </span>
                      {order.paymentMethod === 'bank_transfer' && (
                        <Badge color={paymentInfo(order).color}>{paymentInfo(order).label}</Badge>
                      )}
                      <Link
                        to={`/tai-khoan/don-hang/${order.id}`}
                        className="ml-auto inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-sm font-medium text-ink-800 transition hover:bg-ink-50"
                      >
                        {awaitsTransfer(order) && !order.transferReportedAt ? 'Chuyển khoản' : 'Xem chi tiết'}
                      </Link>
                      {order.status === 'pending' && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setCancelling(order)}
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Hủy đơn
                        </Button>
                      )}
                    </div>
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
        title="Hủy đơn hàng"
        confirmText="Hủy đơn"
        message="Bạn có chắc muốn hủy đơn hàng này không?"
      />
    </>
  )
}