import { Link } from 'react-router-dom'
import { ChevronRight, PawPrint } from 'lucide-react'
import { ROUTES } from '../../utils/constants'

// Dau trang con kieu pawiepethouse.com:
// thanh duong dan nho + tieu de in hoa xanh ngoc o giua, phia sau co dau chan mo.
// crumbs: [{ label, to? }] (khong can "Trang chu", tu them)
export default function PageHeader({ title, crumbs = [], subtitle }) {
  const items = [{ label: 'Trang chủ', to: ROUTES.home }, ...crumbs]

  return (
    <>
      <nav aria-label="Đường dẫn" className="bg-sand-100">
        <ol className="container-page flex flex-wrap items-center gap-1 py-2.5 text-xs text-ink-500">
          {items.map((item, i) => {
            const last = i === items.length - 1
            return (
              <li key={`${item.label}-${i}`} className="flex items-center gap-1">
                {item.to && !last ? (
                  <Link to={item.to} className="transition hover:text-forest-700">
                    {item.label}
                  </Link>
                ) : (
                  <span className={last ? 'font-semibold uppercase text-forest-700' : ''} aria-current={last ? 'page' : undefined}>
                    {item.label}
                  </span>
                )}
                {!last && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="relative py-10 text-center md:py-14">
        <PawPrint
          className="pointer-events-none absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 fill-forest-100/70 text-forest-100/70 md:h-36 md:w-36"
          aria-hidden="true"
        />
        <h1 className="relative font-display text-3xl font-extrabold uppercase tracking-tight text-forest-700 md:text-[2.6rem]">
          {title}
        </h1>
        {subtitle && <p className="relative mt-3 text-sm text-ink-600 md:text-base">{subtitle}</p>}
      </div>
    </>
  )
}
