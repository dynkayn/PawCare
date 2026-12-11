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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-card-hover">
      <Link
        to={`/san-pham/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-white p-3"
      >
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full rounded-xl object-contain transition duration-500 group-hover:scale-[1.06]"
        />
        {product.salePrice != null && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            -{Math.round((1 - product.salePrice / product.price) * 100)}%
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-semibold text-neutral-700 backdrop-blur-[1px]">
            Hết hàng
          </span>
        )}
        {!outOfStock && product.stock <= 10 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            Chỉ còn {product.stock}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 pt-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
          {product.brand}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-neutral-800">
          <Link to={`/san-pham/${product.slug}`} className="transition hover:text-primary-600">
            {product.name}
          </Link>
        </h3>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-primary-600">{formatPrice(price)}</span>
          {product.salePrice != null && (
            <span className="text-xs text-neutral-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>
        <Button
          size="sm"
          className="mt-3.5 w-full rounded-xl"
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
