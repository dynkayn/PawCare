import { Link } from 'react-router-dom'
import { ShoppingCart, Heart } from 'lucide-react'
import { useState } from 'react'
import { formatPrice } from '../../utils/format'
import { useCartNotify } from '../../hooks/useCartNotify'
import { useFavorite } from '../../hooks/useFavorite'

export default function ProductCard({ product }) {
  const { addToCart } = useCartNotify()
  const [adding, setAdding] = useState(false)
  const [liked, toggleFavorite] = useFavorite(product.id)
  const price = product.salePrice != null ? product.salePrice : product.price
  const outOfStock = product.stock <= 0
  const image = product.images?.[0]?.url
  const discount =
    product.salePrice != null
      ? Math.round((1 - product.salePrice / product.price) * 100)
      : 0

  async function handleAdd(event) {
    event.preventDefault()
    if (outOfStock) return
    setAdding(true)
    await addToCart(product)
    setAdding(false)
  }

  function handleLike(event) {
    event.preventDefault()
    toggleFavorite()
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card transition-all duration-300 ease-smooth hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-lift">
      <Link
        to={`/san-pham/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-white p-4"
      >
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full rounded-xl object-contain transition-transform duration-500 ease-smooth group-hover:scale-[1.07]"
        />

        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-coral-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-glow">
            -{discount}%
          </span>
        )}

        {/* Nut yeu thich */}
        <button
          type="button"
          onClick={handleLike}
          aria-label={liked ? `Bỏ yêu thích ${product.name}` : `Yêu thích ${product.name}`}
          aria-pressed={liked}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition-all duration-300 ${
            liked
              ? 'border-coral-300 bg-coral-500 text-white'
              : 'border-white/70 bg-white/80 text-ink-500 hover:border-coral-300 hover:text-coral-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>

        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/75 text-sm font-bold text-ink-700 backdrop-blur-[1px]">
            Hết hàng
          </span>
        )}
        {!outOfStock && product.stock <= 10 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-honey-500 px-2.5 py-1 text-[11px] font-bold text-ink-950 shadow-sm">
            Chỉ còn {product.stock}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 pt-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
          {product.brand}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-ink-800">
          <Link to={`/san-pham/${product.slug}`} className="transition hover:text-brand-600">
            {product.name}
          </Link>
        </h3>

        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="font-display text-lg font-extrabold text-brand-600">
            {formatPrice(price)}
          </span>
          {product.salePrice != null && (
            <span className="text-xs text-ink-500 line-through">{formatPrice(product.price)}</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock || adding}
          aria-label={`${outOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}: ${product.name}`}
          className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-50 text-sm font-bold text-brand-700 transition-all duration-300
            hover:bg-gradient-to-r hover:from-brand-500 hover:to-coral-500 hover:text-white hover:shadow-glow
            active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-400 disabled:hover:shadow-none"
        >
          {adding ? (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
          ) : (
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{outOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}</span>
        </button>
      </div>
    </article>
  )
}
