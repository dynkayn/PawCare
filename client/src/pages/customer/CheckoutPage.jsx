import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Banknote, CheckCircle2, Package, QrCode } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import EmptyState from '../../components/ui/EmptyState'
import ListState from '../../components/ui/ListState'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/SettingsContext'
import TransferPanel from '../../components/orders/TransferPanel'
import { createOrder } from '../../api/orders.api'
import { checkoutSchema } from '../../utils/validators'
import { formatPrice } from '../../utils/format'
import { PAYMENT_METHOD, isTransfer } from '../../utils/payment'
import { ROUTES } from '../../utils/constants'

const METHODS = [
  { value: 'cod', icon: Banknote, hint: 'Trả tiền cho nhân viên PawCare khi nhận được hàng.' },
  { value: 'bank_transfer', icon: QrCode, hint: 'Quét mã QR sau khi đặt. PawCare giao hàng khi nhận được tiền.' },
]

export default function CheckoutPage() {
  const { settings } = useSettings()
  const { items, totalPrice, loading, error, finishOrder, refreshCart, reloadCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(null)

  useEffect(refreshCart, [refreshCart])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      address: '',
      note: '',
      paymentMethod: 'cod',
    },
  })

  async function onSubmit(values) {
    setSubmitting(true)
    try {
      const order = await createOrder({
        ...values,
        items: items.map((i) => ({ productId: i.product.id, qty: i.qty })),
      })
      finishOrder()
      setDone(order)
      // Nut dat hang nam cuoi trang: dua khach len dau de thay loi cam on va ma QR
      window.scrollTo({ top: 0, behavior: 'instant' })
      toast.success('Đặt hàng thành công!')
    } catch (err) {
      toast.error(err.message)
      // Thuong la vua het hang: lay lai ton kho moi nhat
      refreshCart()
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <>
        <Helmet>
          <title>Đặt hàng thành công - PawCare</title>
        </Helmet>
        <div className="container-page py-12 md:py-20">
          <div className="card mx-auto max-w-lg p-8 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" aria-hidden="true" />
            <h1 className="mt-4 text-xl font-extrabold text-ink-900 md:text-2xl">
              Cảm ơn bạn đã đặt hàng!
            </h1>
            <p className="mt-2 text-sm text-ink-600">
              {isTransfer(done) && done.paymentStatus !== 'paid'
                ? 'Đơn đã được giữ hàng. Bạn chuyển khoản theo thông tin bên dưới để PawCare giao hàng nhé.'
                : 'PawCare sẽ gọi điện xác nhận đơn hàng trong thời gian sớm nhất.'}
            </p>
            <dl className="mt-6 space-y-2 rounded-xl bg-ink-50 p-4 text-left text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Mã đơn hàng</dt>
                <dd className="font-semibold text-ink-900">{done.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Tổng thanh toán</dt>
                <dd className="font-semibold text-brand-600">{formatPrice(done.totalPrice)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">Thanh toán</dt>
                <dd className="text-right font-semibold text-ink-900">{PAYMENT_METHOD[done.paymentMethod] || PAYMENT_METHOD.cod}</dd>
              </div>
            </dl>
            <div className="mt-4 empty:hidden">
              <TransferPanel order={done} onChange={setDone} />
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to={ROUTES.orders}>
                <Button>Xem đơn hàng của tôi</Button>
              </Link>
              <Link to={ROUTES.products}>
                <Button variant="outline">Tiếp tục mua sắm</Button>
              </Link>
            </div>
          </div>
        </div>
      </>
    )
  }

  if (loading || error || items.length === 0) {
    return (
      <>
        <Helmet>
          <title>Thanh toán - PawCare</title>
        </Helmet>
        <div className="container-page py-8 md:py-12">
          <h1 className="mb-6 text-2xl font-extrabold text-ink-900 md:text-3xl">Thanh toán</h1>
          <ListState loading={loading} error={error} onRetry={reloadCart}>
            <EmptyState
              icon={Package}
              title="Giỏ hàng đang trống"
              description="Bạn cần có sản phẩm trong giỏ trước khi thanh toán."
              action={{ label: 'Mua sắm ngay', onClick: () => navigate(ROUTES.products) }}
            />
          </ListState>
        </div>
      </>
    )
  }

  return (
    <>
      <Helmet>
        <title>Thanh toán - PawCare</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <h1 className="text-2xl font-extrabold text-ink-900 md:text-3xl">Thanh toán</h1>
        <p className="mt-1.5 text-sm text-ink-600">
          Kiểm tra thông tin nhận hàng và chọn cách thanh toán.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <form onSubmit={handleSubmit(onSubmit)} className="card p-5 md:p-6" noValidate>
            <h2 className="text-base font-bold text-ink-900">Thông tin nhận hàng</h2>
            <div className="mt-5 space-y-4">
              <Input
                label="Họ và tên"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Số điện thoại"
                type="tel"
                error={errors.phone?.message}
                {...register('phone')}
              />
              <Textarea
                label="Địa chỉ nhận hàng"
                rows={3}
                placeholder="Số nhà, đường, phường, quận, tỉnh/thành"
                error={errors.address?.message}
                {...register('address')}
              />
              <Textarea
                label="Ghi chú cho đơn hàng (không bắt buộc)"
                rows={2}
                error={errors.note?.message}
                {...register('note')}
              />
            </div>

            <fieldset className="mt-6">
              <legend className="text-base font-bold text-ink-900">Cách thanh toán</legend>
              <div className="mt-3 space-y-3">
                {METHODS.filter((m) => m.value === 'cod' || settings.bankAccount).map(({ value, icon: Icon, hint }) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-ink-200 p-4 transition hover:border-brand-300 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50"
                  >
                    <input type="radio" value={value} className="mt-0.5 h-4 w-4 accent-brand-600" {...register('paymentMethod')} />
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                        <Icon className="h-4 w-4 text-brand-600" aria-hidden="true" />
                        {PAYMENT_METHOD[value]}
                      </span>
                      <span className="mt-1 block text-xs text-ink-600">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <Button type="submit" loading={submitting} size="lg" className="mt-6 w-full">
              Xác nhận đặt hàng
            </Button>
          </form>

          <aside className="card h-fit p-5 lg:sticky lg:top-24">
            <h2 className="text-base font-bold text-ink-900">Tóm tắt đơn hàng</h2>
            <ul className="mt-4 space-y-3">
              {items.map((item) => (
                <li key={item.product.id} className="flex gap-3 text-sm">
                  <img
                    src={item.product.images?.[0]?.url}
                    alt={item.product.name}
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink-800">{item.product.name}</p>
                    <p className="text-xs text-ink-500">Số lượng: {item.qty}</p>
                  </div>
                  <span className="font-semibold text-ink-800">
                    {formatPrice(
                      (item.product.salePrice ?? item.product.price) * item.qty
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-ink-200 pt-4">
              <span className="font-semibold text-ink-800">Tổng cộng</span>
              <span className="text-lg font-extrabold text-brand-600">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}