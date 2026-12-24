import { Link } from 'react-router-dom'
import { useState } from 'react'
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import Logo from './Logo'
import SocialIcon from './SocialIcon'
import { subscribeNewsletter } from '../../api/contact.api'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES, SERVICE_TYPES } from '../../utils/constants'

const SOCIALS = [
  { href: 'https://facebook.com', label: 'Facebook', name: 'facebook' },
  { href: 'https://instagram.com', label: 'Instagram', name: 'instagram' },
  { href: 'https://tiktok.com', label: 'TikTok', name: 'tiktok' },
]

const SUPPORT_LINKS = [
  { to: ROUTES.booking, label: 'Đặt lịch dịch vụ' },
  { to: ROUTES.products, label: 'Cửa hàng' },
  { to: ROUTES.appointments, label: 'Tra cứu lịch hẹn' },
  { to: ROUTES.orders, label: 'Theo dõi đơn hàng' },
  { to: ROUTES.contact, label: 'Liên hệ hỗ trợ' },
]

function FooterHeading({ children }) {
  return <h3 className="text-base font-bold text-white">{children}</h3>
}

function NewsletterForm() {
  const [subscribing, setSubscribing] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const email = new FormData(form).get('email')
    if (!email) return
    setSubscribing(true)
    try {
      const result = await subscribeNewsletter(String(email).trim())
      form.reset()
      toast.success(
        result?.alreadySubscribed
          ? 'Email này đã đăng ký nhận tin rồi.'
          : 'Cảm ơn bạn! Chúng tôi sẽ gửi ưu đãi sớm nhất.'
      )
    } catch (error) {
      toast.error(error.message || 'Không đăng ký được, vui lòng thử lại.')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <form className="mt-5" onSubmit={handleSubmit}>
      <label htmlFor="footer-email" className="text-xs font-semibold text-white/80">
        Nhận tin khuyến mãi
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="footer-email"
          name="email"
          type="email"
          required
          placeholder="email@example.com"
          className="h-10 min-w-0 flex-1 rounded-full border border-white/15 bg-white/10 px-4 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
        />
        <button
          type="submit"
          disabled={subscribing}
          aria-label="Đăng ký nhận tin"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600 active:scale-95 disabled:opacity-60"
        >
          {subscribing ? (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
              aria-hidden="true"
            />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </form>
  )
}

export default function Footer() {
  const { settings } = useSettings()
  const storeName = settings.storeName || 'PawCare'

  return (
    <footer className="bg-forest-800 text-white/70">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-12">
        {/* Thuong hieu */}
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Spa, khách sạn và cửa hàng cho chó mèo. Chăm sóc tận tâm như người trong nhà.
          </p>
          <div className="mt-5 flex gap-2.5">
            {SOCIALS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${social.label} của ${storeName}`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:-translate-y-0.5 hover:bg-brand-500"
              >
                <SocialIcon name={social.name} />
              </a>
            ))}
          </div>
          <NewsletterForm />
        </div>

        {/* Dich vu */}
        <div>
          <FooterHeading>Dịch vụ</FooterHeading>
          <ul className="mt-4 space-y-2.5 text-sm">
            {SERVICE_TYPES.map((type) => (
              <li key={type.value}>
                <Link
                  to={`${ROUTES.services}?type=${type.value}`}
                  className="transition hover:text-brand-300"
                >
                  {type.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to={ROUTES.services} className="transition hover:text-brand-300">
                Bảng giá dịch vụ
              </Link>
            </li>
          </ul>
        </div>

        {/* Ho tro */}
        <div>
          <FooterHeading>Hỗ trợ</FooterHeading>
          <ul className="mt-4 space-y-2.5 text-sm">
            {SUPPORT_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="transition hover:text-brand-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Lien he */}
        <div>
          <FooterHeading>Liên hệ</FooterHeading>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
              <a
                href={`tel:${String(settings.phone || '').replace(/\s/g, '')}`}
                className="transition hover:text-brand-300"
              >
                Hotline / Zalo: {settings.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
              <a href={`mailto:${settings.email}`} className="transition hover:text-brand-300">
                {settings.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
              <span>
                {settings.openTime} – {settings.closeTime}, tất cả các ngày
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        {/* pr-24: chua cho nut chat noi o goc phai duoi */}
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/50 sm:flex-row md:pr-24">
          <p>
            © {new Date().getFullYear()} {storeName}. Bảo lưu mọi quyền.
          </p>
          <p>Đồ án môn Công nghệ phần mềm</p>
        </div>
      </div>
    </footer>
  )
}
