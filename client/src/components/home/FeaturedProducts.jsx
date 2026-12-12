import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import ProductCard from '../products/ProductCard'
import Button from '../ui/Button'
import Skeleton from '../ui/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { getProducts } from '../../api/products.api'
import { ROUTES, CATEGORY_SLUGS } from '../../utils/constants'
import { useHomeContent } from '../../context/HomeContentContext'

export default function FeaturedProducts() {
  const [category, setCategory] = useState('all')
  const { content } = useHomeContent()
  const { data, loading } = useFetch(
    () => getProducts({ category, pageSize: 8, sort: 'newest' }),
    [category]
  )

  return (
    <section className="bg-white section-pad">
      <div className="container-page">
        <SectionHeading
          eyebrow="Cửa hàng"
          title={content.featuredProductsTitle || 'Sản phẩm bán chạy'}
          subtitle={content.featuredProductsSubtitle}
          align="between"
          tone="coral"
          action={
            <Link to={ROUTES.products}>
              <Button variant="outline" size="sm" iconRight={ArrowRight}>
                Xem tất cả
              </Button>
            </Link>
          }
        />

        <div className="mb-6 flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {[{ slug: 'all', label: 'Tất cả' }, ...CATEGORY_SLUGS].map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              aria-pressed={category === cat.slug}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                category === cat.slug
                  ? 'bg-gradient-to-r from-brand-500 to-coral-500 text-white shadow-glow'
                  : 'bg-ink-50 text-ink-700 ring-1 ring-ink-200 hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} variant="card" className="h-72" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {data?.items?.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
