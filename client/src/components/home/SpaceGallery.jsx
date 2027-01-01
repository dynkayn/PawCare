import { PawButton, PawHeading } from './PawHeading'
import Reveal from '../ui/Reveal'
import { useHomeContent } from '../../context/HomeContentContext'
import { ROUTES } from '../../utils/constants'

// Anh khong gian lay tu noi dung trang chu (admin thay anh duoc).
// Anh dau la anh dung (ti le khoang 2:3), 4 anh sau la anh ngang.
export default function SpaceGallery() {
  const { content } = useHomeContent()
  const images = (content.galleryImages || []).filter(Boolean).slice(0, 5)
  if (images.length === 0) return null

  return (
    <section className="relative overflow-hidden py-16 md:py-20">
      <img src="/images/pawcare/trangchu/song-trai.webp" alt="" aria-hidden="true" className="pointer-events-none absolute left-0 top-0 hidden w-28 lg:block" />
      <img src="/images/pawcare/trangchu/song-phai.webp" alt="" aria-hidden="true" className="pointer-events-none absolute right-0 top-0 hidden w-28 lg:block" />

      <div className="container-page relative">
        <PawHeading title={content.galleryTitle || 'Không gian'} subtitle={content.gallerySubtitle} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:grid-rows-2">
          {images.map((src, i) => (
            <Reveal key={src + i} delay={i * 60} className={i === 0 ? 'relative col-span-2 md:col-span-1 md:row-span-2' : ''}>
              <div className={`group h-full overflow-hidden rounded-3xl ${i === 0 ? 'aspect-[4/5] md:aspect-auto' : 'aspect-[7/5]'}`}>
                <img
                  src={src}
                  alt={`Không gian PawCare ${i + 1}`}
                  loading="lazy"
                  className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${
                    i === 0 ? 'md:absolute md:inset-0 md:rounded-3xl' : ''
                  }`}
                />
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 text-center">
          <PawButton to={ROUTES.contact}>Ghé thăm cửa hàng</PawButton>
        </div>
      </div>
    </section>
  )
}
