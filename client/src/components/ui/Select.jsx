import { forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'

const Select = forwardRef(function Select(
  {
    label,
    error,
    hint,
    options = [],
    placeholder,
    className = '',
    containerClassName = '',
    id,
    children,
    ...rest
  },
  ref
) {
  const autoId = useId()
  const inputId = id || rest.name || autoId
  return (
    <div className={containerClassName}>
      {label && (
        <label className="label-base" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={inputId}
          ref={ref}
          className={`input-base appearance-none pr-10 ${error ? 'border-red-500' : ''} ${className}`}
          aria-invalid={error ? 'true' : undefined}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500"
          aria-hidden="true"
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  )
})

export default Select
