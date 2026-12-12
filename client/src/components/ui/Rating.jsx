import { Star } from 'lucide-react'

export default function Rating({ value = 5, count, size = 16, showValue = false }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex" aria-label={`Đánh giá ${value} trên 5`}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            style={{ width: size, height: size }}
            className={i < value ? 'fill-amber-400 text-amber-400' : 'text-ink-300'}
            aria-hidden="true"
          />
        ))}
      </div>
      {showValue && <span className="text-xs font-medium text-ink-700">{value}.0</span>}
      {count != null && <span className="text-xs text-ink-500">({count} đánh giá)</span>}
    </div>
  )
}
