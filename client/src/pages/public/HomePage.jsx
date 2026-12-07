import { Helmet } from 'react-helmet-async'
import HeroSlider from '../../components/home/HeroSlider'
import FeaturedServices from '../../components/home/FeaturedServices'
import GalleryGrid from '../../components/home/GalleryGrid'
import FeaturedProducts from '../../components/home/FeaturedProducts'
import PromoAndReviews from '../../components/home/PromoAndReviews'
import CoreValues from '../../components/home/CoreValues'
import PricingCard, { PRICING_PLANS } from '../../components/home/PricingCard'
import QuickContact from '../../components/home/QuickContact'
import SectionTitle from '../../components/common/SectionTitle'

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
      <GalleryGrid />
      <FeaturedProducts />
      <PromoAndReviews />
      <CoreValues />

      <section className="bg-neutral-50 py-12 md:py-16">
        <div className="container-page">
          <SectionTitle
            title="Bảng giá combo"
            subtitle="Giá thay đổi theo giống và cân nặng của thú cưng"
            align="center"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {PRICING_PLANS.map((plan) => (
              <PricingCard key={plan.id} plan={plan} />
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-neutral-500">
            * Giá trên chỉ mang tính tham khảo, giá thay đổi theo giống và cân nặng thú cưng.
          </p>
        </div>
      </section>

      <QuickContact />
    </>
  )
}
