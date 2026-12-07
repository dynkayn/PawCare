export default function Skeleton({ className = '', variant = 'text' }) {
  if (variant === 'circle') {
    return <div className={`animate-pulse rounded-full bg-neutral-200 ${className}`} />
  }
  if (variant === 'card') {
    return <div className={`animate-pulse rounded-xl bg-neutral-200 ${className}`} />
  }
  return <div className={`animate-pulse rounded bg-neutral-200 ${className}`} />
}
