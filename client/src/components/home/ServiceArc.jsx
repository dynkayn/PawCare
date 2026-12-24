import { Link } from 'react-router-dom'
import { Home, Scissors, ShoppingBag, Stethoscope, Syringe, PawPrint } from 'lucide-react'
import { PawHeading, PawButton } from './PawHeading'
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

const R = 300 // ban kinh vong cung (px)

function IconBlob({ icon: Icon }) {
  return (
    <span className="flex h-[84px] w-[84px] items-center justify-center rounded-[50%_50%_46%_46%/58%_58%_42%_42%] border-2 border-aqua-400 bg-sand-300 text-white shadow-md transition group-hover:-translate-y-1 group-hover:bg-forest-700">
      <Icon className="h-9 w-9" strokeWidth={1.5} aria-hidden="true" />
    </span>
  )
}

export default function ServiceArc() {
  const { settings } = useSettings()

  return (
    <section className="py-16 md:py-20">
      <div className="container-page">
        <PawHeading title="Dịch vụ nổi bật" subtitle="Các gói dịch vụ tại spa" />

        {/* May tinh: vong cung nua hinh tron */}
        <div className="relative mx-auto mt-28 hidden h-[340px] max-w-[1100px] lg:block">
          <div
            className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end justify-center rounded-t-full bg-[#9FBFC0] pb-10 shadow-[0_0_0_3px_#38A3B5,0_0_24px_rgba(56,163,181,0.45)]"
            style={{ width: R * 2, height: R }}
          >
            <div className="text-center text-white">
              <PawPrint className="mx-auto h-16 w-16 fill-white/90" aria-hidden="true" />
              <p className="mt-2 font-script text-6xl font-bold drop-shadow">
                {settings.storeName || 'PawCare'}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.3em]">Pet house &amp; Spa</p>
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
                  className={`absolute w-56 text-sm font-bold uppercase leading-snug text-ink-800 transition group-hover:text-forest-700 ${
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

        {/* Dien thoai / may tinh bang: luoi */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:hidden">
          {SERVICES.map((s) => (
            <Link key={s.label} to={s.to} className="group flex flex-col items-center rounded-3xl bg-white p-5 text-center shadow-sm">
              <IconBlob icon={s.icon} />
              <span className="mt-3 text-sm font-bold uppercase text-ink-800">{s.label}</span>
              <span className="mt-1 text-xs text-ink-500">{s.sub}</span>
            </Link>
          ))}
        </div>

        <div className="mt-14 text-center">
          <PawButton to={ROUTES.services}>Xem tất cả dịch vụ</PawButton>
        </div>
      </div>
    </section>
  )
}
