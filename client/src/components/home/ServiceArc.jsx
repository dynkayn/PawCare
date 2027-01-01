import { Link } from 'react-router-dom'
import { ArrowRight, Home, Scissors, ShoppingBag, Stethoscope, Syringe } from 'lucide-react'
import { PawHeading, PawButton } from './PawHeading'
import Reveal from '../ui/Reveal'
import { useHomeContent } from '../../context/HomeContentContext'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES } from '../../utils/constants'

// angle: vi tri tren vong cung (do, tinh tu ben phai)
const SERVICES = [
  { icon: Home, label: 'Khách sạn thú cưng', sub: 'Gửi bé theo ngày, qua đêm', to: `${ROUTES.services}?type=boarding`, angle: 165 },
  { icon: Scissors, label: 'Spa & Grooming', sub: 'Tắm sấy, cắt tỉa tạo kiểu', to: `${ROUTES.services}?type=grooming`, angle: 128 },
  { icon: Stethoscope, label: 'Khám sức khỏe', sub: 'Bác sĩ thú y tận tâm', to: `${ROUTES.services}?type=checkup`, angle: 90 },
  { icon: Syringe, label: 'Tiêm phòng', sub: 'Vaccine định kỳ cho chó mèo', to: `${ROUTES.services}?type=vaccine`, angle: 52 },
  { icon: ShoppingBag, label: 'Cửa hàng PawCare', sub: 'Thức ăn, phụ kiện chính hãng', to: ROUTES.products, angle: 15 },
]

// The anh dan toi tung nhom dich vu
const PHOTO_CARDS = [
  { image: '/images/pawcare/dichvu/cat-tia.webp', title: 'Spa & Grooming', desc: 'Tắm sấy, vệ sinh, cắt tỉa tạo kiểu', to: `${ROUTES.services}?type=grooming` },
  { image: '/images/pawcare/dichvu/khach-san-4.webp', title: 'Khách sạn thú cưng', desc: 'Phòng riêng, camera 24/7', to: `${ROUTES.services}?type=boarding` },
  { image: '/images/pawcare/dichvu/kham-tong-quat.webp', title: 'Khám sức khỏe', desc: 'Khám tổng quát, da lông, ký sinh trùng', to: `${ROUTES.services}?type=checkup` },
  { image: '/images/pawcare/dichvu/tiem-dai.webp', title: 'Tiêm phòng', desc: 'Phòng dại và vaccine tổng hợp', to: `${ROUTES.services}?type=vaccine` },
]

const R = 350 // ban kinh vong cung (px)

function IconBlob({ icon: Icon }) {
  return (
    <span className="flex h-[84px] w-[84px] items-center justify-center rounded-[50%_50%_46%_46%/58%_58%_42%_42%] border-2 border-aqua-400 bg-sand-300 text-white shadow-md transition group-hover:-translate-y-1 group-hover:bg-forest-700">
      <Icon className="h-9 w-9" strokeWidth={1.5} aria-hidden="true" />
    </span>
  )
}

export default function ServiceArc() {
  const { settings } = useSettings()
  const { content } = useHomeContent()

  return (
    <section className="py-16 md:py-20">
      <div className="container-page">
        <PawHeading title={content.featuredServicesTitle || 'Dịch vụ nổi bật'} subtitle={content.featuredServicesSubtitle} />

        {/* May tinh: vong cung nua hinh tron */}
        <div className="relative mx-auto mt-32 hidden h-[390px] max-w-[1180px] lg:block">
          <div
            className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end justify-center rounded-t-full bg-[#9FBFC0] pb-10 shadow-[0_0_0_3px_#38A3B5,0_0_24px_rgba(56,163,181,0.45)]"
            style={{ width: R * 2, height: R }}
          >
            <div className="text-center text-white">
              <img
                src="/images/pawcare/trangchu/logo.webp"
                alt={settings.storeName || 'PawCare'}
                className="mx-auto w-72 drop-shadow-lg"
              />
              <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-forest-900">Chăm sóc thú cưng</p>
            </div>
          </div>

          {SERVICES.map((s) => {
            const rad = (s.angle * Math.PI) / 180
            const x = Math.cos(rad) * R
            const y = Math.sin(rad) * R
            const side = s.angle > 100 ? 'left' : s.angle < 80 ? 'right' : 'top'
            return (
              <Link
                key={s.label}
                to={s.to}
                className="group absolute"
                style={{ left: `calc(50% + ${x}px)`, bottom: `${y}px`, transform: 'translate(-50%, 50%)' }}
              >
                <IconBlob icon={s.icon} />
                <span
                  className={`absolute w-48 text-sm font-bold uppercase leading-snug text-ink-800 transition group-hover:text-forest-700 ${
                    side === 'left'
                      ? 'right-full top-1/2 mr-4 -translate-y-1/2 text-right'
                      : side === 'right'
                        ? 'left-full top-1/2 ml-4 -translate-y-1/2'
                        : 'bottom-full left-1/2 mb-3 -translate-x-1/2 text-center'
                  }`}
                >
                  {s.label}
                  <span className="mt-0.5 block text-xs font-medium normal-case text-ink-500">{s.sub}</span>
                </span>
              </Link>
            )
          })}
        </div>

        {/* The anh tung nhom dich vu (moi kich thuoc man hinh) */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:mt-16 lg:grid-cols-4">
          {PHOTO_CARDS.map((card, i) => (
            <Reveal key={card.title} delay={i * 70}>
              <Link
                to={card.to}
                className="group flex h-full flex-col rounded-3xl bg-sand-300 p-1.5 transition hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-white">
                  <img src={card.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col items-center px-2 pb-4 pt-3 text-center">
                  <h3 className="font-bold leading-snug text-forest-800">{card.title}</h3>
                  <p className="mt-1 text-xs text-ink-700 sm:text-sm">{card.desc}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-forest-700" aria-hidden="true">
                    Xem chi tiết <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-14 text-center">
          <PawButton to={ROUTES.services}>Xem tất cả dịch vụ</PawButton>
        </div>
      </div>
    </section>
  )
}
