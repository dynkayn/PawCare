import { ShieldCheck } from 'lucide-react'

// Dai ten doi tac chay ngang. Dung CHU thay logo that de tranh van de ban quyen.
const PARTNERS = [
  'NutriMax',
  'FreshPet',
  'HappyPaw',
  'PurePet',
  'VetCare',
  'RoyalPet',
  'Zenith Food',
  'CatLitter Pro',
]

export default function BrandMarquee() {
  // Lap lai 2 lan de vong chay lien mach
  const loop = [...PARTNERS, ...PARTNERS]

  return (
    <section className="border-y border-ink-100 bg-ink-50 py-10 md:py-12" aria-label="Đối tác">
      <div className="container-page">
        <p className="flex items-center justify-center gap-2 text-center text-xs font-bold uppercase tracking-[0.18em] text-ink-500">
          <ShieldCheck className="h-4 w-4 text-mint-600" aria-hidden="true" />
          Sản phẩm chính hãng từ các thương hiệu uy tín
        </p>
      </div>

      <div className="group mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <ul className="flex w-max animate-marquee items-center gap-4 group-hover:[animation-play-state:paused]">
          {loop.map((name, index) => (
            <li
              key={`${name}-${index}`}
              className="flex h-14 shrink-0 items-center justify-center rounded-2xl border border-ink-100 bg-white px-7 shadow-soft"
              aria-hidden={index >= PARTNERS.length}
            >
              <span className="whitespace-nowrap font-display text-sm font-extrabold tracking-tight text-ink-400 transition-colors duration-300 hover:text-brand-600">
                {name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
