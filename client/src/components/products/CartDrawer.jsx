import { Link } from 'react-router-dom'
import { Trash2, Minus, Plus } from 'lucide-react'
import Drawer from '../ui/Drawer'
import Button from '../ui/Button'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'
import { ROUTES } from '../../utils/constants'

export default function CartDrawer({ open, onClose }) {
  const { items, totalQuantity, totalPrice, setQuantity, removeItem } = useCart()

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`Giỏ hàng (${totalQuantity})`}
      footer={
        items.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">Tạm tính</span>
              <span className="text-lg font-bold text-primary-600">{formatPrice(totalPrice)}</span>
            </div>
            <Link to={ROUTES.cart} onClick={onClose}>
              <Button className="w-full" variant="outline">
                Xem giỏ hàng
              </Button>
            </Link>
            <Link to={ROUTES.checkout} onClick={onClose}>
              <Button className="w-full">Thanh toán</Button>
            </Link>
          </div>
        )
      }
    >
      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-neutral-500">
          Giỏ hàng của bạn đang trống.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.product.id} className="flex gap-3 border-b border-neutral-100 pb-3">
              <img
                src={item.product.images?.[0]?.url}
                alt={item.product.name}
                className="h-16 w-16 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-neutral-800">{item.product.name}</p>
                <p className="text-sm text-primary-600">
                  {formatPrice(item.product.salePrice ?? item.product.price)}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="inline-flex items-center rounded-lg border border-neutral-300">
                    <button
                      type="button"
                      onClick={() => setQuantity(item.product.id, item.qty - 1)}
                      aria-label="Giảm số lượng"
                      className="flex h-8 w-8 items-center justify-center text-neutral-600 hover:bg-neutral-100"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center text-sm">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.product.id, item.qty + 1)}
                      disabled={item.qty >= item.product.stock}
                      aria-label="Tăng số lượng"
                      className="flex h-8 w-8 items-center justify-center text-neutral-600 hover:bg-neutral-100 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.product.id)}
                    aria-label={`Xóa ${item.product.name}`}
                    className="ml-auto rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  )
}
