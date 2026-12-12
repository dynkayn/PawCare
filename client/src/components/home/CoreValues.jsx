import { ShieldCheck, Sparkles, HeartHandshake, Wallet } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import { useHomeContent } from '../../context/HomeContentContext'

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Uy tín',
    desc: 'Đội ngũ bác sĩ thú y được đào tạo bài bản, có giấy phép hành nghề.',
    tone: 'brand',
  },
  {
    icon: Sparkles,
    title: 'Chất lượng',
    desc: 'Sản phẩm chính hãng, dụng cụ được khử trùng sau mỗi lượt sử dụng.',
    tone: 'mint',
  },
  {
    icon: HeartHandshake,
    title: 'Tận tâm',
    desc: 'Chăm sóc từng bé như chăm sóc chính gia đình bạn.',
    tone: 'lilac',
  },
  {
    icon: Wallet,
    title: 'Giá hợp lý',
    desc: 'Bảng giá minh bạch, không phát sinh chi phí ẩn.',
    tone: 'honey',
  },
]

const TONE_STYLES = {
  brand: 'bg-brand-50 text-brand-600 group-hover:bg-brand-100',
  mint: 'bg-mint-50 text-mint-600 group-hover:bg-mint-100',
  lilac: 'bg-lilac-50 text-lilac-600 group-hover:bg-lilac-100',
  honey: 'bg-honey-50 text-honey-600 group-hover:bg-honey-100',
}

export default function CoreValues() {
  const { content } = useHomeContent()
  const intro = content.intro || {}

  return (
    <section className="relative overflow-hidden bg-ink-50 section-pad">
      <div className="mesh-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="container-page relative">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Về chúng tôi"
              title={intro.title || 'Về PawCare'}
              subtitle={intro.description}
            />

            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {VALUES.map((value, index) => {
                const Icon = value.icon
                return (
                  <Reveal as="li" key={value.title} delay={index * 80}>
                    <div className="group flex h-full gap-3.5 rounded-2xl border border-ink-100 bg-white p-4 shadow-soft transition-all duration-300 ease-smooth hover:-translate-y-1 hover:border-brand-100 hover:shadow-card">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors duration-300 ${
                          TONE_STYLES[value.tone] || TONE_STYLES.brand
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-ink-900">{value.title}</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-ink-600">
                          {value.desc}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                )
              })}
            </ul>
          </div>

          {/* Anh co khung trang tri */}
          <div className="relative">
            <div
              className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-brand-200/60 via-coral-200/40 to-lilac-200/60 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-4xl border-4 border-white shadow-lift">
              <img
                src="/images/pawie/gallery-2.jpg"
                alt="Đội ngũ PawCare đang chăm sóc thú cưng"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              <span
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-950/50 to-transparent"
                aria-hidden="true"
              />
            </div>

            {/* Badge noi */}
            <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl border border-ink-100 bg-white px-4 py-3 shadow-lift sm:-left-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-coral-500 text-white shadow-glow">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-extrabold leading-none text-ink-900">5+</p>
                <p className="mt-0.5 text-[11px] text-ink-500">Năm chăm sóc bé cưng</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
