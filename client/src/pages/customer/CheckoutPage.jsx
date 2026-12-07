import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Banknote, CheckCircle2, Package } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import EmptyState from '../../components/ui/EmptyState'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { createOrder } from '../../api/orders.api'
import { checkoutSchema } from '../../utils/validators'
import { formatPrice } from '../../utils/format'
import { ROUTES } from '../../utils/constants'

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(null)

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
    },
  })

  async function onSubmit(values) {
    setSubmitting(true)
    try {
      const order = await createOrder({
        ...values,
        items: items.map((i) => ({ productId: i.product.id, qty: i.qty })),
      })
      clearCart()
      setDone(order)
      toast.success('Đặt hàng thành công!')
    } catch (error) {
      toast.error(error.message)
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
            <h1 className="mt-4 text-xl font-extrabold text-neutral-900 md:text-2xl">
              Cảm ơn bạn đã đặt hàng!
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              PawCare sẽ gọi điện xác nhận đơn hàng trong thời gian sớm nhất.
            </p>
            <dl className="mt-6 space-y-2 rounded-xl bg-neutral-50 p-4 text-left text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-500">Mã đơn hàng</dt>
                <dd className="font-semibold text-neutral-900">{done.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Tổng thanh toán</dt>
                <dd className="font-semibold text-primary-600">{formatPrice(done.totalPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Thanh toán</dt>
                <dd className="font-semibold text-neutral-900">Khi nhận hàng (COD)</dd>
              </div>
            </dl>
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

  if (items.length === 0) {
    return (
      <>
        <Helmet>
          <title>Thanh toán - PawCare</title>
        </Helmet>
        <div className="container-page py-12">
          <EmptyState
            icon={Package}
            title="Giỏ hàng đang trống"
            description="Bạn cần có sản phẩm trong giỏ trước khi thanh toán."
            action={{ label: 'Mua sắm ngay', onClick: () => navigate(ROUTES.products) }}
          />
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
        <h1 className="text-2xl font-extrabold text-neutral-900 md:text-3xl">Thanh toán</h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          PawCare chỉ áp dụng phương thức thanh toán khi nhận hàng (COD).
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
          <form onSubmit={handleSubmit(onSubmit)} className="card p-5 md:p-6" noValidate>
            <h2 className="text-base font-bold text-neutral-900">Thông tin nhận hàng</h2>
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

            <div className="mt-6 rounded-lg border border-secondary-200 bg-secondary-50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-secondary-800">
                <Banknote className="h-4 w-4" aria-hidden="true" />
                Thanh toán khi nhận hàng (COD)
              </p>
              <p className="mt-1 text-xs text-secondary-700">
                Bạn sẽ thanh toán trực tiếp cho nhân viên PawCare khi nhận được hàng.
              </p>
            </div>

            <Button type="submit" loading={submitting} size="lg" className="mt-6 w-full">
              Xác nhận đặt hàng
            </Button>
          </form>

          <aside className="card h-fit p-5 lg:sticky lg:top-24">
            <h2 className="text-base font-bold text-neutral-900">Tóm tắt đơn hàng</h2>
            <ul className="mt-4 space-y-3">
              {items.map((item) => (
                <li key={item.product.id} className="flex gap-3 text-sm">
                  <img
                    src={item.product.images?.[0]?.url}
                    alt={item.product.name}
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-neutral-800">{item.product.name}</p>
                    <p className="text-xs text-neutral-500">Số lượng: {item.qty}</p>
                  </div>
                  <span className="font-semibold text-neutral-800">
                    {formatPrice(
                      (item.product.salePrice ?? item.product.price) * item.qty
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-4">
              <span className="font-semibold text-neutral-800">Tổng cộng</span>
              <span className="text-lg font-extrabold text-primary-600">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}