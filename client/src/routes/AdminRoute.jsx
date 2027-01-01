import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/ui/Spinner'
import { ROUTES } from '../utils/constants'

// permission: quyen can co de mo trang (xem utils/permissions.js); bo trong = chi can vao duoc khu quan tri
export default function AdminRoute({ children, permission }) {
  const { isAuthenticated, isBackoffice, can, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} state={{ from: location.pathname + location.search }} replace />
  }

  if (!isBackoffice || (permission && !can(permission))) {
    return <Navigate to="/khong-co-quyen" replace />
  }

  return children
}
