import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import Button from '../../components/ui/Button'
import QuantityInput from '../../components/ui/QuantityInput'
import EmptyState from '../../components/ui/EmptyState'
import Breadcrumb from '../../components/ui/Breadcrumb'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'
import { ROUTES } from '../../utils/constants'

export default function CartPage() {
  const { items, totalQuantity, totalPrice, setQuantity, removeItem, clearCart } = useCart()

  return (
    <>
      <Helmet>
        <title>Giỏ hàng - PawCare</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <Breadcrumb
          className="mb-6"
          items={[
            { label: 'Trang chủ', to: ROUTES.home },
            { label: 'Giỏ hàng' },
          ]}
        />
        <h1 className="text-2xl font-extrabold text-neutral-900 md:text-3xl">Giỏ hàng</h1>

        {items.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="Giỏ hàng đang trống"
              description="Hãy chọn thêm sản phẩm cho bé cưng của bạn nhé."
              action={{ label: 'Mua sắm ngay', to: ROUTES.products }}
            />
            <div className="mt-4 text-center">
              <Link to={ROUTES.products}>
                <Button variant="outline">Tiếp tục mua sắm</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="card flex gap-4 p-3.5"
                >
                  <img
                    src={item.product.images?.[0]?.url}
                    alt={item.product.name}
                    loading="lazy"
                    className="h-24 w-24 shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      to={`/san-pham/${item.product.slug}`}
                      className="text-sm font-semibold text-neutral-800 hover:text-primary-600"
                    >
                      {item.product.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-neutral-500">{item.product.brand}</p>
                    <p className="mt-1 text-sm font-bold text-primary-600">
                      {formatPrice(item.product.salePrice ?? item.product.price)}
                    </p>
                    <div className="mt-auto flex items-center gap-3 pt-2">
                      <QuantityInput
                        value={item.qty}
                        onChange={(q) => setQuantity(item.product.id, q)}
                        max={Math.max(1, item.product.stock)}
                      />
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        aria-label={`Xóa ${item.product.name}`}
                        className="ml-auto rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-600">
                Xóa tất cả sản phẩm
              </Button>
            </div>

            <aside className="card h-fit p-5 lg:sticky lg:top-24">
              <h2 className="text-base font-bold text-neutral-900">Tóm tắt đơn hàng</h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Số lượng sản phẩm</dt>
                  <dd className="font-medium text-neutral-800">{totalQuantity}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Phí vận chuyển</dt>
                  <dd className="font-medium text-neutral-800">Miễn phí</dd>
                </div>
                <div className="flex justify-between border-t border-neutral-200 pt-3">
                  <dt className="font-semibold text-neutral-800">Tổng cộng</dt>
                  <dd className="text-lg font-extrabold text-primary-600">{formatPrice(totalPrice)}</dd>
                </div>
              </dl>
              <Link to={ROUTES.checkout} className="mt-5 block">
                <Button className="w-full">Thanh toán khi nhận hàng</Button>
              </Link>
              <Link to={ROUTES.products} className="mt-2 block">
                <Button variant="outline" className="w-full">
                  Tiếp tục mua sắm
                </Button>
              </Link>
            </aside>
          </div>
        )}
      </div>
    </>
  )
}
