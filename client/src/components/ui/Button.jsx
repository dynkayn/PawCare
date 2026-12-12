const VARIANTS = {
  primary:
    'bg-brand-500 text-white shadow-sm hover:bg-brand-600 hover:shadow-glow active:bg-brand-700',
  gradient:
    'bg-gradient-to-r from-brand-500 via-brand-500 to-coral-500 bg-[length:200%_100%] text-white shadow-sm hover:bg-[position:100%_50%] hover:shadow-glow active:brightness-95',
  secondary: 'bg-mint-600 text-white shadow-sm hover:bg-mint-700 active:bg-mint-800',
  lilac: 'bg-lilac-600 text-white shadow-sm hover:bg-lilac-700 hover:shadow-glow-lilac',
  outline:
    'border border-ink-200 bg-white text-ink-800 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  ghost: 'text-ink-700 hover:bg-ink-100',
  link: 'text-brand-600 underline-offset-4 hover:underline',
  danger: 'bg-coral-600 text-white shadow-sm hover:bg-coral-700',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-7 text-base gap-2.5',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  iconLeft: IconLeft,
  iconRight: IconRight,
  fullWidth = false,
  children,
  ...rest
}) {
  const isLink = variant === 'link'

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`group inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-300 ease-smooth
        active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100
        ${isLink ? '' : 'shadow-none'} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md}
        ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {!loading && IconLeft && (
        <IconLeft
          className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
      )}
      {children}
      {!loading && IconRight && (
        <IconRight
          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </button>
  )
}
