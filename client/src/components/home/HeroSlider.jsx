import { useRef } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination, Navigation } from 'swiper/modules'
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react'
import 'swiper/css'
import 'swiper/css/pagination'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import { useHomeContent } from '../../context/HomeContentContext'
import { ROUTES } from '../../utils/constants'

const HERO_STATS = [
  { value: '5+', label: 'Năm kinh nghiệm' },
  { value: '10.000+', label: 'Bé cưng đã phục vụ' },
  { value: '4.9/5', label: 'Điểm đánh giá' },
]

export default function HeroSlider() {
  const { content } = useHomeContent()
  const banners = (content.banners || []).filter((b) => b.isActive !== false)
  const prevRef = useRef(null)
  const nextRef = useRef(null)

  if (banners.length === 0) {
    return (
      <section className="relative bg-ink-100" aria-label="Banner giới thiệu">
        <div className="container-page flex h-[320px] items-center justify-center sm:h-[420px] md:h-[520px]">
          <p className="text-sm text-ink-500">Chưa có banner nào được bật.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="group relative overflow-hidden" aria-label="Banner giới thiệu">
      {/* H1 duy nhat cho trang: cac slide dung the p de tranh nhieu H1 trung lap */}
      <h1 className="sr-only">
        PawCare - Dịch vụ spa, grooming, khám bệnh và chăm sóc thú cưng tại TP. Hồ Chí Minh
      </h1>
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        autoplay={{ delay: 5500, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
        onBeforeInit={(swiper) => {
          swiper.params.navigation.prevEl = prevRef.current
          swiper.params.navigation.nextEl = nextRef.current
        }}
        loop={banners.length > 1}
        className="hero-swiper h-[440px] sm:h-[520px] lg:h-[600px]"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id}>
            <div className="relative h-full w-full">
              <img
                src={banner.image}
                alt={banner.title}
                className="h-full w-full scale-105 object-cover"
                loading="eager"
              />

              {/* Overlay 2 lop: gradient doc + gradient ngang */}
              <div
                className="absolute inset-0 bg-gradient-to-r from-ink-950/90 via-ink-950/55 to-ink-950/20"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-ink-950/25"
                aria-hidden="true"
              />

              {/* Blob trang tri */}
              <div
                className="blob -left-16 top-10 h-64 w-64 animate-float bg-brand-500/30"
                aria-hidden="true"
              />
              <div
                className="blob right-10 top-1/3 h-56 w-56 animate-float bg-lilac-500/25"
                style={{ animationDelay: '2s' }}
                aria-hidden="true"
              />
              <div
                className="blob bottom-0 left-1/3 h-48 w-48 animate-float bg-mint-500/20"
                style={{ animationDelay: '4s' }}
                aria-hidden="true"
              />

              <div className="absolute inset-0 flex items-center">
                <div className="container-page">
                  <div className="max-w-2xl animate-fade-up text-white">
                    <Badge
                      tone="honey"
                      variant="solid"
                      icon={Sparkles}
                      className="shadow-lg backdrop-blur-sm"
                    >
                      Spa · Grooming · Khách sạn thú cưng
                    </Badge>

                    <p className="mt-4 font-display text-3xl font-extrabold leading-[1.12] tracking-tight drop-shadow-lg sm:text-4xl md:text-5xl lg:text-[3.5rem]">
                      {banner.title}
                    </p>

                    <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base md:text-lg">
                      {banner.subtitle}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
                      <Link to={banner.buttonLink || ROUTES.booking}>
                        <Button
                          size="lg"
                          variant="gradient"
                          className="rounded-2xl"
                          iconRight={ArrowRight}
                        >
                          {banner.buttonText || 'Đặt lịch ngay'}
                        </Button>
                      </Link>
                      <Link to={banner.secondaryLink || ROUTES.products}>
                        <Button
                          size="lg"
                          className="rounded-2xl border border-white/30 bg-white/10 text-white backdrop-blur-md hover:border-white/50 hover:bg-white/20"
                        >
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          {banner.secondaryText || 'Xem sản phẩm'}
                        </Button>
                      </Link>
                    </div>

                    {/* Hang so lieu */}
                    <dl className="mt-8 hidden gap-6 border-t border-white/15 pt-5 sm:flex md:mt-10 md:gap-10">
                      {HERO_STATS.map((stat) => (
                        <div key={stat.label}>
                          <dt className="sr-only">{stat.label}</dt>
                          <dd>
                            <p className="font-display text-xl font-extrabold tracking-tight md:text-2xl">
                              {stat.value}
                            </p>
                            <p className="mt-0.5 text-[11px] text-white/60 md:text-xs">
                              {stat.label}
                            </p>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Nut dieu huong tron - chi desktop, hien khi hover vung slider */}
      {banners.length > 1 && (
        <>
          <button
            ref={prevRef}
            type="button"
            aria-label="Banner trước"
            className="absolute left-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full
              border border-white/30 bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300
              hover:bg-white/25 focus-visible:opacity-100 group-hover:opacity-100 lg:flex"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            ref={nextRef}
            type="button"
            aria-label="Banner sau"
            className="absolute right-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full
              border border-white/30 bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300
              hover:bg-white/25 focus-visible:opacity-100 group-hover:opacity-100 lg:flex"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </>
      )}
    </section>
  )
}
