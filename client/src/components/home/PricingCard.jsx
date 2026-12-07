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
      className={`relative flex flex-col rounded-2xl border p-6 ${
        plan.highlight
          ? 'border-primary-500 bg-white shadow-card-hover lg:-mt-4 lg:mb-4'
          : 'border-neutral-200 bg-white shadow-card'
      }`}
    >
      {plan.highlight && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-500 px-3 py-1 text-xs font-semibold text-white">
          Phổ biến nhất
        </span>
      )}
      <h3 className="text-lg font-bold text-neutral-900">{plan.name}</h3>
      <p className="text-sm text-neutral-500">{plan.subtitle}</p>
      <p className="mt-4">
        <span className="text-3xl font-extrabold text-primary-600">{formatPrice(plan.price)}</span>
      </p>
      <ul className="mt-5 flex-1 space-y-2.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-neutral-700">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary-600" aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>
      <Link to={ROUTES.booking} className="mt-6">
        <Button className="w-full" variant={plan.highlight ? 'primary' : 'outline'}>
          Đặt lịch ngay
        </Button>
      </Link>
    </article>
  )
}
