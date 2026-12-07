import { forwardRef } from 'react'

const Checkbox = forwardRef(function Checkbox(
  { label, error, hint, id, className = '', containerClassName = '', ...rest },
  ref
) {
  const inputId = id || rest.name
  return (
    <div className={containerClassName}>
      <div className="flex items-start gap-2">
        <input
          id={inputId}
          ref={ref}
          type="checkbox"
          className={`mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 ${className}`}
          {...rest}
        />
        {label && (
          <label className="text-sm text-neutral-700" htmlFor={inputId}>
            {label}
          </label>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </div>
  )
})

export default Checkbox
