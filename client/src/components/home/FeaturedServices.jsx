import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import ServiceCard from '../services/ServiceCard'
import Button from '../ui/Button'
import { useFetch } from '../../hooks/useFetch'
import { getServices } from '../../api/services.api'
import { ROUTES } from '../../utils/constants'
import Skeleton from '../ui/Skeleton'
import { useHomeContent } from '../../context/HomeContentContext'

export default function FeaturedServices() {
  const { data, loading } = useFetch(() => getServices({ pageSize: 6 }), [])
  const { content } = useHomeContent()

  return (
    <section className="bg-white section-pad">
      <div className="container-page">
        <SectionHeading
          eyebrow="Dịch vụ"
          title={content.featuredServicesTitle || 'Dịch vụ nổi bật'}
          subtitle={content.featuredServicesSubtitle}
          align="between"
          tone="mint"
          action={
            <Link to={ROUTES.services}>
              <Button variant="outline" size="sm" iconRight={ArrowRight}>
                Xem tất cả
              </Button>
            </Link>
          }
        />
        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} variant="card" className="h-72" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {data?.items?.slice(0, 4).map((service, index) => (
              <Reveal key={service.id} delay={index * 80}>
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
