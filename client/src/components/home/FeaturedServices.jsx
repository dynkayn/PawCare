import { Link } from 'react-router-dom'
import SectionTitle from '../common/SectionTitle'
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
    <section className="container-page py-12 md:py-16">
      <SectionTitle
        title={content.featuredServicesTitle || 'Dịch vụ nổi bật'}
        subtitle={content.featuredServicesSubtitle}
        action={
          <Link to={ROUTES.services}>
            <Button variant="outline" size="sm">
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
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {data?.items?.slice(0, 4).map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </section>
  )
}
