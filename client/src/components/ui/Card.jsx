const SURFACES = {
  flat: 'rounded-3xl border border-ink-100 bg-white',
  elevated: 'rounded-3xl border border-ink-100 bg-white shadow-card',
  glass: 'rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl',
  gradient: 'rounded-3xl bg-gradient-to-br from-brand-500 to-coral-500 text-white shadow-glow',
  muted: 'rounded-3xl border border-ink-100 bg-ink-50',
}

export default function Card({
  children,
  className = '',
  hover = false,
  surface = 'elevated',
  as: Tag = 'div',
  ...rest
}) {
  return (
    <Tag
      className={`${SURFACES[surface] || SURFACES.elevated} ${
        hover
          ? 'transition duration-300 ease-smooth hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-lift'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}
