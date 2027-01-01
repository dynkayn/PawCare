import { Helmet } from 'react-helmet-async'
import { useNavigate } from 'react-router-dom'
import ListState from '../../components/ui/ListState'
import ProductCard from '../../components/products/ProductCard'
import { useFavorites } from '../../context/FavoritesContext'
import { ROUTES } from '../../utils/constants'

export default function MyFavoritesPage() {
  const { items, loading, error, reload } = useFavorites()
  const navigate = useNavigate()

  return (
    <>
      <Helmet>
        <title>Sản phẩm yêu thích - PawCare</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <h1 className="text-2xl font-extrabold text-ink-900 md:text-3xl">Sản phẩm yêu thích</h1>
        <p className="mt-1.5 text-sm text-ink-600">Bấm vào trái tim để bỏ sản phẩm khỏi danh sách.</p>

        <div className="mt-8">
          <ListState
            loading={loading}
            error={error}
            isEmpty={!loading && !error && items.length === 0}
            onRetry={reload}
            title="Chưa có sản phẩm yêu thích"
            description="Bấm vào trái tim trên sản phẩm để lưu lại xem sau."
            action={{ label: 'Xem sản phẩm', onClick: () => navigate(ROUTES.products) }}
          >
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </ListState>
        </div>
      </div>
    </>
  )
}
