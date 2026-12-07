import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page = 1, totalPages = 1, onChange, className = '' }) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const windowSize = 2
  const visible = pages.filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= windowSize
  )

  return (
    <nav className={`flex items-center justify-center gap-1 ${className}`} aria-label="Phân trang">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Trang trước"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {visible.map((p, index) => {
        const gap = index > 0 && p - visible[index - 1] > 1
        return (
          <span key={p} className="flex items-center gap-1">
            {gap && <span className="px-1 text-neutral-400">…</span>}
            <button
              type="button"
              onClick={() => onChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={`h-9 min-w-9 rounded-lg px-2 text-sm font-medium transition ${
                p === page
                  ? 'bg-primary-500 text-white'
                  : 'border border-neutral-300 text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {p}
            </button>
          </span>
        )
      })}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Trang sau"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
