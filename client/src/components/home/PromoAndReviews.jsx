import { Tag, Quote, Star, ArrowRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import { useHomeContent } from '../../context/HomeContentContext'

const PROMOS = [
  {
    title: 'Giảm 20% combo Tắm & Grooming',
    desc: 'Dành cho mọi khách hàng PawCare trong tháng này.',
    image: '/images/pawie/gallery-1.png',
    tag: '-20%',
    overlay: 'from-brand-600/90 via-brand-600/60',
  },
  {
    title: 'Mua 2 tặng 1 thức ăn hạt',
    desc: 'Áp dụng với thức ăn hạt NutriMax và PawCare.',
    image: '/images/pawie/gallery-2.jpg',
    tag: '2+1',
    overlay: 'from-coral-600/90 via-coral-600/60',
  },
  {
    title: 'Giảm 100k lần đầu lưu trú',
    desc: 'Ưu đãi cho khách hàng mới sử dụng dịch vụ lưu trú.',
    image: '/images/pawie/gallery-3.png',
    tag: '-100K',
    overlay: 'from-lilac-600/90 via-lilac-600/60',
  },
]

const REVIEWS = [
  {
    name: 'Chị Hương',
    pet: 'Bé Milo · Poodle',
    content: 'Bé Milo nhà tôi rất thích đến PawCare, nhân viên ân cần và tận tình lắm.',
    image: '/images/pawie/pet-1.png',
  },
  {
    name: 'Anh Tuấn',
    pet: 'Bé Bơ · Corgi',
    content: 'Đặt lịch online rất nhanh, giá rõ ràng, dịch vụ đúng như cam kết.',
    image: '/images/pawie/hero-1.png',
  },
  {
    name: 'Bạn Mai',
    pet: 'Bé Miu · Mèo Anh lông ngắn',
    content: 'Shop có đầy đủ phụ kiện cho mèo, ship nhanh, nhân viên tư vấn nhiệt tình.',
    image: '/images/pawie/hero-2.png',
  },
]

export default function PromoAndReviews() {
  const { content } = useHomeContent()

  return (
    <section className="bg-white section-pad">
      <div className="container-page">
        <SectionHeading
          eyebrow="Ưu đãi"
          title={content.promoTitle || 'Khuyến mãi & Phản hồi'}
          subtitle="Những ưu đãi đang chạy và chia sẻ từ khách hàng đã tin chọn PawCare"
          align="center"
          tone="coral"
        />

        {/* Khuyen mai */}
        <div className="grid gap-5 md:grid-cols-3">
          {PROMOS.map((promo, index) => (
            <Reveal key={promo.title} delay={index * 90}>
              <article className="group relative h-64 overflow-hidden rounded-3xl shadow-card transition-all duration-300 ease-smooth hover:-translate-y-1.5 hover:shadow-lift">
                <img
                  src={promo.image}
                  alt={promo.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-110"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${promo.overlay} to-transparent`}
                  aria-hidden="true"
                />

                <div className="relative flex h-full flex-col justify-end p-5 text-white">
                  <span className="absolute right-4 top-4 rounded-full bg-white/95 px-2.5 py-1 font-display text-xs font-extrabold text-brand-600">
                    {promo.tag}
                  </span>
                  <Tag className="mb-2 h-5 w-5 text-white/80" aria-hidden="true" />
                  <h3 className="font-display text-lg font-extrabold leading-snug drop-shadow">
                    {promo.title}
                  </h3>
                  <p className="mt-1 text-xs text-white/85">{promo.desc}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-white/90 transition-transform duration-300 group-hover:translate-x-1">
                    Xem ưu đãi
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Phan hoi */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {REVIEWS.map((review, index) => (
            <Reveal key={review.name} delay={index * 90}>
              <figure className="relative h-full overflow-hidden rounded-3xl border border-ink-100 bg-white p-6 shadow-soft transition-all duration-300 ease-smooth hover:-translate-y-1 hover:shadow-card">
                <Quote
                  className="absolute -right-1 -top-1 h-16 w-16 text-ink-100"
                  aria-hidden="true"
                />

                <div className="relative flex gap-0.5" aria-label="5 trên 5 sao">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-honey-400 text-honey-400"
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <blockquote className="relative mt-3 text-sm leading-relaxed text-ink-700">
                  “{review.content}”
                </blockquote>

                <figcaption className="relative mt-5 flex items-center gap-3">
                  <span className="rounded-full bg-gradient-to-br from-brand-400 to-coral-500 p-0.5">
                    <img
                      src={review.image}
                      alt=""
                      loading="lazy"
                      className="h-10 w-10 rounded-full border-2 border-white object-cover"
                    />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-ink-900">{review.name}</span>
                    <span className="block text-[11px] text-ink-500">{review.pet}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
