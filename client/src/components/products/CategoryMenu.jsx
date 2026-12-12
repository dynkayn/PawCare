import { Link } from 'react-router-dom'
import Drawer from '../ui/Drawer'
import { useFetch } from '../../hooks/useFetch'
import { getCategories } from '../../api/products.api'
import { ROUTES } from '../../utils/constants'
import { CATEGORY_SLUGS } from '../../utils/constants'

export default function CategoryMenu({ open, onClose }) {
  const { data: categories, loading } = useFetch(() => getCategories(), [open])

  return (
    <Drawer open={open} onClose={onClose} title="Danh mục sản phẩm">
      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded bg-ink-200" />
          ))}
        </div>
      ) : (
        <ul className="space-y-1">
          <li>
            <Link
              to={ROUTES.products}
              onClick={onClose}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink-800 transition hover:bg-ink-50 hover:text-brand-600"
            >
              Tất cả sản phẩm
            </Link>
          </li>
          {CATEGORY_SLUGS.map((cat) => {
            const info = categories?.find((c) => c.slug === cat.slug)
            return (
              <li key={cat.slug}>
                <Link
                  to={`${ROUTES.products}?category=${cat.slug}`}
                  onClick={onClose}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-ink-700 transition hover:bg-ink-50 hover:text-brand-600"
                >
                  {cat.label}
                  {info && (
                    <span className="text-xs text-ink-400">{info.productCount} sản phẩm</span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Drawer>
  )
}
