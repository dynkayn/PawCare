import { forwardRef, useId } from 'react'

const Input = forwardRef(function Input(
  { label, error, hint, className = '', containerClassName = '', id, ...rest },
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
      <input
        id={inputId}
        ref={ref}
        className={`input-base ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''} ${className}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...rest}
      />
      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${inputId}-hint`} className="mt-1 text-xs text-ink-500">
          {hint}
        </p>
      )}
    </div>
  )
})

export default Input
