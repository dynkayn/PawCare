export default function Avatar({ name = '', src, size = 40, className = '' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-full object-cover ${className}`}
        loading="lazy"
      />
    )
  }

  return (
    <span
      style={{ width: size, height: size, fontSize: size / 2.6 }}
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-700 ${className}`}
    >
      {initials || '?'}
    </span>
  )
}
