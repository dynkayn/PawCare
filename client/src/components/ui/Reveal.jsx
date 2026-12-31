import { useEffect, useRef, useState } from 'react'

// Scroll reveal dung IntersectionObserver.
// - unobserve sau khi reveal (neu once) de tranh leak
// - ton trong prefers-reduced-motion
function shouldSkipAnimation() {
  if (typeof window === 'undefined') return true
  if (typeof IntersectionObserver === 'undefined') return true
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

export default function Reveal({
  children,
  as: Tag = 'div',
  delay = 0,
  y = 24,
  once = true,
  className = '',
  ...rest
}) {
  const ref = useRef(null)
  // Giam chuyen dong hoac trinh duyet khong co IntersectionObserver thi hien ngay tu dau
  const [skipAnimation] = useState(shouldSkipAnimation)
  const [shown, setShown] = useState(skipAnimation)

  useEffect(() => {
    const node = ref.current
    if (!node || skipAnimation) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true)
            if (once) observer.unobserve(entry.target)
          } else if (!once) {
            setShown(false)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [once, skipAnimation])

  return (
    <Tag
      ref={ref}
      className={`transition-all duration-700 ease-smooth ${
        shown ? 'translate-y-0 opacity-100' : 'opacity-0'
      } ${className}`}
      style={{
        transitionDelay: shown ? `${delay}ms` : '0ms',
        transform: shown ? undefined : `translateY(${y}px)`,
      }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
