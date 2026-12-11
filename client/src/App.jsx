import { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import AdminLayout from './layouts/AdminLayout'
import AuthLayout from './layouts/AuthLayout'
import PrivateRoute from './routes/PrivateRoute'
import AdminRoute from './routes/AdminRoute'
import Spinner from './components/ui/Spinner'

const HomePage = lazy(() => import('./pages/public/HomePage'))
const ServicesPage = lazy(() => import('./pages/public/ServicesPage'))
const ServiceDetailPage = lazy(() => import('./pages/public/ServiceDetailPage'))
const ProductsPage = lazy(() => import('./pages/public/ProductsPage'))
const ProductDetailPage = lazy(() => import('./pages/public/ProductDetailPage'))
const CartPage = lazy(() => import('./pages/public/CartPage'))
const NewsPage = lazy(() => import('./pages/public/NewsPage'))
const ContactPage = lazy(() => import('./pages/public/ContactPage'))
const LoginPage = lazy(() => import('./pages/public/LoginPage'))
const RegisterPage = lazy(() => import('./pages/public/RegisterPage'))
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'))
const ForbiddenPage = lazy(() => import('./pages/public/ForbiddenPage'))

const BookingPage = lazy(() => import('./pages/customer/BookingPage'))
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage'))
const ProfilePage = lazy(() => import('./pages/customer/ProfilePage'))
const MyPetsPage = lazy(() => import('./pages/customer/MyPetsPage'))
const MyAppointmentsPage = lazy(() => import('./pages/customer/MyAppointmentsPage'))
const MyOrdersPage = lazy(() => import('./pages/customer/MyOrdersPage'))
const OrderDetailPage = lazy(() => import('./pages/customer/OrderDetailPage'))

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'))
const AdminAppointmentsPage = lazy(() => import('./pages/admin/AdminAppointmentsPage'))
const AdminServicesPage = lazy(() => import('./pages/admin/AdminServicesPage'))
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'))
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'))
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'))
const AdminCustomersPage = lazy(() => import('./pages/admin/AdminCustomersPage'))
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'))
const AdminHomeContentPage = lazy(() => import('./pages/admin/AdminHomeContentPage'))

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner className="h-8 w-8" />
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="dich-vu" element={<ServicesPage />} />
          <Route path="dich-vu/:id" element={<ServiceDetailPage />} />
          <Route path="san-pham" element={<ProductsPage />} />
          <Route path="san-pham/:slug" element={<ProductDetailPage />} />
          <Route path="gio-hang" element={<CartPage />} />
          <Route path="tin-tuc" element={<NewsPage />} />
          <Route path="lien-he" element={<ContactPage />} />
          <Route path="khong-co-quyen" element={<ForbiddenPage />} />
          <Route
            path="dat-lich"
            element={
              <PrivateRoute>
                <BookingPage />
              </PrivateRoute>
            }
          />
          <Route
            path="thanh-toan"
            element={
              <PrivateRoute>
                <CheckoutPage />
              </PrivateRoute>
            }
          />
          <Route
            path="tai-khoan"
            element={
              <PrivateRoute>
                <ProfilePage />
              </PrivateRoute>
            }
          />
          <Route
            path="tai-khoan/thu-cung"
            element={
              <PrivateRoute>
                <MyPetsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="tai-khoan/lich-hen"
            element={
              <PrivateRoute>
                <MyAppointmentsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="tai-khoan/don-hang"
            element={
              <PrivateRoute>
                <MyOrdersPage />
              </PrivateRoute>
            }
          />
          <Route
            path="tai-khoan/don-hang/:id"
            element={
              <PrivateRoute>
                <OrderDetailPage />
              </PrivateRoute>
            }
          />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="dang-nhap" element={<LoginPage />} />
          <Route path="dang-ky" element={<RegisterPage />} />
        </Route>

        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="lich-hen" element={<AdminAppointmentsPage />} />
          <Route path="dich-vu" element={<AdminServicesPage />} />
          <Route path="san-pham" element={<AdminProductsPage />} />
          <Route path="danh-muc" element={<AdminCategoriesPage />} />
          <Route path="don-hang" element={<AdminOrdersPage />} />
          <Route path="khach-hang" element={<AdminCustomersPage />} />
          <Route path="cai-dat" element={<AdminSettingsPage />} />
          <Route path="trang-chu" element={<AdminHomeContentPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}