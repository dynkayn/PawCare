import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'
import SocialIcon from './SocialIcon'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES } from '../../utils/constants'

export default function Footer() {
  const { settings } = useSettings()

  return (
    <footer className="mt-16 bg-neutral-900 text-neutral-300">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <img src="/favicon.svg" alt="" width={34} height={34} className="rounded-lg" />
            <span className="text-xl font-extrabold text-white">
              {settings.storeName || 'PawCare'}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed">
            Tiệm chăm sóc thú cưng uy tín với đội ngũ bác sĩ thú y giàu kinh nghiệm, dịch vụ spa,
            khám bệnh, tiêm phòng và lưu trú cho chó mèo.
          </p>
          <div className="mt-4 flex gap-3">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook của PawCare"
              className="rounded-lg bg-neutral-800 p-2 transition hover:bg-primary-600"
            >
              <SocialIcon name="facebook" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram của PawCare"
              className="rounded-lg bg-neutral-800 p-2 transition hover:bg-primary-600"
            >
              <SocialIcon name="instagram" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube của PawCare"
              className="rounded-lg bg-neutral-800 p-2 transition hover:bg-primary-600"
            >
              <SocialIcon name="youtube" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">Liên kết</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to={ROUTES.home} className="transition hover:text-primary-400">
                Trang chủ
              </Link>
            </li>
            <li>
              <Link to={ROUTES.services} className="transition hover:text-primary-400">
                Dịch vụ
              </Link>
            </li>
            <li>
              <Link to={ROUTES.products} className="transition hover:text-primary-400">
                Sản phẩm
              </Link>
            </li>
            <li>
              <Link to={ROUTES.booking} className="transition hover:text-primary-400">
                Đặt lịch
              </Link>
            </li>
            <li>
              <Link to={ROUTES.news} className="transition hover:text-primary-400">
                Tin tức
              </Link>
            </li>
            <li>
              <Link to={ROUTES.contact} className="transition hover:text-primary-400">
                Liên hệ
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            Thông tin cửa hàng
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden="true" />
              {settings.address}
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden="true" />
              {settings.phone}
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden="true" />
              {settings.email}
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden="true" />
              {settings.openTime} - {settings.closeTime} (tất cả các ngày)
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-800 py-4">
        <div className="container-page flex flex-col items-center justify-between gap-2 text-xs text-neutral-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.storeName || 'PawCare'}. Đồ án môn Công nghệ
            phần mềm.
          </p>
          <div className="flex gap-4">
            <span>Chính sách bảo mật</span>
            <span>Điều khoản sử dụng</span>
          </div>
        </div>
      </div>
    </footer>
  )
}