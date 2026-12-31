import { Phone } from 'lucide-react'
import SocialIcon from './SocialIcon'
import { useSettings } from '../../context/SettingsContext'

// Cot nut lien he noi ben phai (desktop): Messenger, Zalo, goi dien.
// Tren dien thoai da co ContactBar o day man hinh nen an di.
export default function FloatingContact() {
  const { settings } = useSettings()
  const phone = String(settings.phone || '').replace(/\s/g, '')

  const buttons = [
    {
      key: 'messenger',
      label: 'Nhắn tin Messenger',
      href: 'https://m.me/',
      className: 'bg-[#1877F2]',
      content: <SocialIcon name="messenger" className="h-5 w-5" />,
    },
    {
      key: 'zalo',
      label: 'Nhắn tin Zalo',
      href: `https://zalo.me/${phone}`,
      className: 'bg-[#0068FF]',
      content: <span className="text-[11px] font-extrabold tracking-tight">Zalo</span>,
    },
    {
      key: 'call',
      label: `Gọi hotline ${settings.phone || ''}`,
      href: `tel:${phone}`,
      className: 'bg-brand-500',
      content: <Phone className="h-5 w-5" aria-hidden="true" />,
      ring: true,
    },
  ]

  return (
    <aside aria-label="Liên hệ nhanh" className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3 md:flex">
      {buttons.map((b) => (
        <a
          key={b.key}
          href={b.href}
          target={b.key === 'call' ? undefined : '_blank'}
          rel="noreferrer"
          aria-label={b.label}
          title={b.label}
          className={`relative flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lift transition-transform duration-200 hover:scale-110 ${b.className}`}
        >
          {b.ring && (
            <span
              className="absolute inset-0 animate-ping rounded-full bg-brand-500/40 motion-reduce:hidden"
              aria-hidden="true"
            />
          )}
          <span className="relative">{b.content}</span>
        </a>
      ))}
    </aside>
  )
}
