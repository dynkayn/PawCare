import { Link } from 'react-router-dom'
import { useState } from 'react'
import { MapPin, Phone, Mail, Clock, PawPrint, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import SocialIcon from './SocialIcon'
import { subscribeNewsletter } from '../../api/contact.api'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES } from '../../utils/constants'

export default function Footer() {
  const { settings } = useSettings()
  const [subscribing, setSubscribing] = useState(false)

  return (
    <footer className="relative mt-16 overflow-hidden bg-ink-950 text-ink-300">
      <div className="mesh-bg-strong pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />

      <div className="container-page relative">
        {/* Dai so lieu */}
        <div className="grid grid-cols-2 gap-4 border-b border-white/10 py-8 md:grid-cols-4 md:gap-6">
          {[
            { value: '5+', label: 'Năm kinh nghiệm' },
            { value: '10.000+', label: 'Bé cưng đã phục vụ' },
            { value: '4.9/5', label: 'Điểm đánh giá' },
            { value: '24/7', label: 'Hỗ trợ khách hàng' },
          ].map((stat) => (
            <div key={stat.label} className="text-center md:text-left">
              <p className="font-display text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-white/60 md:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-coral-500 shadow-glow">
                <PawPrint className="h-5 w-5 text-white" aria-hidden="true" />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-white">
                {settings.storeName || 'PawCare'}
              </span>
            </div>
            <p className="mt-3.5 text-sm leading-relaxed text-white/70">
              Tiệm chăm sóc thú cưng uy tín với đội ngũ bác sĩ thú y giàu kinh nghiệm, dịch vụ spa,
              khám bệnh, tiêm phòng và lưu trú cho chó mèo.
            </p>
            <div className="mt-5 flex gap-2.5">
              {[
                { href: 'https://facebook.com', label: 'Facebook của PawCare', name: 'facebook' },
                { href: 'https://instagram.com', label: 'Instagram của PawCare', name: 'instagram' },
                { href: 'https://youtube.com', label: 'YouTube của PawCare', name: 'youtube' },
              ].map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition-all duration-300 hover:-translate-y-0.5 hover:bg-gradient-to-br hover:from-brand-500 hover:to-coral-500 hover:text-white"
                >
                  <SocialIcon name={social.name} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Liên kết</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { to: ROUTES.home, label: 'Trang chủ' },
                { to: ROUTES.services, label: 'Dịch vụ' },
                { to: ROUTES.products, label: 'Sản phẩm' },
                { to: ROUTES.booking, label: 'Đặt lịch' },
                { to: ROUTES.news, label: 'Tin tức' },
                { to: ROUTES.contact, label: 'Liên hệ' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1.5 transition hover:translate-x-0.5 hover:text-brand-400"
                  >
                    <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Thông tin cửa hàng
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
                <span className="text-white/75">{settings.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
                <span className="text-white/75">{settings.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
                <span className="text-white/75">{settings.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
                <span className="text-white/75">
                  {settings.openTime} - {settings.closeTime} (tất cả các ngày)
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Nhận tin khuyến mãi
            </h3>
            <p className="mt-4 text-sm text-white/70">
              Đăng ký để nhận ưu đãi mới nhất dành cho bé cưng của bạn.
            </p>
            <form
              className="mt-4"
              onSubmit={async (e) => {
                e.preventDefault()
                const email = new FormData(e.currentTarget).get('email')
                if (!email) return
                setSubscribing(true)
                try {
                  const result = await subscribeNewsletter(String(email).trim())
                  e.currentTarget.reset()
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
              }}
            >
              <label htmlFor="footer-email" className="sr-only">
                Email nhận khuyến mãi
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-email"
                  name="email"
                  type="email"
                  required
                  placeholder="email@example.com"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-3.5 text-sm
                    text-white placeholder:text-white/40 transition
                    focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/25"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  aria-label="Đăng ký nhận tin"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 transition hover:bg-brand-50 active:scale-95 disabled:opacity-60"
                >
                  {subscribing ? (
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
                      aria-hidden="true"
                    />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
            <p className="mt-3 text-xs text-white/40">
              Chúng tôi tôn trọng quyền riêng tư của bạn.
            </p>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-ink-950/60">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/45 sm:flex-row">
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