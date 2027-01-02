import { Helmet } from 'react-helmet-async'
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ShoppingCart, Check, PackageX, Heart } from 'lucide-react'
import ListState from '../../components/ui/ListState'
import Button from '../../components/ui/Button'
import Breadcrumb from '../../components/ui/Breadcrumb'
import QuantityInput from '../../components/ui/QuantityInput'
import ProductCard from '../../components/products/ProductCard'
import { useFetch } from '../../hooks/useFetch'
import { useCart } from '../../context/CartContext'
import { useCartNotify } from '../../hooks/useCartNotify'
import { useFavorite } from '../../hooks/useFavorite'
import { getProduct, getProducts } from '../../api/products.api'
import { formatPrice } from '../../utils/format'
import { ROUTES } from '../../utils/constants'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { addToCart } = useCartNotify()
  const [qty, setQty] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  const { data: product, loading, error, reload } = useFetch(() => getProduct(slug), [slug])
  const { data: related } = useFetch(
    () => (product ? getProducts({ category: product.categoryId, pageSize: 5 }) : Promise.resolve(null)),
    [product?.categoryId]
  )

  const [liked, toggleFavorite] = useFavorite(product?.id)

  function handleAdd() {
    if (!product) return
    addToCart(product, qty)
  }

  async function handleBuyNow() {
    if (!product) return
    if (await addItem(product, qty)) navigate(ROUTES.checkout)
  }

  // Mot so san pham co o anh trong (khong co url), bo qua de khong hien o vuong rong
  const images = (product?.images || []).filter((img) => img.url)
  const outOfStock = !product || product.stock <= 0
  const price = product ? (product.salePrice != null ? product.salePrice : product.price) : 0
  const relatedItems = (related?.items || []).filter((p) => p.id !== product?.id).slice(0, 4)

  return (
    <>
      <Helmet>
        <title>{product ? `${product.name} - PawCare` : 'Chi tiết sản phẩm - PawCare'}</title>
      </Helmet>

      <div className="container-page py-6 md:py-10">
        <Breadcrumb
          className="mb-6"
          items={[
            { label: 'Trang chủ', to: ROUTES.home },
            { label: 'Sản phẩm', to: ROUTES.products },
            { label: product?.name || 'Chi tiết' },
          ]}
        />

        <ListState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && !product}
          onRetry={reload}
          title="Không tìm thấy sản phẩm"
        >
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white">
                <img
                  src={images[activeImage]?.url}
                  alt={product?.name || ''}
                  className="aspect-square w-full object-contain p-4"
                />
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex gap-3">
                  {images.map((img, index) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      aria-label={`Xem ảnh ${index + 1}`}
                      className={`h-20 w-20 overflow-hidden rounded-lg border-2 transition ${
                        activeImage === index
                          ? 'border-brand-500'
                          : 'border-transparent hover:border-ink-300'
                      }`}
                    >
                      <img src={img.url} alt="" className="h-full w-full bg-white object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-ink-500">{product?.brand}</p>
              <h1 className="mt-1.5 text-2xl font-extrabold text-ink-900 md:text-3xl">
                {product?.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-extrabold text-brand-600">
                  {formatPrice(price)}
                </span>
                {product?.salePrice != null && (
                  <span className="text-base text-ink-500 line-through">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>

              <p className="mt-3 inline-flex items-center gap-1.5 text-sm">
                {outOfStock ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-red-600">
                    <PackageX className="h-4 w-4" aria-hidden="true" />
                    Tạm hết hàng
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-emerald-600">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Còn hàng ({product?.stock} sản phẩm)
                  </span>
                )}
              </p>

              <div className="mt-6 border-t border-ink-200 pt-6">
                <p className="mb-3 text-sm font-semibold text-ink-800">Số lượng</p>
                <QuantityInput
                  value={qty}
                  onChange={setQty}
                  max={Math.max(1, product?.stock ?? 1)}
                  disabled={outOfStock}
                />
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button onClick={handleAdd} disabled={outOfStock} className="flex-1">
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  Thêm vào giỏ
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleBuyNow}
                  disabled={outOfStock}
                  className="flex-1"
                >
                  Mua ngay
                </Button>
              </div>

              <button
                type="button"
                onClick={toggleFavorite}
                disabled={!product}
                aria-pressed={liked}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-ink-600 transition hover:text-coral-600"
              >
                <Heart className={`h-4 w-4 ${liked ? 'fill-current text-coral-500' : ''}`} aria-hidden="true" />
                {liked ? 'Đã yêu thích' : 'Thêm vào yêu thích'}
              </button>

              <div className="mt-7 border-t border-ink-200 pt-6">
                <h2 className="text-base font-bold text-ink-900">Mô tả sản phẩm</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                  {product?.description}
                </p>
              </div>
            </div>
          </div>

          {relatedItems.length > 0 && (
            <section className="mt-14">
              <h2 className="text-xl font-bold text-ink-900">Sản phẩm liên quan</h2>
              <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
                {relatedItems.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </section>
          )}
        </ListState>
      </div>
    </>
  )
}