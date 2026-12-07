import { useState } from 'react'
import { Link } from 'react-router-dom'
import SectionTitle from '../common/SectionTitle'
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
    <section className="container-page py-12 md:py-16">
      <SectionTitle
        title={content.featuredProductsTitle || 'Sản phẩm bán chạy'}
        subtitle={content.featuredProductsSubtitle}
        action={
          <Link to={ROUTES.products}>
            <Button variant="outline" size="sm">
              Xem tất cả
            </Button>
          </Link>
        }
      />

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
            category === 'all'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-neutral-700 ring-1 ring-neutral-200 hover:bg-neutral-50'
          }`}
        >
          Tất cả
        </button>
        {CATEGORY_SLUGS.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
              category === cat.slug
                ? 'bg-primary-500 text-white'
                : 'bg-white text-neutral-700 ring-1 ring-neutral-200 hover:bg-neutral-50'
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
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {data?.items?.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
