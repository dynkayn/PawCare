import { Helmet } from 'react-helmet-async'
import { useSearchParams } from 'react-router-dom'
import { Newspaper } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import NewsCard from '../../components/news/NewsCard'
import ListState from '../../components/ui/ListState'
import Tabs from '../../components/ui/Tabs'
import Pagination from '../../components/ui/Pagination'
import { useFetch } from '../../hooks/useFetch'
import { getNews } from '../../api/news.api'
import { NEWS_TYPES, NEWS_TYPE_LABELS } from '../../utils/constants'

// 1 bai noi bat + 9 bai o trang dau; cac trang sau 10 bai
const PAGE_SIZE = 10
const TABS = [{ value: 'all', label: 'Tất cả' }, ...NEWS_TYPES]

export default function NewsPage() {
  // Giu bo loc tren URL: /tin-tuc?type=promotion&page=2
  const [params, setParams] = useSearchParams()
  const type = NEWS_TYPE_LABELS[params.get('type')] ? params.get('type') : 'all'
  const page = Math.max(1, Number(params.get('page')) || 1)

  const { data, loading, error, reload } = useFetch(
    () => getNews({ type: type === 'all' ? undefined : type, page, pageSize: PAGE_SIZE }),
    [type, page]
  )

  const items = data?.items || []
  // Trang dau: bai moi nhat hien lon o tren
  const featured = page === 1 ? items[0] : null
  const rest = featured ? items.slice(1) : items
  const totalPages = Math.ceil((data?.total || 0) / PAGE_SIZE)

  function changeType(value) {
    setParams(value === 'all' ? {} : { type: value }, { state: { keepScroll: true } })
  }

  function changePage(value) {
    const next = new URLSearchParams(params)
    next.set('page', String(value))
    setParams(next)
  }

  return (
    <>
      <Helmet>
        <title>Tin tức & Khuyến mãi - PawCare</title>
        <meta
          name="description"
          content="Tin tức, mẹo chăm sóc thú cưng và các chương trình khuyến mãi tại PawCare."
        />
      </Helmet>

      <PageHeader
        title="Tin tức & Khuyến mãi"
        subtitle="Mẹo chăm sóc thú cưng, thông tin dịch vụ và ưu đãi mới nhất từ PawCare"
        crumbs={[{ label: 'Tin tức' }]}
      />

      <div className="container-page pb-20">
        <Tabs tabs={TABS} active={type} onChange={changeType} className="mb-8" />

        <ListState
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={items.length === 0}
          icon={Newspaper}
          title="Chưa có bài viết nào"
          description="Hãy quay lại sau để xem tin tức mới nhất từ PawCare."
        >
          {featured && (
            <div className="mb-8">
              <NewsCard item={featured} featured />
            </div>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={changePage} className="mt-10" />
        </ListState>
      </div>
    </>
  )
}
