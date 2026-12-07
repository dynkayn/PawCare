import { forwardRef } from 'react'

const DatePicker = forwardRef(function DatePicker(
  { label, error, hint, min, className = '', containerClassName = '', id, ...rest },
  ref
) {
  const inputId = id || rest.name
  return (
    <div className={containerClassName}>
      {label && (
        <label className="label-base" htmlFor={inputId}>
          {label}
        </label>
      )}
      <input
        id={inputId}
        ref={ref}
        type="date"
        min={min}
        className={`input-base ${error ? 'border-red-500' : ''} ${className}`}
        {...rest}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </div>
  )
})

export default DatePicker
