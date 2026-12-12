import { useEffect, useRef, useState } from 'react'

// Scroll reveal dung IntersectionObserver.
// - unobserve sau khi reveal (neu once) de tranh leak
// - ton trong prefers-reduced-motion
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
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }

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
  }, [once])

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
