import { Helmet } from 'react-helmet-async'
import HeroSlider from '../../components/home/HeroSlider'
import FeaturedServices from '../../components/home/FeaturedServices'
import BookingProcess from '../../components/home/BookingProcess'
import GalleryGrid from '../../components/home/GalleryGrid'
import FeaturedProducts from '../../components/home/FeaturedProducts'
import PromoAndReviews from '../../components/home/PromoAndReviews'
import CoreValues from '../../components/home/CoreValues'
import TeamSection from '../../components/home/TeamSection'
import BrandMarquee from '../../components/home/BrandMarquee'
import PricingCard, { PRICING_PLANS } from '../../components/home/PricingCard'
import QuickContact from '../../components/home/QuickContact'
import SectionHeading from '../../components/ui/SectionHeading'
import Reveal from '../../components/ui/Reveal'

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>PawCare - Chăm sóc thú cưng uy tín tại TP. Hồ Chí Minh</title>
        <meta
          name="description"
          content="PawCare cung cấp dịch vụ Spa, Grooming, Khám bệnh, Tiêm phòng, Lưu trú cho thú cưng kèm cửa hàng thức ăn và phụ kiện chính hãng."
        />
      </Helmet>

      <HeroSlider />
      <FeaturedServices />
      <BookingProcess />
      <GalleryGrid />
      <BrandMarquee />
      <FeaturedProducts />
      <PromoAndReviews />
      <CoreValues />
      <TeamSection />

      <section className="bg-white section-pad">
        <div className="container-page">
          <SectionHeading
            eyebrow="Bảng giá"
            title="Bảng giá combo"
            subtitle="Giá thay đổi theo giống và cân nặng của thú cưng"
            align="center"
            tone="honey"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {PRICING_PLANS.map((plan, index) => (
              <Reveal key={plan.id} delay={index * 90}>
                <PricingCard plan={plan} />
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-ink-500">
            * Giá trên chỉ mang tính tham khảo, giá thay đổi theo giống và cân nặng thú cưng.
          </p>
        </div>
      </section>

      <QuickContact />
    </>
  )
}
