import { Phone, MapPin, CalendarPlus, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import SocialIcon from './SocialIcon'
import { useSettings } from '../../context/SettingsContext'
import { ROUTES } from '../../utils/constants'

const ACTIONS = [
  { key: 'call', label: 'Gọi điện', icon: Phone, href: 'tel:' },
  { key: 'map', label: 'Chỉ đường', icon: MapPin, href: 'https://maps.google.com' },
  { key: 'book', label: 'Đặt lịch', icon: CalendarPlus, to: ROUTES.booking },
  { key: 'zalo', label: 'Zalo', icon: Send, href: 'https://zalo.me' },
  { key: 'facebook', label: 'Facebook', social: 'facebook', href: 'https://facebook.com' },
]

export default function ContactBar() {
  const { settings } = useSettings()
  const phoneHref = `tel:${String(settings.phone || '').replace(/\s/g, '')}`

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 shadow-[0_-2px_8px_rgba(15,23,42,0.06)] backdrop-blur md:hidden">
      <div className="grid grid-cols-5">
        {ACTIONS.map((action) => {
          const Icon = action.icon
          const className =
            'flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-neutral-600 transition active:bg-neutral-100'
          if (action.to) {
            return (
              <Link key={action.key} to={action.to} className={className}>
                <Icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
                {action.label}
              </Link>
            )
          }
          const href = action.key === 'call' ? phoneHref : action.href
          return (
            <a
              key={action.key}
              href={href}
              target={action.key === 'call' ? undefined : '_blank'}
              rel="noreferrer"
              className={className}
            >
              {action.social ? (
                <SocialIcon name={action.social} className="h-5 w-5 text-primary-600" />
              ) : (
                <Icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
              )}
              {action.label}
            </a>
          )
        })}
      </div>
    </div>
  )
}
