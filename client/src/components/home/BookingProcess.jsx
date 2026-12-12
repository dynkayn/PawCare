import { CalendarCheck, HeartHandshake, Scissors, Home } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'

const STEPS = [
  {
    icon: CalendarCheck,
    title: 'Đặt lịch',
    desc: 'Chọn dịch vụ, thời gian và thú cưng ngay trên website chỉ trong vài phút.',
    tone: 'from-brand-500 to-coral-500',
  },
  {
    icon: HeartHandshake,
    title: 'Đón bé',
    desc: 'Nhân viên tiếp nhận, kiểm tra tình trạng da lông và ghi chú yêu cầu của bạn.',
    tone: 'from-coral-500 to-lilac-500',
  },
  {
    icon: Scissors,
    title: 'Chăm sóc',
    desc: 'Bé được spa, cắt tỉa và chăm sóc bởi kỹ thuật viên được đào tạo bài bản.',
    tone: 'from-lilac-500 to-sky-500',
  },
  {
    icon: Home,
    title: 'Đón về',
    desc: 'Bạn nhận lại bé thơm tho, sạch sẽ kèm hình ảnh trước và sau khi chăm sóc.',
    tone: 'from-mint-500 to-mint-600',
  },
]

export default function BookingProcess() {
  return (
    <section className="bg-white section-pad">
      <div className="container-page">
        <SectionHeading
          eyebrow="Quy trình"
          title="Chỉ 4 bước để bé được chăm sóc"
          subtitle="Quy trình rõ ràng, minh bạch — bạn biết chính xác bé đang được làm gì"
          align="center"
          tone="lilac"
        />

        <ol className="relative mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {/* Duong noi gradient — chi desktop */}
          <span
            className="absolute left-[12%] right-[12%] top-7 hidden h-0.5 bg-gradient-to-r from-brand-300 via-lilac-300 to-mint-300 lg:block"
            aria-hidden="true"
          />

          {STEPS.map((step, index) => {
            const Icon = step.icon
            return (
              <Reveal as="li" key={step.title} delay={index * 100} className="relative">
                <div className="group flex h-full flex-col items-center rounded-3xl border border-ink-100 bg-white px-5 py-6 text-center shadow-soft transition-all duration-300 ease-smooth hover:-translate-y-1.5 hover:border-brand-100 hover:shadow-card">
                  <span
                    className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${step.tone} text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="mt-3 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-ink-100 px-2 text-[11px] font-bold text-ink-600">
                    Bước {index + 1}
                  </span>
                  <h3 className="mt-2 font-display text-base font-extrabold text-ink-900">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-600">{step.desc}</p>
                </div>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
