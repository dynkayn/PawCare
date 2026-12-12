import { Check } from 'lucide-react'

const STEPS = [
  { key: 'service', label: 'Chọn dịch vụ' },
  { key: 'pet', label: 'Chọn thú cưng' },
  { key: 'schedule', label: 'Ngày & giờ' },
  { key: 'confirm', label: 'Xác nhận' },
]

export default function BookingSteps({ current }) {
  const currentIndex = STEPS.findIndex((s) => s.key === current)

  return (
    <ol className="flex items-center gap-1 overflow-x-auto pb-2 hide-scrollbar">
      {STEPS.map((step, index) => {
        const isDone = index < currentIndex
        const isActive = index === currentIndex
        return (
          <li key={step.key} className="flex flex-1 items-center gap-1">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition ${
                  isDone
                    ? 'bg-mint-600 text-white'
                    : isActive
                      ? 'bg-brand-500 text-white'
                      : 'bg-ink-200 text-ink-500'
                }`}
                aria-current={isActive ? 'step' : undefined}
              >
                {isDone ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={`hidden whitespace-nowrap text-sm font-medium sm:inline ${
                  isActive ? 'text-brand-600' : 'text-ink-500'
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <span
                className={`h-0.5 flex-1 rounded ${
                  isDone ? 'bg-mint-600' : 'bg-ink-200'
                }`}
                aria-hidden="true"
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
