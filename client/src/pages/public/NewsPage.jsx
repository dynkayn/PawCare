import { Helmet } from 'react-helmet-async'
import { Tag, Newspaper } from 'lucide-react'
import SectionTitle from '../../components/common/SectionTitle'
import EmptyState from '../../components/ui/EmptyState'
import { formatDate } from '../../utils/format'
import { NEWS } from '../../data/news'

export default function NewsPage() {
  return (
    <>
      <Helmet>
        <title>Tin tức & Khuyến mãi - PawCare</title>
        <meta
          name="description"
          content="Tin tức, mẹo chăm sóc thú cưng và các chương trình khuyến mãi tại PawCare."
        />
      </Helmet>

      <div className="border-b border-ink-200 bg-white">
        <div className="container-page py-8 md:py-12">
          <SectionTitle
            title="Tin tức & Khuyến mãi"
            subtitle="Cập nhật mẹo chăm sóc thú cưng và ưu đãi mới nhất từ PawCare"
          />
        </div>
      </div>

      <div className="container-page py-10 md:py-14">
        {NEWS.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Chưa có bài viết nào"
            description="Hãy quay lại sau để xem tin tức mới nhất từ PawCare."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {NEWS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card transition hover:shadow-card-hover"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-5">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                    <Tag className="h-3 w-3" aria-hidden="true" />
                    {item.type === 'promotion' ? 'Khuyến mãi' : 'Tin tức'}
                  </span>
                  <h2 className="mt-3 text-base font-bold text-ink-900">{item.title}</h2>
                  <p className="mt-1.5 line-clamp-3 text-sm text-ink-600">{item.excerpt}</p>
                  <p className="mt-auto pt-4 text-xs text-ink-400">
                    {formatDate(item.publishedAt)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
