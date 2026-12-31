import { Helmet } from 'react-helmet-async'
import HeroSlider from '../../components/home/HeroSlider'
import ServiceArc from '../../components/home/ServiceArc'
import SpaceGallery from '../../components/home/SpaceGallery'
import BestSellerProducts from '../../components/home/BestSellerProducts'
import FeedbackEvents from '../../components/home/FeedbackEvents'
import AboutIntro from '../../components/home/AboutIntro'
import ComboPricing from '../../components/home/ComboPricing'
import RegisterService from '../../components/home/RegisterService'

// Bo cuc theo pawiepethouse.com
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

      <h1 className="sr-only">PawCare - Spa, grooming, khám bệnh và cửa hàng cho thú cưng</h1>
      <HeroSlider />
      <ServiceArc />
      <SpaceGallery />
      <BestSellerProducts />
      <FeedbackEvents />
      <AboutIntro />
      <ComboPricing />
      <RegisterService />
    </>
  )
}
