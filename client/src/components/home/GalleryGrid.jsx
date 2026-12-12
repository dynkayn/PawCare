import { useCallback, useEffect, useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import { useHomeContent } from '../../context/HomeContentContext'

const FALLBACK_IMAGES = [
  '/images/pawie/gallery-1.png',
  '/images/pawie/gallery-2.jpg',
  '/images/pawie/gallery-3.png',
  '/images/pawie/hero-1.png',
  '/images/pawie/hero-2.png',
  '/images/pawie/pet-1.png',
]

export default function GalleryGrid() {
  const { content } = useHomeContent()
  const [active, setActive] = useState(null)
  const images = content.galleryImages?.length ? content.galleryImages : FALLBACK_IMAGES
  const total = images.length

  const close = useCallback(() => setActive(null), [])
  const prev = useCallback(
    () => setActive((i) => (i === null ? null : (i - 1 + total) % total)),
    [total]
  )
  const next = useCallback(
    () => setActive((i) => (i === null ? null : (i + 1) % total)),
    [total]
  )

  // Dieu khien ban phim khi lightbox mo
  useEffect(() => {
    if (active === null) return

    function onKeyDown(event) {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowLeft') prev()
      if (event.key === 'ArrowRight') next()
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [active, close, prev, next])

  // Bentao: o dau tien chiem 2x2
  function cellClass(index) {
    if (index === 0) return 'col-span-2 row-span-2'
    return ''
  }

  return (
    <section className="bg-white section-pad">
      <div className="container-page">
        <SectionHeading
          eyebrow="Không gian"
          title={content.galleryTitle || 'Không gian cửa hàng'}
          subtitle={content.gallerySubtitle}
          align="center"
          tone="lilac"
        />

        <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[180px] md:grid-cols-4 md:gap-4">
          {images.slice(0, 7).map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Xem ảnh không gian ${index + 1}/${total}`}
              className={`group relative overflow-hidden rounded-3xl bg-ink-100 ${cellClass(index)}`}
            >
              <img
                src={src}
                alt={`Không gian PawCare ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-110"
              />
              <span
                className="absolute inset-0 bg-gradient-to-t from-ink-950/65 via-ink-950/0 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden="true"
              />
              <span
                className="absolute inset-x-4 bottom-4 translate-y-3 text-left text-sm font-semibold text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                aria-hidden="true"
              >
                Không gian PawCare · {index + 1}
              </span>
            </button>
          ))}
        </div>
      </div>

      {active !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/92 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh không gian cửa hàng"
        >
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            onClick={close}
            aria-label="Đóng"
            tabIndex={-1}
          />

          <button
            type="button"
            onClick={close}
            aria-label="Đóng"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/25"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Ảnh trước"
                className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/25 md:left-6"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Ảnh sau"
                className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/25 md:right-6"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}

          <figure className="relative z-0 max-h-[86vh] max-w-5xl">
            <img
              src={images[active]}
              alt={`Không gian PawCare ${active + 1}`}
              className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-lift"
            />
            <figcaption className="mt-3 text-center text-sm text-white/70">
              {active + 1} / {total}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  )
}
