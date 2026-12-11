import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Package, MapPin, Phone, User, StickyNote, XCircle, CreditCard } from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import ListState from '../../components/ui/ListState'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useFetch } from '../../hooks/useFetch'
import { getOrder, cancelOrder } from '../../api/orders.api'
import { ORDER_STATUS, PAYMENT_STATUS, ROUTES } from '../../utils/constants'
import { formatPrice, formatDateTime } from '../../utils/format'

const TIMELINE = ['pending', 'shipping', 'completed']

export default function OrderDetailPage() {
  const { id } = useParams()
  const [confirming, setConfirming] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)
  const { data: order, loading, error, reload } = useFetch(() => getOrder(id), [id])

  async function handleCancel() {
    setCancelLoading(true)
    try {
      await cancelOrder(id)
      toast.success('Đã hủy đơn hàng')
      setConfirming(false)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCancelLoading(false)
    }
  }

  const statusInfo = ORDER_STATUS[order?.status] || ORDER_STATUS.pending
  const paymentInfo = PAYMENT_STATUS[order?.paymentStatus] || PAYMENT_STATUS.unpaid
  const currentStep = TIMELINE.indexOf(order?.status)

  return (
    <>
      <Helmet>
        <title>{order ? `Đơn ${order.id} - PawCare` : 'Chi tiết đơn hàng - PawCare'}</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <Link
          to={ROUTES.orders}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-primary-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách đơn hàng
        </Link>

        <ListState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && !order}
          onRetry={reload}
          title="Không tìm thấy đơn hàng"
          description="Đơn hàng không tồn tại hoặc không thuộc tài khoản của bạn."
        >
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <article className="card p-4 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h1 className="text-lg font-extrabold text-neutral-900 md:text-xl">
                      Đơn #{order?.id}
                    </h1>
                    <p className="mt-1 text-xs text-neutral-500">
                      Đặt lúc {formatDateTime(order?.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge color={statusInfo.color}>{statusInfo.label}</Badge>
                    <Badge color={paymentInfo.color}>{paymentInfo.label}</Badge>
                  </div>
                </div>

                {order?.status !== 'cancelled' && (
                  <ol className="mt-6 flex items-center gap-1">
                    {TIMELINE.map((step, index) => {
                      const info = ORDER_STATUS[step]
                      const reached = index <= currentStep
                      return (
                        <li key={step} className="flex flex-1 items-center gap-1">
                          <div className="min-w-0 flex-1">
                            <span
                              className={`block h-1.5 rounded ${
                                reached ? 'bg-secondary-600' : 'bg-neutral-200'
                              }`}
                            />
                            <span
                              className={`mt-1.5 block truncate text-[11px] ${
                                reached ? 'font-medium text-secondary-700' : 'text-neutral-400'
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
              </article>

              <article className="card p-4 md:p-6">
                <h2 className="text-base font-bold text-neutral-900">Sản phẩm trong đơn</h2>
                <ul className="mt-4 divide-y divide-neutral-100">
                  {order?.items?.map((item, index) => (
                    <li key={`${item.productId}-${index}`} className="flex gap-3 py-3 text-sm">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-400">
                        <Package className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-neutral-800">{item.name}</p>
                        <p className="text-xs text-neutral-500">
                          {formatPrice(item.price)} × {item.qty}
                        </p>
                      </div>
                      <span className="font-semibold text-neutral-800">
                        {formatPrice(item.price * item.qty)}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <aside className="space-y-6">
              <article className="card p-4 md:p-5">
                <h2 className="text-base font-bold text-neutral-900">Địa chỉ nhận hàng</h2>
                <ul className="mt-3 space-y-2 text-sm text-neutral-600">
                  <li className="flex items-start gap-2">
                    <User className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {order?.name}
                  </li>
                  <li className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {order?.phone}
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {order?.address}
                  </li>
                  {order?.note && (
                    <li className="flex items-start gap-2">
                      <StickyNote className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      {order.note}
                    </li>
                  )}
                </ul>
              </article>

              <article className="card p-4 md:p-5">
                <h2 className="text-base font-bold text-neutral-900">Thanh toán</h2>
                <div className="mt-3 flex items-center gap-2 text-sm text-neutral-600">
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  Thanh toán khi nhận hàng (COD)
                </div>
                <div className="mt-4 flex items-baseline justify-between border-t border-neutral-100 pt-4">
                  <span className="text-sm text-neutral-600">Tổng cộng</span>
                  <span className="text-xl font-extrabold text-primary-600">
                    {formatPrice(order?.totalPrice || 0)}
                  </span>
                </div>
                {order?.status === 'pending' && (
                  <Button
                    variant="danger"
                    className="mt-4 w-full"
                    onClick={() => setConfirming(true)}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Hủy đơn hàng
                  </Button>
                )}              </article>
            </aside>
          </div>
        </ListState>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={handleCancel}
        loading={cancelLoading}
        danger
        title="Hủy đơn hàng"
        confirmText="Hủy đơn"
        message="Bạn có chắc muốn hủy đơn hàng này không? Số lượng sản phẩm sẽ được hoàn lại kho."
      />
    </>
  )
}
