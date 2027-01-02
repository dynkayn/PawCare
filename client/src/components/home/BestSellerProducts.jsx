import { useCategories } from '../../hooks/useCategories'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { PawHeading, PawButton } from './PawHeading'
import Reveal from '../ui/Reveal'
import Skeleton from '../ui/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { getProducts } from '../../api/products.api'
import { useCartNotify } from '../../hooks/useCartNotify'
import { useHomeContent } from '../../context/HomeContentContext'
import { formatPrice } from '../../utils/format'
import { ROUTES } from '../../utils/constants'

// The san pham kieu Pawie: khung be cat, anh nen trang, ten + gia can giua
function SandProductCard({ product }) {
  const { addToCart } = useCartNotify()
  const price = product.salePrice != null ? product.salePrice : product.price
  const outOfStock = product.stock <= 0

  function handleAdd(event) {
    event.preventDefault()
    if (outOfStock) return
    addToCart(product)
  }

  return (
    <Link
      to={`/san-pham/${product.slug}`}
      className="group flex h-full flex-col rounded-2xl bg-sand-300 p-1.5 transition hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
        <img
          src={product.images?.[0]?.url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105"
        />
        {product.salePrice != null && (
          <span className="absolute left-2 top-2 rounded-full bg-forest-700 px-2 py-0.5 text-[11px] font-bold text-white">
            -{Math.round((1 - product.salePrice / product.price) * 100)}%
          </span>
        )}
        {outOfStock ? (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-bold text-ink-700">
            Hết hàng
          </span>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Thêm vào giỏ: ${product.name}`}
            className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-forest-700 text-white opacity-100 shadow transition hover:bg-forest-800 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col items-center px-2 pb-3 pt-3 text-center">
        <h3 className="line-clamp-2 text-sm font-semibold uppercase leading-snug text-ink-800">
          {product.name}
        </h3>
        <p className="mt-auto pt-2 font-display text-base font-extrabold text-forest-700">
          {formatPrice(price)}
          {product.salePrice != null && (
            <span className="ml-1.5 text-xs font-semibold text-ink-500 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </p>
      </div>
    </Link>
  )
}

export default function BestSellerProducts() {
  const [category, setCategory] = useState('all')
  const { content } = useHomeContent()
  const categories = useCategories()
  const { data, loading } = useFetch(
    () => getProducts({ category, pageSize: 8, sort: 'newest' }),
    [category]
  )
  const items = data?.items || []

  return (
    <section className="relative overflow-hidden py-16 md:py-20">
      {/* Hinh ve thu cung hai ben tieu de */}
      <img src="/images/pawcare/trangchu/thu-cung-1.webp" alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute left-[2%] top-6 hidden w-[clamp(300px,25vw,420px)] xl:block" />
      <img src="/images/pawcare/trangchu/thu-cung-2.webp" alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute right-[3%] top-6 hidden w-[clamp(240px,21vw,320px)] xl:block" />

      <div className="container-page relative">
        <PawHeading title={content.featuredProductsTitle || 'Sản phẩm bán chạy'} subtitle={content.featuredProductsSubtitle} className="mx-auto !mb-8 xl:max-w-[560px]" />

        <div className="mb-10 flex justify-start gap-2 overflow-x-auto pb-1 hide-scrollbar md:justify-center">
          {[{ slug: 'all', name: 'Tất cả' }, ...categories].map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              aria-pressed={category === cat.slug}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold uppercase transition ${
                category === cat.slug
                  ? 'bg-sand-300 text-forest-800'
                  : 'border border-dashed border-sand-500 text-ink-700 hover:bg-sand-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} variant="card" className="h-80" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-500">Chưa có sản phẩm trong danh mục này.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {items.map((product, i) => (
              <Reveal key={product.id} delay={(i % 4) * 60}>
                <SandProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <PawButton to={ROUTES.products}>Xem thêm sản phẩm</PawButton>
        </div>
      </div>
    </section>
  )
}
