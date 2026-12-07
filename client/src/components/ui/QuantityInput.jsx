import { Minus, Plus } from 'lucide-react'

export default function QuantityInput({ value = 1, onChange, min = 1, max = 99, disabled = false }) {
  function update(next) {
    const clamped = Math.min(Math.max(next, min), max)
    if (clamped !== value) onChange(clamped)
  }

  return (
    <div className="inline-flex items-center rounded-lg border border-neutral-300">
      <button
        type="button"
        onClick={() => update(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Giảm số lượng"
        className="flex h-9 w-9 items-center justify-center text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-40"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => update(Number(e.target.value) || min)}
        aria-label="Số lượng"
        className="h-9 w-12 border-x border-neutral-300 text-center text-sm focus:outline-none"
      />
      <button
        type="button"
        onClick={() => update(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Tăng số lượng"
        className="flex h-9 w-9 items-center justify-center text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-40"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
