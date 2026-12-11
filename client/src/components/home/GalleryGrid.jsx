import { useState } from 'react'
import { X } from 'lucide-react'
import SectionTitle from '../common/SectionTitle'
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

  return (
    <section className="bg-white py-12 md:py-16">
      <div className="container-page">
        <SectionTitle
          title={content.galleryTitle || 'Không gian cửa hàng'}
          subtitle={content.gallerySubtitle}
          align="center"
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {images.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              className={`overflow-hidden rounded-xl bg-neutral-100 ${
                index === 0 ? 'col-span-2 row-span-2' : ''
              }`}
              aria-label="Xem ảnh không gian cửa hàng"
            >
              <img
                src={src}
                alt={`Không gian PawCare ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 hover:scale-105"
                style={{ aspectRatio: index === 0 ? '16 / 9' : '4 / 3' }}
              />
            </button>
          ))}
        </div>
      </div>

      {active !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/80 p-4"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh"
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label="Đóng"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
          <img
            src={images[active]}
            alt={`Không gian PawCare ${active + 1}`}
            className="max-h-[85vh] max-w-full rounded-xl"
          />
        </div>
      )}
    </section>
  )
}
