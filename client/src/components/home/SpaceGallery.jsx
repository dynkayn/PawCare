import { PawHeading } from './PawHeading'
import Reveal from '../ui/Reveal'
import { useHomeContent } from '../../context/HomeContentContext'

// Anh khong gian lay tu noi dung trang chu (admin thay anh duoc)
export default function SpaceGallery() {
  const { content } = useHomeContent()
  const images = (content.galleryImages || []).filter(Boolean).slice(0, 5)
  if (images.length === 0) return null

  return (
    <section className="relative overflow-hidden py-16 md:py-20">
      {/* Khoi trang tri 2 ben */}
      <div className="pointer-events-none absolute -left-24 top-10 hidden h-[480px] w-56 rounded-[45%] border-2 border-dashed border-sand-400 bg-sand-200 xl:block" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 top-24 hidden h-[480px] w-56 rounded-[45%] border-2 border-dashed border-sand-400 bg-sand-200 xl:block" aria-hidden="true" />

      <div className="container-page relative">
        <PawHeading title={content.galleryTitle || 'Không gian'} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:grid-rows-2 md:gap-3">
          {images.map((src, i) => (
            <Reveal
              key={src + i}
              delay={i * 60}
              className={i === 0 ? 'col-span-2 md:col-span-1 md:row-span-2' : ''}
            >
              <img
                src={src}
                alt={`Không gian PawCare ${i + 1}`}
                loading="lazy"
                className={`w-full rounded-3xl object-cover ${
                  i === 0 ? 'h-64 md:h-full md:min-h-[580px]' : 'h-44 md:h-[284px]'
                }`}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
