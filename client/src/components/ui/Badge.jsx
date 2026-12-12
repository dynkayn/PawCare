// Badge: ho tro ca API cu (color) va API moi (tone + variant)
// tone: brand | mint | lilac | coral | honey | sky | ink | success | warning | danger | info | neutral | primary
const TONES = {
  brand: { soft: 'bg-brand-100 text-brand-700', solid: 'bg-brand-500 text-white', outline: 'border border-brand-300 text-brand-700' },
  primary: { soft: 'bg-brand-100 text-brand-700', solid: 'bg-brand-500 text-white', outline: 'border border-brand-300 text-brand-700' },
  mint: { soft: 'bg-mint-100 text-mint-700', solid: 'bg-mint-500 text-white', outline: 'border border-mint-300 text-mint-700' },
  success: { soft: 'bg-mint-100 text-mint-700', solid: 'bg-mint-600 text-white', outline: 'border border-mint-300 text-mint-700' },
  lilac: { soft: 'bg-lilac-100 text-lilac-700', solid: 'bg-lilac-500 text-white', outline: 'border border-lilac-300 text-lilac-700' },
  coral: { soft: 'bg-coral-100 text-coral-700', solid: 'bg-coral-500 text-white', outline: 'border border-coral-300 text-coral-700' },
  danger: { soft: 'bg-coral-100 text-coral-700', solid: 'bg-coral-600 text-white', outline: 'border border-coral-300 text-coral-700' },
  honey: { soft: 'bg-honey-100 text-honey-800', solid: 'bg-honey-500 text-ink-950', outline: 'border border-honey-300 text-honey-800' },
  warning: { soft: 'bg-honey-100 text-honey-800', solid: 'bg-honey-500 text-ink-950', outline: 'border border-honey-300 text-honey-800' },
  sky: { soft: 'bg-sky-100 text-sky-700', solid: 'bg-sky-500 text-white', outline: 'border border-sky-300 text-sky-700' },
  info: { soft: 'bg-sky-100 text-sky-700', solid: 'bg-sky-500 text-white', outline: 'border border-sky-300 text-sky-700' },
  ink: { soft: 'bg-ink-100 text-ink-700', solid: 'bg-ink-800 text-white', outline: 'border border-ink-300 text-ink-700' },
  neutral: { soft: 'bg-ink-100 text-ink-700', solid: 'bg-ink-800 text-white', outline: 'border border-ink-300 text-ink-700' },
}

const SIZES = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
}

export default function Badge({
  tone,
  color = 'ink',
  variant = 'soft',
  size = 'md',
  icon: Icon,
  children,
  className = '',
}) {
  const key = tone || color
  const palette = TONES[key] || TONES.ink
  const style = palette[variant] || palette.soft

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold leading-none ${SIZES[size] || SIZES.md} ${style} ${className}`}
    >
      {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
      {children}
    </span>
  )
}
