import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import { formatPrice } from '../../utils/format'
import { ROUTES } from '../../utils/constants'

export const PRICING_PLANS = [
  {
    id: 'combo-1',
    name: 'Combo 1',
    subtitle: 'Chăm sóc cơ bản',
    price: 350000,
    features: [
      'Tắm bằng sữa tắm chuyên dụng',
      'Sấy và chải lông',
      'Cắt tỉa móng chân',
      'Vệ sinh tai',
      'Kiểm tra da lông',
    ],
    highlight: false,
  },
  {
    id: 'combo-2',
    name: 'Combo 2',
    subtitle: 'Chăm sóc cao cấp',
    price: 550000,
    features: [
      'Tất cả dịch vụ của Combo 1',
      'Cắt tỉa lông theo kiểu',
      'Chăm sóc da lông chuyên sâu',
      'Massage thư giãn',
      'Dưỡng da và lông',
    ],
    highlight: true,
  },
  {
    id: 'combo-3',
    name: 'Combo 3',
    subtitle: 'Combo hoàn chỉnh',
    price: 850000,
    features: [
      'Tất cả dịch vụ của Combo 2',
      'Dưỡng da chuyên sâu',
      'Hồi phục lông',
      'Khám sức khỏe tổng quát',
      'Combo tiêu chuẩn PawCare',
    ],
    highlight: false,
  },
]

export default function PricingCard({ plan }) {
  return (
    <article
      className={`relative flex flex-col p-7 ${
        plan.highlight
          ? 'rounded-3xl bg-gradient-to-br from-brand-500 via-brand-500 to-coral-500 text-white shadow-glow lg:-mt-4 lg:mb-4 lg:scale-[1.03]'
          : 'rounded-3xl border border-ink-100 bg-white shadow-soft'
      }`}
    >
      {plan.highlight && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-honey-400 px-3.5 py-1 text-xs font-bold text-ink-950 shadow-md">
          Phổ biến nhất
        </span>
      )}

      <h3
        className={`font-display text-lg font-extrabold ${
          plan.highlight ? 'text-white' : 'text-ink-900'
        }`}
      >
        {plan.name}
      </h3>
      <p className={`text-sm ${plan.highlight ? 'text-white/80' : 'text-ink-500'}`}>
        {plan.subtitle}
      </p>

      <p className="mt-4 flex items-baseline gap-1">
        <span
          className={`font-display text-3xl font-extrabold tracking-tight ${
            plan.highlight ? 'text-white' : 'text-brand-600'
          }`}
        >
          {formatPrice(plan.price)}
        </span>
      </p>

      <ul className="mt-6 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li
            key={feature}
            className={`flex items-start gap-2.5 text-sm ${
              plan.highlight ? 'text-white/90' : 'text-ink-700'
            }`}
          >
            <span
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                plan.highlight ? 'bg-white/25 text-white' : 'bg-mint-100 text-mint-600'
              }`}
            >
              <Check className="h-3 w-3" aria-hidden="true" strokeWidth={3} />
            </span>
            {feature}
          </li>
        ))}
      </ul>

      <Link to={ROUTES.booking} className="mt-7">
        <Button
          className="w-full rounded-xl"
          variant={plan.highlight ? 'secondary' : 'outline'}
        >
          Đặt lịch ngay
        </Button>
      </Link>
    </article>
  )
}
