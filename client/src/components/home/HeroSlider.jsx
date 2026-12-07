import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import 'swiper/css'
import 'swiper/css/pagination'
import Button from '../ui/Button'
import { useHomeContent } from '../../context/HomeContentContext'
import { ROUTES } from '../../utils/constants'

export default function HeroSlider() {
  const { content } = useHomeContent()
  const banners = (content.banners || []).filter((b) => b.isActive !== false)

  if (banners.length === 0) {
    return (
      <section className="relative bg-neutral-100" aria-label="Banner giới thiệu">
        <div className="container-page flex h-[320px] items-center justify-center sm:h-[420px] md:h-[500px]">
          <p className="text-sm text-neutral-500">Chưa có banner nào được bật.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="relative" aria-label="Banner giới thiệu">
      <Swiper
        modules={[Autoplay, Pagination]}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        loop={banners.length > 1}
        className="h-[320px] sm:h-[420px] md:h-[500px]"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id}>
            <div className="relative h-full w-full">
              <img
                src={banner.image}
                alt={banner.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 flex items-center bg-gradient-to-r from-neutral-900/60 to-transparent">
                <div className="container-page">
                  <div className="max-w-xl text-white">
                    <h1 className="text-2xl font-extrabold leading-tight drop-shadow sm:text-4xl md:text-5xl">
                      {banner.title}
                    </h1>
                    <p className="mt-3 text-sm drop-shadow sm:mt-4 sm:text-lg">
                      {banner.subtitle}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3 sm:mt-7">
                      <Link to={banner.buttonLink || ROUTES.booking}>
                        <Button size="lg" className="bg-white text-primary-600 hover:bg-neutral-100">
                          {banner.buttonText || 'Đặt lịch ngay'}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </Link>
                      <Link to={banner.secondaryLink || ROUTES.products}>
                        <Button
                          size="lg"
                          variant="outline"
                          className="border-white bg-transparent text-white hover:bg-white/10"
                        >
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          {banner.secondaryText || 'Xem sản phẩm'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  )
}
