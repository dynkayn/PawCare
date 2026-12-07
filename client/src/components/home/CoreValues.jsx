import { ShieldCheck, Sparkles, HeartHandshake, Wallet } from 'lucide-react'
import SectionTitle from '../common/SectionTitle'
import { useHomeContent } from '../../context/HomeContentContext'

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Uy tín',
    desc: 'Đội ngũ bác sĩ thú y được đào tạo bài bản, có giấy phép hành nghề.',
  },
  {
    icon: Sparkles,
    title: 'Chất lượng',
    desc: 'Sản phẩm chính hãng, dụng cụ được khử trùng sau mỗi lượt sử dụng.',
  },
  {
    icon: HeartHandshake,
    title: 'Tận tâm',
    desc: 'Chăm sóc từng bé như chăm sóc chính gia đình bạn.',
  },
  {
    icon: Wallet,
    title: 'Giá hợp lý',
    desc: 'Bảng giá minh bạch, không phát sinh chi phí ẩn.',
  },
]

export default function CoreValues() {
  const { content } = useHomeContent()
  const intro = content.intro || {}

  return (
    <section className="container-page py-12 md:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionTitle title={intro.title || 'Về PawCare'} subtitle={intro.subtitle} />
          <p className="text-sm text-neutral-600 md:text-base">
            {intro.description}
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {VALUES.map((value) => {
              const Icon = value.icon
              return (
                <li key={value.title} className="flex gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary-50 text-secondary-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900">{value.title}</h3>
                    <p className="mt-0.5 text-sm text-neutral-600">{value.desc}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
        <img
          src="https://placehold.co/800x600/F97316/ffffff?text=Ve+PawCare"
          alt="Đội ngũ PawCare đang chăm sóc thú cưng"
          loading="lazy"
          className="w-full rounded-2xl object-cover shadow-card"
        />
      </div>
    </section>
  )
}
