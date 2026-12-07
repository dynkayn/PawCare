import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { formatPrice } from '../../utils/format'
import { useCart } from '../../context/CartContext'
import Button from '../ui/Button'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const [adding, setAdding] = useState(false)
  const price = product.salePrice != null ? product.salePrice : product.price
  const outOfStock = product.stock <= 0
  const image = product.images?.[0]?.url

  function handleAdd(event) {
    event.preventDefault()
    if (outOfStock) return
    setAdding(true)
    addItem(product, 1)
    toast.success(`Đã thêm "${product.name}" vào giỏ hàng`)
    setAdding(false)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover">
      <Link to={`/san-pham/${product.slug}`} className="relative block aspect-square overflow-hidden bg-neutral-100">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {product.salePrice != null && (
          <span className="absolute left-2 top-2 rounded-md bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
            -{Math.round((1 - product.salePrice / product.price) * 100)}%
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-neutral-900/60 text-sm font-semibold text-white">
            Hết hàng
          </span>
        )}
        {!outOfStock && product.stock <= 10 && (
          <span className="absolute bottom-2 left-2 rounded-md bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white">
            Chỉ còn {product.stock}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <p className="text-[11px] uppercase tracking-wide text-neutral-400">{product.brand}</p>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-neutral-800">
          <Link to={`/san-pham/${product.slug}`} className="transition hover:text-primary-600">
            {product.name}
          </Link>
        </h3>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-primary-600">{formatPrice(price)}</span>
          {product.salePrice != null && (
            <span className="text-xs text-neutral-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>
        <Button
          size="sm"
          className="mt-3 w-full"
          onClick={handleAdd}
          disabled={outOfStock}
          loading={adding}
          aria-label={`Thêm ${product.name} vào giỏ hàng`}
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          {outOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
        </Button>
      </div>
    </article>
  )
}
