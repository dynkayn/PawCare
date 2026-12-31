import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { Link } from 'react-router-dom'
import 'swiper/css'
import 'swiper/css/pagination'
import { useHomeContent } from '../../context/HomeContentContext'
import { ROUTES } from '../../utils/constants'

const HEIGHT = 'h-[min(63.3vw,calc(100vh-40px))] min-h-[230px]'

// Man hinh rat rong: hai mep anh mo dan vao nen, khong thay duong noi
const FADE_SIDES =
  'object-contain 2xl:w-auto 2xl:[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]'

function BannerImages({ banner, eager }) {
  return (
    <>
      <img src={banner.image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl" />
      <img
        src={banner.image}
        alt={banner.showText ? '' : banner.title || 'Banner'}
        loading={eager ? 'eager' : 'lazy'}
        className={`relative mx-auto block h-full w-full ${banner.showText ? 'object-cover' : FADE_SIDES}`}
      />
    </>
  )
}

// Banner co 2 kieu (admin chon o muc "Giao dien trang chu"):
// - Anh da co san chu: hien tron ven anh, bam vao de mo lien ket
// - Anh chup (showText): hien tieu de, mo ta va 2 nut de len anh
// Kich thuoc anh nen dung: 1366 x 865.
export default function HeroSlider() {
  const { content } = useHomeContent()
  const banners = (content.banners || []).filter((b) => b.isActive !== false && b.image)

  if (banners.length === 0) return null

  return (
    <section className="hero-swiper relative bg-sand-100" aria-label="Banner">
      <Swiper
        modules={[Autoplay, Pagination]}
        loop={banners.length > 1}
        autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
        pagination={{ clickable: true }}
        speed={700}
      >
        {banners.map((banner, index) => (
          <SwiperSlide key={banner.id || index}>
            {banner.showText ? (
              <div className={`relative overflow-hidden ${HEIGHT}`}>
                <BannerImages banner={banner} eager={index === 0} />
                <div className="absolute inset-0 bg-gradient-to-r from-forest-900/85 via-forest-900/45 to-transparent" aria-hidden="true" />
                <div className="container-page absolute inset-0 flex flex-col justify-center pb-6">
                  <p className="max-w-[58%] font-display text-xl font-extrabold leading-tight text-white drop-shadow sm:text-4xl md:max-w-[48%] lg:text-5xl xl:text-[3.4rem]">
                    {banner.title}
                  </p>
                  {banner.subtitle && (
                    <p className="mt-2 line-clamp-3 max-w-[54%] text-xs text-white/95 sm:line-clamp-none sm:text-base md:mt-4 md:max-w-[44%] lg:text-lg">
                      {banner.subtitle}
                    </p>
                  )}
                  <div className="mt-3 flex max-w-[54%] flex-wrap gap-2 sm:max-w-none md:mt-7 md:gap-3">
                    <Link
                      to={banner.buttonLink || ROUTES.booking}
                      className="rounded-full bg-sand-300 px-4 py-2 text-xs font-bold text-forest-800 transition hover:bg-white sm:px-7 sm:py-3 sm:text-sm"
                    >
                      {banner.buttonText || 'Đặt lịch ngay'}
                    </Link>
                    {banner.secondaryText && banner.secondaryLink && (
                      <Link
                        to={banner.secondaryLink}
                        className="hidden rounded-full border-2 border-white px-4 py-1.5 text-xs font-bold text-white transition hover:bg-white hover:text-forest-800 sm:inline-block sm:px-7 sm:py-2.5 sm:text-sm"
                      >
                        {banner.secondaryText}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <Link to={banner.buttonLink || ROUTES.booking} className={`relative block overflow-hidden ${HEIGHT}`}>
                <BannerImages banner={banner} eager={index === 0} />
              </Link>
            )}
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  )
}
