const TONES = {
  brand: 'bg-brand-50 text-brand-600',
  mint: 'bg-mint-50 text-mint-600',
  lilac: 'bg-lilac-50 text-lilac-600',
  coral: 'bg-coral-50 text-coral-600',
  honey: 'bg-honey-50 text-honey-600',
  sky: 'bg-sky-50 text-sky-600',
}

// Stat: so lieu lon co icon. Dung o hero (nen toi) hoac admin (nen sang).
export default function Stat({
  icon: Icon,
  value,
  label,
  tone = 'brand',
  theme = 'light',
  className = '',
}) {
  const isDark = theme === 'dark'

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {Icon && (
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
            isDark ? 'bg-white/15 text-white' : TONES[tone] || TONES.brand
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <p
          className={`font-display text-xl font-extrabold leading-tight tracking-tight md:text-2xl ${
            isDark ? 'text-white' : 'text-ink-900'
          }`}
        >
          {value}
        </p>
        <p className={`text-xs ${isDark ? 'text-white/70' : 'text-ink-500'}`}>{label}</p>
      </div>
    </div>
  )
}
