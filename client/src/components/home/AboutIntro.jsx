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

// Khung giot nuoc: anh cat theo mat na, vien net dut lon hon mot chut
const MASK = {
  maskImage: 'url(/images/pawcare/trangchu/khung-mat-na.webp)',
  WebkitMaskImage: 'url(/images/pawcare/trangchu/khung-mat-na.webp)',
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
}

export default function AboutIntro() {
  const { content } = useHomeContent()
  const { settings } = useSettings()
  const name = settings.storeName || 'PawCare'

  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      <img src="/images/pawcare/trangchu/dau-chan.webp" alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute right-[2%] top-[34%] hidden w-80 opacity-70 lg:block" />
      <img src="/images/pawcare/trangchu/duong-ve.webp" alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute left-[10%] top-6 hidden w-24 lg:block" />
      <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
        <Reveal className="relative mx-auto w-full max-w-[580px]">
          <img src="/images/pawcare/trangchu/khung-net-dut.webp" alt="" aria-hidden="true" className="absolute -inset-[3%] h-[106%] w-[106%] max-w-none" />
          <img
            src="/images/pawcare/trangchu/gioi-thieu.webp"
            alt={`Cửa hàng ${name}`}
            style={MASK}
            className="relative aspect-[4/3] w-full object-cover"
          />
        </Reveal>

        <div>
          <p className="font-script text-4xl font-bold text-forest-700 md:text-5xl">Lời giới thiệu !</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold leading-tight text-sand-700 md:text-6xl">
            {name}
          </h2>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink-800">
            <p>{content.intro?.description}</p>
            <p>
              Một trong những giá trị cốt lõi của {name} là <strong>sự minh bạch và trách nhiệm trong chăm sóc thú cưng</strong>.
              Chúng tôi ghi nhận tình trạng của bé trước khi làm dịch vụ, chụp hình trước và sau, đồng thời trao đổi kỹ với ba mẹ
              về những vấn đề phát hiện được.
            </p>
            <p>
              Không chỉ là một spa hay khách sạn thú cưng, {name} hướng đến một môi trường nơi các bé được yêu thương, thấu hiểu
              và chăm sóc như thành viên trong gia đình.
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
