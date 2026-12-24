import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { Link } from 'react-router-dom'
import 'swiper/css'
import 'swiper/css/pagination'
import { useHomeContent } from '../../context/HomeContentContext'
import { ROUTES } from '../../utils/constants'

// Banner chi hien anh (admin thay anh o muc "Giao dien trang chu").
// Kich thuoc anh nen dung: 1920 x 960 (ti le 2:1).
// Khung cao toi da 1 man hinh; anh hien tron ven, phan trong lot bang chinh anh lam mo.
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
            <Link
              to={banner.buttonLink || ROUTES.booking}
              className="relative block h-[min(50vw,calc(100vh-125px))] min-h-[200px] overflow-hidden"
            >
              <img
                src={banner.image}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl"
              />
              <img
                src={banner.image}
                alt={banner.title || 'Banner'}
                loading={index === 0 ? 'eager' : 'lazy'}
                className="relative mx-auto block h-full w-full object-contain"
              />
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  )
}
