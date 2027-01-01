import { Link } from 'react-router-dom'
import { CheckCircle2, Dog, Cat, PenLine, XCircle } from 'lucide-react'
import { PawHeading } from './PawHeading'
import Reveal from '../ui/Reveal'
import { ROUTES } from '../../utils/constants'

// Gia "chi tu" khop voi gia thap nhat cua PAW BATH, PAW SPA, PAW GROOMING (srv-1, srv-2, srv-4)
export const COMBOS = [
  { id: 1, serviceId: 'srv-1', name: 'PAW BATH', price: '180.000', items: [['Tắm sấy', true], ['Vệ sinh tai, móng', false], ['Cắt tỉa', false]] },
  { id: 2, serviceId: 'srv-2', name: 'PAW SPA', price: '300.000', items: [['Tắm sấy', true], ['Vệ sinh tai, móng', true], ['Cắt tỉa', false]] },
  { id: 3, serviceId: 'srv-4', name: 'PAW GROOMING', price: '380.000', items: [['Tắm sấy', true], ['Vệ sinh tai, móng', true], ['Cắt tỉa', true]] },
]

export default function ComboPricing() {
  return (
    <section className="relative overflow-hidden py-16 md:py-20">
      <img src="/images/pawcare/trangchu/dau-chan-gia.webp" alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute left-[3%] top-10 hidden w-80 lg:block" />

      <div className="container-page relative grid items-center gap-10 lg:grid-cols-[260px_1fr]">
        <PawHeading title="Bảng giá" align="left" className="!mb-0 text-center lg:text-left" />

        <div className="grid gap-6 md:grid-cols-3">
          {COMBOS.map((c, i) => (
            <Reveal key={c.id} delay={i * 90}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-forest-700 bg-white pb-6 text-center">
                <div className="mt-5 flex justify-center text-forest-700" aria-hidden="true">
                  <Dog className="h-8 w-8" strokeWidth={1.5} />
                  <Cat className="-ml-2 mt-3 h-7 w-7" strokeWidth={1.5} />
                </div>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-forest-700">{c.name}</h3>

                <div className="ml-5 mt-5 rounded-l-full bg-sand-300 py-4">
                  <p className="text-sm text-ink-600">Chỉ từ</p>
                  <p className="font-display text-4xl font-extrabold text-forest-800">{c.price}</p>
                  <p className="text-sm font-semibold text-ink-600">VNĐ</p>
                </div>

                <ul className="mt-6 space-y-3 text-sm font-semibold uppercase text-ink-800">
                  {c.items.map(([label, ok]) => (
                    <li key={label} className="flex items-center justify-center gap-2">
                      {ok ? (
                        <CheckCircle2 className="h-5 w-5 fill-green-600 text-white" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-5 w-5 fill-red-600 text-white" aria-hidden="true" />
                      )}
                      <span className={ok ? '' : 'text-ink-500'}>
                        <span className="sr-only">{ok ? 'Có: ' : 'Không gồm: '}</span>
                        {label}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 px-4 text-xs uppercase text-ink-500">(Giá sẽ thay đổi theo giống và trọng lượng)</p>

                <Link
                  to={`${ROUTES.booking}?serviceId=${c.serviceId}`}
                  className="mx-auto mt-5 inline-flex items-center gap-2 text-sm italic text-ink-700 transition hover:text-forest-700"
                >
                  <PenLine className="h-4 w-4 text-forest-700" aria-hidden="true" />
                  Đặt lịch ngay
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
