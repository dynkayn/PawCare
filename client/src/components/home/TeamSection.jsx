import { Stethoscope, Scissors, HeartPulse, Sparkles } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'

// Ten chung - khong bia thong tin nguoi that khi chua co du lieu
const TEAM = [
  {
    role: 'Bác sĩ thú y',
    label: 'Khám & điều trị',
    desc: 'Phụ trách khám tổng quát, tiêm phòng và theo dõi sức khỏe định kỳ.',
    icon: Stethoscope,
    tone: 'from-sky-500 to-mint-500',
  },
  {
    role: 'Kỹ thuật viên Grooming',
    label: 'Spa & cắt tỉa',
    desc: 'Tạo kiểu lông, chăm sóc da lông và vệ sinh cho chó mèo.',
    icon: Scissors,
    tone: 'from-brand-500 to-coral-500',
  },
  {
    role: 'Nhân viên chăm sóc',
    label: 'Lưu trú & daycare',
    desc: 'Trông nom, cho ăn và vui chơi cùng các bé trong thời gian lưu trú.',
    icon: HeartPulse,
    tone: 'from-lilac-500 to-brand-500',
  },
  {
    role: 'Tư vấn khách hàng',
    label: 'Hỗ trợ đặt lịch',
    desc: 'Tư vấn dịch vụ, sắp xếp lịch hẹn và giải đáp thắc mắc của bạn.',
    icon: Sparkles,
    tone: 'from-honey-500 to-coral-500',
  },
]

export default function TeamSection() {
  return (
    <section className="bg-ink-50 section-pad">
      <div className="container-page">
        <SectionHeading
          eyebrow="Đội ngũ"
          title="Những người chăm sóc bé cưng"
          subtitle="Đội ngũ được đào tạo bài bản, yêu động vật và tận tâm với từng bé"
          align="center"
          tone="mint"
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((member, index) => {
            const Icon = member.icon
            return (
              <Reveal key={member.role} delay={index * 80}>
                <article className="group flex h-full flex-col items-center rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-soft transition-all duration-300 ease-smooth hover:-translate-y-1.5 hover:border-brand-100 hover:shadow-card">
                  <span
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${member.tone} text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <span className="mt-4 rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink-600">
                    {member.label}
                  </span>
                  <h3 className="mt-2.5 font-display text-base font-extrabold leading-snug text-ink-900">
                    {member.role}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-600">{member.desc}</p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
