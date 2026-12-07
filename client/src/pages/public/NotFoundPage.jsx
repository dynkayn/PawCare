import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { Home, SearchX } from 'lucide-react'
import Button from '../../components/ui/Button'
import { ROUTES } from '../../utils/constants'

export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>Không tìm thấy trang - PawCare</title>
      </Helmet>

      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <SearchX className="h-16 w-16 text-neutral-300" aria-hidden="true" />
        <p className="mt-5 text-6xl font-extrabold text-primary-500">404</p>
        <h1 className="mt-3 text-xl font-bold text-neutral-900 md:text-2xl">
          Rất tiếc, trang bạn tìm không tồn tại
        </h1>
        <p className="mt-2 max-w-md text-sm text-neutral-600">
          Trang này có thể đã được chuyển hoặc không còn tồn tại. Bạn hãy quay lại trang chủ để tiếp
          tục nhé.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to={ROUTES.home}>
            <Button size="lg">
              <Home className="h-4 w-4" aria-hidden="true" />
              Về trang chủ
            </Button>
          </Link>
          <Link to={ROUTES.services}>
            <Button size="lg" variant="outline">
              Xem dịch vụ
            </Button>
          </Link>
        </div>
      </div>
    </>
  )
}
