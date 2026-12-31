import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { formatDate } from '../../utils/format'
import { NEWS_TYPE_LABELS, ROUTES } from '../../utils/constants'

export function NewsTypeBadge({ type }) {
  return (
    <span className="inline-flex w-fit rounded-full bg-forest-700 px-3 py-1 text-xs font-bold text-white">
      {NEWS_TYPE_LABELS[type] || 'Tin tức'}
    </span>
  )
}

export function NewsDate({ value }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
      <time dateTime={value}>{formatDate(value)}</time>
    </span>
  )
}

// The bai viet. featured: bai moi nhat, anh lon ben trai va chu ben phai (tu man hinh lg)
export default function NewsCard({ item, featured = false }) {
  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sand-300 bg-white transition hover:shadow-lift ${
        featured ? 'lg:grid lg:grid-cols-[1.4fr_1fr]' : ''
      }`}
    >
      <div className="aspect-video overflow-hidden bg-sand-100">
        <img
          src={item.image}
          alt=""
          loading={featured ? 'eager' : 'lazy'}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className={`flex flex-1 flex-col p-5 ${featured ? 'lg:justify-center lg:p-8' : ''}`}>
        <div className="flex flex-wrap items-center gap-3">
          <NewsTypeBadge type={item.type} />
          <NewsDate value={item.publishedAt} />
        </div>
        <h2
          className={`mt-3 font-bold leading-snug text-ink-900 transition group-hover:text-forest-700 ${
            featured ? 'text-xl lg:text-2xl' : 'text-base'
          }`}
        >
          {/* Lop phu cua lien ket lam ca the bam duoc */}
          <Link to={`${ROUTES.news}/${item.id}`} className="after:absolute after:inset-0 after:content-['']">
            {item.title}
          </Link>
        </h2>
        <p className={`mt-2 text-sm leading-relaxed text-ink-600 ${featured ? 'line-clamp-5' : 'line-clamp-3'}`}>
          {item.excerpt}
        </p>
        <span className="mt-auto pt-4 text-sm font-bold text-forest-700" aria-hidden="true">
          Đọc tiếp →
        </span>
      </div>
    </article>
  )
}
