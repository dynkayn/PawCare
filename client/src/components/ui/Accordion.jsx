import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Accordion({ items = [], allowMultiple = false, className = '' }) {
  const [open, setOpen] = useState([])

  function toggle(index) {
    setOpen((prev) => {
      if (prev.includes(index)) return prev.filter((i) => i !== index)
      if (allowMultiple) return [...prev, index]
      return [index]
    })
  }

  return (
    <div className={`divide-y divide-ink-200 rounded-xl border border-ink-200 ${className}`}>
      {items.map((item, index) => {
        const isOpen = open.includes(index)
        return (
          <div key={item.id || index}>
            <h3>
              <button
                type="button"
                onClick={() => toggle(index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left"
              >
                <span className="text-sm font-medium text-ink-800">{item.title}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-ink-500 transition ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            {isOpen && (
              <div className="px-4 pb-4 text-sm text-ink-600">{item.content}</div>
            )}
          </div>
        )
      })}
    </div>
  )
}
