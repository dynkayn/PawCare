import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { ShieldAlert, Home } from 'lucide-react'
import Button from '../../components/ui/Button'
import { ROUTES } from '../../utils/constants'

export default function ForbiddenPage() {
  return (
    <>
      <Helmet>
        <title>Không có quyền truy cập - PawCare</title>
      </Helmet>

      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <ShieldAlert className="h-16 w-16 text-amber-400" aria-hidden="true" />
        <p className="mt-5 text-6xl font-extrabold text-primary-500">403</p>
        <h1 className="mt-3 text-xl font-bold text-neutral-900 md:text-2xl">
          Bạn không có quyền truy cập trang này
        </h1>
        <p className="mt-2 max-w-md text-sm text-neutral-600">
          Khu vực quản trị chỉ dành cho quản lý viên PawCare. Nếu bạn cần hỗ trợ, hãy liên hệ với
          chúng tôi.
        </p>
        <div className="mt-7">
          <Link to={ROUTES.home}>
            <Button size="lg">
              <Home className="h-4 w-4" aria-hidden="true" />
              Về trang chủ
            </Button>
          </Link>
        </div>
      </div>
    </>
  )
}
