import { Tag, Quote } from 'lucide-react'
import SectionTitle from '../common/SectionTitle'
import { useHomeContent } from '../../context/HomeContentContext'

const PROMOS = [
  {
    title: 'Giảm 20% combo Tắm & Grooming',
    desc: 'Dành cho mọi khách hàng PawCare trong tháng này.',
    image: '/images/pawie/gallery-1.png',
  },
  {
    title: 'Mua 2 tặng 1 thức ăn hạt',
    desc: 'Áp dụng với thức ăn hạt NutriMax và PawCare.',
    image: '/images/pawie/gallery-2.jpg',
  },
  {
    title: 'Giảm 100k lần đầu lưu trú',
    desc: 'Ưu đãi cho khách hàng mới sử dụng dịch vụ lưu trú.',
    image: '/images/pawie/gallery-3.png',
  },
]

const REVIEWS = [
  {
    name: 'Chị Hương',
    content: 'Bé Milo nhà tôi rất thích đến PawCare, nhân viên ân cần và tận tình lắm.',
    image: '/images/pawie/pet-1.png',
  },
  {
    name: 'Anh Tuấn',
    content: 'Đặt lịch online rất nhanh, giá rõ ràng, dịch vụ đúng như cam kết.',
    image: '/images/pawie/hero-1.png',
  },
  {
    name: 'Bạn Mai',
    content: 'Shop có đầy đủ phụ kiện cho mèo, ship nhanh, nhân viên tư vấn nhiệt tình.',
    image: '/images/pawie/hero-2.png',
  },
]

export default function PromoAndReviews() {
  const { content } = useHomeContent()

  return (
    <section className="bg-white py-12 md:py-16">
      <div className="container-page">
        <SectionTitle title={content.promoTitle || 'Khuyến mãi & Phản hồi'} align="center" />

        <div className="grid gap-4 md:grid-cols-3">
          {PROMOS.map((promo) => (
            <article
              key={promo.title}
              className="overflow-hidden rounded-xl border border-neutral-200 shadow-card"
            >
              <img
                src={promo.image}
                alt={promo.title}
                loading="lazy"
                className="aspect-[3/2] w-full object-cover"
              />
              <div className="p-4">
                <h3 className="flex items-start gap-2 text-base font-bold text-neutral-900">
                  <Tag className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                  {promo.title}
                </h3>
                <p className="mt-1.5 text-sm text-neutral-600">{promo.desc}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((review) => (
            <figure
              key={review.name}
              className="rounded-xl border border-neutral-200 bg-neutral-50 p-5"
            >
              <Quote className="h-6 w-6 text-secondary-600" aria-hidden="true" />
              <blockquote className="mt-2 text-sm text-neutral-700">"{review.content}"</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <img
                  src={review.image}
                  alt={review.name}
                  loading="lazy"
                  className="h-10 w-10 rounded-full object-cover"
                />
                <span className="text-sm font-semibold text-neutral-800">{review.name}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
