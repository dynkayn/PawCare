import { HeartHandshake, ShieldCheck, Sparkles, BadgePercent } from 'lucide-react'
import { PawButton } from './PawHeading'
import Reveal from '../ui/Reveal'
import { useHomeContent } from '../../context/HomeContentContext'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES } from '../../utils/constants'

const VALUES = [
  { icon: ShieldCheck, title: 'Uy Tín', desc: 'Trao niềm tin lấy uy tín' },
  { icon: Sparkles, title: 'Chất Lượng', desc: 'Được đặt lên hàng đầu' },
  { icon: HeartHandshake, title: 'Tận Tâm', desc: 'Đảm bảo sự hài lòng' },
  { icon: BadgePercent, title: 'Giá Hợp Lý', desc: 'Xứng đáng chi phí bỏ ra' },
]

const BLOB = 'rounded-[58%_42%_52%_48%/48%_56%_44%_52%]'

export default function AboutIntro() {
  const { content } = useHomeContent()
  const { settings } = useSettings()
  const name = settings.storeName || 'PawCare'

  return (
    <section className="py-16 md:py-24">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
        <Reveal className="relative mx-auto w-full max-w-[520px]">
          <div className={`absolute -inset-4 border-2 border-dashed border-forest-700 ${BLOB}`} aria-hidden="true" />
          <img
            src="/images/pawie/gallery-3.png"
            alt={`Cửa hàng ${name}`}
            className={`relative aspect-square w-full object-cover ${BLOB}`}
          />
        </Reveal>

        <div>
          <p className="font-script text-4xl font-bold text-forest-700 md:text-5xl">Lời giới thiệu !</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold leading-tight text-sand-500 md:text-6xl">
            {name} Pet House
          </h2>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink-800">
            <p>{content.intro?.description}</p>
            <p>
              Một trong những giá trị cốt lõi của {name} là <strong>sự minh bạch và trách nhiệm trong chăm sóc thú cưng</strong>.
              Chúng tôi ghi nhận tình trạng của bé trước khi làm dịch vụ, chụp hình trước và sau, đồng thời trao đổi kỹ với ba mẹ
              về những vấn đề phát hiện được.
            </p>
            <p className="font-bold">
              {name} – Spa, Grooming &amp; Pet Hotel, nơi thú cưng được chăm sóc bằng tình yêu thương và sự tận tâm.
            </p>
          </div>
          <PawButton to={ROUTES.contact} className="mt-8">
            Xem thêm
          </PawButton>
        </div>
      </div>

      {/* Thanh gia tri cot loi */}
      <div className="container-page mt-20">
        <div className="rounded-[3rem] bg-sand-300 px-6 py-10 outline-dashed outline-2 outline-offset-[6px] outline-sand-400 md:rounded-[999px] md:px-16 md:py-12">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 80} className="text-center">
                <span className="mx-auto flex h-20 w-24 items-center justify-center rounded-[50%_50%_46%_46%/62%_62%_38%_38%] bg-forest-700 text-white">
                  <v.icon className="h-9 w-9" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-bold text-ink-900">{v.title}</h3>
                <p className="mt-1 text-sm text-ink-700">{v.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
