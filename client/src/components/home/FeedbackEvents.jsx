import { Link } from 'react-router-dom'
import { Newspaper, Star } from 'lucide-react'
import { PawHeading } from './PawHeading'
import Reveal from '../ui/Reveal'
import { NEWS } from '../../data/news'
import { ROUTES } from '../../utils/constants'

const REVIEWS = [
  {
    name: 'Chị Hương',
    pet: 'Bé Milo · Poodle',
    content: 'Bé Milo nhà tôi rất thích đến PawCare, nhân viên ân cần và tận tình lắm. Tắm xong thơm cả tuần!',
  },
  {
    name: 'Anh Tuấn',
    pet: 'Bé Bơ · Corgi',
    content: 'Gửi bé ở khách sạn 3 ngày, ngày nào cũng được gửi ảnh, video. Về nhà bé vui vẻ, khỏe mạnh.',
  },
  {
    name: 'Bạn Mai',
    pet: 'Bé Miu · Mèo Anh lông ngắn',
    content: 'Đặt lịch online rất nhanh, giá rõ ràng. Shop có đầy đủ đồ cho mèo, nhân viên tư vấn nhiệt tình.',
  },
]

const cardClass = 'flex h-full flex-col overflow-hidden rounded-3xl bg-aqua-500 p-1.5 text-center text-white shadow-md transition hover:-translate-y-1 hover:shadow-lift'

export default function FeedbackEvents() {
  const news = [...NEWS].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, 3)

  return (
    <section className="bg-sand-300 py-16 md:py-20">
      <div className="container-page">
        <PawHeading title="Feedback & Sự kiện" />

        {/* Hang 1: anh feedback lon + 3 danh gia */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-[1.55fr_1fr_1fr_1fr]">
          <Reveal className="md:col-span-2 lg:col-span-1">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-[2.5rem] rounded-tr-[5rem]">
              <img src="/images/pawie/gallery-1.png" alt="Khách hàng cùng bé cưng tại PawCare" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-br from-aqua-500/80 via-aqua-500/10 to-transparent" />
              <p className="absolute left-6 top-6 font-script text-5xl font-bold text-white drop-shadow">Feedback</p>
            </div>
          </Reveal>
          {REVIEWS.map((r, i) => (
            <Reveal key={r.name} delay={i * 70}>
              <div className={cardClass}>
                <div className="flex flex-1 flex-col rounded-[1.25rem] bg-white p-5 text-left text-ink-700">
                  <div className="flex gap-0.5 text-amber-400" aria-label="5 sao">
                    {[...Array(5)].map((_, k) => (
                      <Star key={k} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed">“{r.content}”</p>
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-300 font-bold text-forest-700">
                      {r.name.split(' ').pop()[0]}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink-900">{r.name}</p>
                      <p className="text-xs text-ink-500">{r.pet}</p>
                    </div>
                  </div>
                </div>
                <p className="px-3 pb-3 pt-3 text-sm font-bold uppercase">Feedback khách hàng</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Hang 2: 3 tin tuc + o "Tin tuc" lon */}
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.55fr]">
          {news.map((item, i) => (
            <Reveal key={item.id} delay={i * 70}>
              <Link to={ROUTES.news} className={cardClass}>
                <img src={item.image} alt={item.title} loading="lazy" className="aspect-[4/3] w-full rounded-[1.25rem] object-cover" />
                <div className="px-3 pb-4 pt-3">
                  <h3 className="line-clamp-2 text-sm font-bold uppercase leading-snug">{item.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-white/85">{item.excerpt}</p>
                </div>
              </Link>
            </Reveal>
          ))}
          <Reveal delay={210}>
            <Link
              to={ROUTES.news}
              className="group relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-[2.5rem] rounded-bl-[5rem] bg-gradient-to-br from-aqua-300 to-aqua-500 p-8 text-white"
            >
              <p className="font-script text-5xl font-bold drop-shadow">Tin Tức</p>
              <Newspaper className="absolute -bottom-6 -right-6 h-44 w-44 text-white/25" aria-hidden="true" />
              <span className="relative w-fit rounded-full bg-white px-5 py-2 text-sm font-bold text-forest-700 transition group-hover:bg-forest-700 group-hover:text-white">
                Xem tất cả tin tức →
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
