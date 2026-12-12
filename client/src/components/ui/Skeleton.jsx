export default function Skeleton({ className = '', variant = 'text' }) {
  if (variant === 'circle') {
    return <div className={`shimmer rounded-full bg-ink-200/70 ${className}`} aria-hidden="true" />
  }
  if (variant === 'card') {
    return <div className={`shimmer rounded-3xl bg-ink-200/70 ${className}`} aria-hidden="true" />
  }
  return <div className={`shimmer rounded-lg bg-ink-200/70 ${className}`} aria-hidden="true" />
}
