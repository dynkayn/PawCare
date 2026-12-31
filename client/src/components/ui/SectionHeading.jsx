const ALIGN = {
  left: 'items-start text-left',
  center: 'items-center text-center',
  between: 'items-start text-left',
}

const TONES = {
  brand: 'from-brand-500 to-coral-500',
  mint: 'from-mint-500 to-sky-500',
  lilac: 'from-lilac-500 to-coral-400',
  ink: 'from-ink-700 to-ink-500',
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
  tone = 'brand',
  className = '',
  as: Heading = 'h2',
}) {
  const isBetween = align === 'between'

  return (
    <div
      className={`mb-8 flex flex-col gap-4 md:mb-10 ${
        isBetween ? 'sm:flex-row sm:items-end sm:justify-between' : ALIGN[align] || ALIGN.left
      } ${className}`}
    >
      <div className={align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && (
          <p className="eyebrow">
            <span className={`h-1.5 w-1.5 rounded-full bg-gradient-to-r ${TONES[tone] || TONES.brand}`} />
            {eyebrow}
          </p>
        )}
        <Heading className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl">
          {title}
        </Heading>
        <span
          className={`mt-3 block h-1 w-14 rounded-full bg-gradient-to-r ${
            TONES[tone] || TONES.brand
          } ${align === 'center' ? 'mx-auto' : ''}`}
          aria-hidden="true"
        />
        {subtitle && (
          <p className="mt-3 text-sm leading-relaxed text-ink-600 md:text-base">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
