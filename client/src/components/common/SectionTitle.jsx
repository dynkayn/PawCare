export default function SectionTitle({ title, subtitle, align = 'left', action, className = '' }) {
  return (
    <div
      className={`mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${
        align === 'center' ? 'text-center sm:flex-col sm:items-center' : ''
      } ${className}`}
    >
      <div>
        <h2 className="text-xl font-bold text-neutral-900 md:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-neutral-600 md:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
