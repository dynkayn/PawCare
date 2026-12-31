import { forwardRef, useId } from 'react'

const Textarea = forwardRef(function Textarea(
  { label, error, hint, rows = 4, className = '', containerClassName = '', id, ...rest },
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
      <textarea
        id={inputId}
        ref={ref}
        rows={rows}
        className={`input-base resize-y ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''} ${className}`}
        aria-invalid={error ? 'true' : undefined}
        {...rest}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  )
})

export default Textarea
