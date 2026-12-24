import { Link } from 'react-router-dom'
import { CheckCircle2, Dog, Cat, PenLine, PawPrint, XCircle } from 'lucide-react'
import { PawHeading } from './PawHeading'
import Reveal from '../ui/Reveal'
import { ROUTES } from '../../utils/constants'

// Gia "chi tu" - lay theo gia dich vu grooming thap nhat trong he thong
export const COMBOS = [
  { id: 1, price: '200.000', items: [['Tắm sấy', true], ['Vệ sinh', true], ['Cắt tỉa', false]] },
  { id: 2, price: '300.000', items: [['Tắm sấy', false], ['Vệ sinh', true], ['Cắt tỉa', true]] },
  { id: 3, price: '450.000', items: [['Tắm sấy', true], ['Vệ sinh', true], ['Cắt tỉa', true]] },
]

export default function ComboPricing() {
  return (
    <section className="relative overflow-hidden py-16 md:py-20">
      <div className="pointer-events-none absolute left-[4%] top-16 hidden grid-cols-2 gap-8 text-forest-100 lg:grid" aria-hidden="true">
        {[...Array(6)].map((_, i) => (
          <PawPrint key={i} className={`h-16 w-16 fill-current ${i % 2 ? 'rotate-12' : '-rotate-12'}`} />
        ))}
      </div>

      <div className="container-page relative grid items-end gap-10 lg:grid-cols-[260px_1fr]">
        <PawHeading title="Bảng giá" align="left" className="!mb-0 text-center lg:text-left" />

        <div className="grid gap-6 md:grid-cols-3">
          {COMBOS.map((c, i) => (
            <Reveal key={c.id} delay={i * 90}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-forest-700 bg-white pb-6 text-center">
                <div className="mt-5 flex justify-center text-forest-700" aria-hidden="true">
                  <Dog className="h-8 w-8" strokeWidth={1.5} />
                  <Cat className="-ml-2 mt-3 h-7 w-7" strokeWidth={1.5} />
                </div>
                <h3 className="mt-2 font-display text-3xl font-extrabold text-forest-700">COMBO #{c.id}</h3>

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
                      <span className={ok ? '' : 'text-ink-400'}>
                        <span className="sr-only">{ok ? 'Có: ' : 'Không gồm: '}</span>
                        {label}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 px-4 text-xs uppercase text-ink-500">(Giá sẽ thay đổi theo giống và trọng lượng)</p>

                <Link
                  to={ROUTES.booking}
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
