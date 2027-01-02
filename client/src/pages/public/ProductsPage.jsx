import { Helmet } from 'react-helmet-async'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Filter } from 'lucide-react'
import ProductCard from '../../components/products/ProductCard'
import ListState from '../../components/ui/ListState'
import Pagination from '../../components/ui/Pagination'
import Button from '../../components/ui/Button'
import Drawer from '../../components/ui/Drawer'
import Select from '../../components/ui/Select'
import Input from '../../components/ui/Input'
import { useFetch } from '../../hooks/useFetch'
import { useDebounce } from '../../hooks/useDebounce'
import { useCategories } from '../../hooks/useCategories'
import { getProducts } from '../../api/products.api'
import { HEALTH_GROUPS, SORT_OPTIONS, PET_TYPES, PRODUCT_PAGE_SIZE } from '../../utils/constants'

export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const categories = useCategories()
  // Tu khoa dang ap dung nam tren URL; o nhap chi giu chu dang go, cho 300ms roi moi ghi len URL
  const search = params.get('search') || ''
  const [searchInput, setSearchInput] = useState(search)
  const [filterOpen, setFilterOpen] = useState(false)
  const debouncedSearch = useDebounce(searchInput, 300)

  // URL doi tu noi khac (o tim tren menu, link danh muc, xoa bo loc) thi o nhap doi theo
  const [prevSearch, setPrevSearch] = useState(search)
  if (search !== prevSearch) {
    setPrevSearch(search)
    if (search !== debouncedSearch) setSearchInput(search)
  }

  const category = params.get('category') || 'all'
  const isHealth = category === 'thuoc' || categories.some(c => c.id === 'cat-4' && c.slug === category)
  const subcategory = isHealth ? params.get('subcategory') || '' : ''
  const petType = params.get('petType') || 'all'
  const sort = params.get('sort') || 'newest'
  const page = Number(params.get('page')) || 1
  const minPrice = params.get('minPrice') || ''
  const maxPrice = params.get('maxPrice') || ''

  const query = useMemo(
    () => ({
      category: category === 'all' ? '' : category,
      subcategory: subcategory || undefined,
      petType: petType === 'all' ? '' : petType,
      sort,
      page,
      pageSize: PRODUCT_PAGE_SIZE,
      search,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
    }),
    [category, subcategory, petType, sort, page, search, minPrice, maxPrice]
  )

  const { data, loading, error, reload } = useFetch(() => getProducts(query), [
    query.category,
    query.subcategory,
    query.petType,
    query.sort,
    query.page,
    query.search,
    query.minPrice,
    query.maxPrice,
  ])

  useEffect(() => {
    if (debouncedSearch !== search) update('search', debouncedSearch)
    // Chi chay khi nguoi dung go xong, khong chay khi URL doi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value && value !== 'all') next.set(key, value)
    else next.delete(key)
    if (key === 'category') next.delete('subcategory')
    if (key !== 'page') next.delete('page')
    // Doi so trang thi len dau danh sach, doi bo loc thi giu nguyen vi tri
    setParams(next, { replace: true, state: { keepScroll: key !== 'page' } })
  }

  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0
  const activeFilters = [category !== 'all', subcategory, petType !== 'all', minPrice, maxPrice, search].filter(
    Boolean
  ).length

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <h2 className="mb-2 text-sm font-semibold text-ink-800">Danh mục</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => update('category', 'all')}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              category === 'all'
                ? 'bg-brand-500 text-white'
                : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
            }`}
          >
            Tất cả
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => update('category', cat.slug)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                category === cat.slug
                  ? 'bg-brand-500 text-white'
                  : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {isHealth && (
        <fieldset className="space-y-1">
          <legend className="mb-2 text-sm font-semibold text-ink-800">Nhóm sản phẩm</legend>
          {[{ value: '', label: 'Tất cả nhóm' }, ...HEALTH_GROUPS].map(group => (
            <label key={group.value} className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-2 text-sm text-ink-700 hover:bg-ink-100">
              <input
                type="radio"
                className="mt-1 shrink-0 accent-brand-500"
                checked={subcategory === group.value}
                onChange={() => update('subcategory', group.value)}
              />
              {group.label}
            </label>
          ))}
        </fieldset>
      )}

      <div>
        <h2 className="mb-2 text-sm font-semibold text-ink-800">Loài thú cưng</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => update('petType', 'all')}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              petType === 'all'
                ? 'bg-brand-500 text-white'
                : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
            }`}
          >
            Tất cả
          </button>
          {PET_TYPES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => update('petType', item.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                petType === item.value
                  ? 'bg-brand-500 text-white'
                  : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-ink-800">Khoảng giá</h2>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            placeholder="Từ"
            aria-label="Giá thấp nhất"
            value={minPrice}
            onChange={(e) => update('minPrice', e.target.value)}
          />
          <Input
            type="number"
            placeholder="Đến"
            aria-label="Giá cao nhất"
            value={maxPrice}
            onChange={(e) => update('maxPrice', e.target.value)}
          />
        </div>
      </div>

      <Button
        variant="outline"
        className="w-full"
        onClick={() => {
          setParams({}, { replace: true, state: { keepScroll: true } })
          setFilterOpen(false)
        }}
      >
        Xóa tất cả bộ lọc
      </Button>
    </div>
  )

  return (
    <>
      <Helmet>
        <title>Sản phẩm cho thú cưng - PawCare</title>
        <meta
          name="description"
          content="Cửa hàng thức ăn, pate, cát vệ sinh và thuốc cho chó mèo tại PawCare."
        />
      </Helmet>

      <div className="relative overflow-hidden border-b border-ink-200 bg-ink-50">
        <div className="mesh-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative py-10 md:py-12">
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-coral-500 to-brand-500" />
            Cửa hàng
          </p>
          <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl">
            Sản phẩm
          </h1>
          <p className="mt-1.5 text-sm text-ink-600">
            {data ? `${data.total} sản phẩm` : 'Đang tải...'} · Thức ăn, pate, cát vệ sinh và thuốc
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Input
              type="search"
              placeholder="Tìm theo tên sản phẩm..."
              aria-label="Tìm kiếm sản phẩm"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              containerClassName="min-w-0 flex-1 sm:max-w-xs"
            />
            <Select
              options={SORT_OPTIONS}
              value={sort}
              onChange={(e) => update('sort', e.target.value)}
              aria-label="Sắp xếp sản phẩm"
              containerClassName="w-48"
            />
            <Button
              variant="outline"
              onClick={() => setFilterOpen(true)}
              className="lg:hidden"
              aria-label="Mở bộ lọc"
            >
              <Filter className="h-4 w-4" aria-hidden="true" />
              Lọc
              {activeFilters > 0 && ` (${activeFilters})`}
            </Button>
          </div>
        </div>
      </div>

      <div className="container-page py-8 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-3xl border border-ink-100 bg-white p-5 shadow-card">{filterPanel}</div>
          </aside>

          <div>
            <ListState
              loading={loading}
              error={error}
              isEmpty={!loading && !error && data?.items?.length === 0}
              onRetry={reload}
              title="Không tìm thấy sản phẩm"
              description="Thử xóa bớt bộ lọc hoặc tìm kiếm với từ khóa khác."
              action={{ label: 'Xóa bộ lọc', onClick: () => setParams({}, { replace: true, state: { keepScroll: true } }) }}
            >
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {data?.items?.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                className="mt-8"
                page={page}
                totalPages={totalPages}
                onChange={(p) => update('page', String(p))}
              />
            </ListState>
          </div>
        </div>
      </div>

      <Drawer open={filterOpen} onClose={() => setFilterOpen(false)} title="Bộ lọc">
        {filterPanel}
      </Drawer>
    </>
  )
}
