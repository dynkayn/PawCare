import { Helmet } from 'react-helmet-async'
import { Link, useParams } from 'react-router-dom'
import { CalendarPlus, Clock, Phone } from 'lucide-react'
import ListState from '../../components/ui/ListState'
import PageHeader from '../../components/common/PageHeader'
import NewsCard, { NewsDate, NewsTypeBadge } from '../../components/news/NewsCard'
import NewsContent from '../../components/news/NewsContent'
import { PawHeading } from '../../components/home/PawHeading'
import { useFetch } from '../../hooks/useFetch'
import { getNews, getNewsItem } from '../../api/news.api'
import { useSettings } from '../../context/SettingsContext'
import { NEWS_TYPE_LABELS, ROUTES } from '../../utils/constants'

const WORDS_PER_MINUTE = 220

function readingMinutes(content = '') {
  return Math.max(1, Math.round(content.split(/\s+/).length / WORDS_PER_MINUTE))
}

// Cot ben: cac bai moi nhat (tru bai dang doc)
function LatestNews({ currentId }) {
  const { data } = useFetch(() => getNews({ pageSize: 6 }), [])
  const items = (data?.items || []).filter((n) => n.id !== currentId).slice(0, 5)
  if (items.length === 0) return null

  return (
    <section className="rounded-3xl border border-sand-300 bg-white p-5">
      <h2 className="font-display text-lg font-extrabold uppercase text-forest-700">Bài mới nhất</h2>
      <ul className="mt-4 space-y-4">
        {items.map((n) => (
          <li key={n.id}>
            <Link to={`${ROUTES.news}/${n.id}`} className="group flex gap-3">
              <img src={n.image} alt="" loading="lazy" className="aspect-video w-28 shrink-0 self-start rounded-lg object-cover" />
              <span className="line-clamp-3 text-sm font-semibold leading-snug text-ink-800 transition group-hover:text-forest-700">
                {n.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function RelatedNews({ item }) {
  const { data } = useFetch(() => getNews({ type: item.type, pageSize: 4 }), [item.type])
  const items = (data?.items || []).filter((n) => n.id !== item.id).slice(0, 3)
  if (items.length === 0) return null

  return (
    <section className="mt-16">
      <PawHeading title="Bài viết liên quan" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((n) => (
          <NewsCard key={n.id} item={n} />
        ))}
      </div>
    </section>
  )
}

export default function NewsDetailPage() {
  const { id } = useParams()
  const { settings } = useSettings()
  const { data: item, loading, error, reload } = useFetch(() => getNewsItem(id), [id])

  return (
    <>
      <Helmet>
        <title>{item ? `${item.title} - PawCare` : 'Tin tức - PawCare'}</title>
        {item && <meta name="description" content={item.excerpt} />}
      </Helmet>

      <PageHeader
        title={item?.title || 'Tin tức'}
        crumbs={[
          { label: 'Tin tức', to: ROUTES.news },
          ...(item ? [{ label: NEWS_TYPE_LABELS[item.type], to: `${ROUTES.news}?type=${item.type}` }] : []),
          { label: item?.title || 'Bài viết' },
        ]}
      />

      <div className="container-page pb-20">
        <ListState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && !item}
          onRetry={reload}
          title="Không tìm thấy bài viết"
        >
          {item && (
            <>
              <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
                <article className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <NewsTypeBadge type={item.type} />
                    <NewsDate value={item.publishedAt} />
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {readingMinutes(item.content)} phút đọc
                    </span>
                  </div>
                  <img src={item.image} alt={item.title} className="mb-7 mt-4 aspect-video w-full rounded-3xl object-cover" />
                  <NewsContent content={item.content || item.excerpt} title={item.title} />
                </article>

                <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
                  <LatestNews currentId={item.id} />
                  <section className="rounded-3xl bg-sand-300 p-6">
                    <h2 className="font-display text-lg font-extrabold uppercase text-forest-800">Cần tư vấn cho bé?</h2>
                    <p className="mt-2 text-sm text-ink-700">Đặt lịch trực tuyến hoặc gọi PawCare để được tư vấn dịch vụ phù hợp.</p>
                    <div className="mt-4 flex flex-col gap-2.5">
                      <Link
                        to={ROUTES.booking}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-800"
                      >
                        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                        Đặt lịch ngay
                      </Link>
                      <a
                        href={`tel:${String(settings.phone || '').replace(/\s/g, '')}`}
                        className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-forest-700 px-5 py-2.5 text-sm font-bold text-forest-700 transition hover:bg-forest-700 hover:text-white"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        {settings.phone}
                      </a>
                    </div>
                  </section>
                </aside>
              </div>

              <RelatedNews item={item} />
            </>
          )}
        </ListState>
      </div>
    </>
  )
}
