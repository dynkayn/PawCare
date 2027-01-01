import { Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import AdminLayout from './layouts/AdminLayout'
import AuthLayout from './layouts/AuthLayout'
import PrivateRoute from './routes/PrivateRoute'
import AdminRoute from './routes/AdminRoute'
import ScrollToTop from './components/common/ScrollToTop'
import Spinner from './components/ui/Spinner'
import { lazyWithRetry } from './utils/lazyWithRetry'

const HomePage = lazyWithRetry(() => import('./pages/public/HomePage'))
const ServicesPage = lazyWithRetry(() => import('./pages/public/ServicesPage'))
const ServiceDetailPage = lazyWithRetry(() => import('./pages/public/ServiceDetailPage'))
const ProductsPage = lazyWithRetry(() => import('./pages/public/ProductsPage'))
const ProductDetailPage = lazyWithRetry(() => import('./pages/public/ProductDetailPage'))
const CartPage = lazyWithRetry(() => import('./pages/public/CartPage'))
const NewsPage = lazyWithRetry(() => import('./pages/public/NewsPage'))
const NewsDetailPage = lazyWithRetry(() => import('./pages/public/NewsDetailPage'))
const ContactPage = lazyWithRetry(() => import('./pages/public/ContactPage'))
const LoginPage = lazyWithRetry(() => import('./pages/public/LoginPage'))
const RegisterPage = lazyWithRetry(() => import('./pages/public/RegisterPage'))
const NotFoundPage = lazyWithRetry(() => import('./pages/public/NotFoundPage'))
const ForbiddenPage = lazyWithRetry(() => import('./pages/public/ForbiddenPage'))

const BookingPage = lazyWithRetry(() => import('./pages/customer/BookingPage'))
const CheckoutPage = lazyWithRetry(() => import('./pages/customer/CheckoutPage'))
const ProfilePage = lazyWithRetry(() => import('./pages/customer/ProfilePage'))
const MyPetsPage = lazyWithRetry(() => import('./pages/customer/MyPetsPage'))
const MyAppointmentsPage = lazyWithRetry(() => import('./pages/customer/MyAppointmentsPage'))
const MyOrdersPage = lazyWithRetry(() => import('./pages/customer/MyOrdersPage'))
const OrderDetailPage = lazyWithRetry(() => import('./pages/customer/OrderDetailPage'))
const MyFavoritesPage = lazyWithRetry(() => import('./pages/customer/MyFavoritesPage'))

const AdminDashboardPage = lazyWithRetry(() => import('./pages/admin/AdminDashboardPage'))
const AdminAppointmentsPage = lazyWithRetry(() => import('./pages/admin/AdminAppointmentsPage'))
const AdminServicesPage = lazyWithRetry(() => import('./pages/admin/AdminServicesPage'))
const AdminProductsPage = lazyWithRetry(() => import('./pages/admin/AdminProductsPage'))
const AdminCategoriesPage = lazyWithRetry(() => import('./pages/admin/AdminCategoriesPage'))
const AdminOrdersPage = lazyWithRetry(() => import('./pages/admin/AdminOrdersPage'))
const AdminCustomersPage = lazyWithRetry(() => import('./pages/admin/AdminCustomersPage'))
const AdminContactsPage = lazyWithRetry(() => import('./pages/admin/AdminContactsPage'))
const AdminNewsletterPage = lazyWithRetry(() => import('./pages/admin/AdminNewsletterPage'))
const AdminSettingsPage = lazyWithRetry(() => import('./pages/admin/AdminSettingsPage'))
const AdminHomeContentPage = lazyWithRetry(() => import('./pages/admin/AdminHomeContentPage'))

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner className="h-8 w-8" />
    </div>
  )
}

export default function App() {
  return (
    <>
      <ScrollToTop />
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
            <Route path="tin-tuc/:id" element={<NewsDetailPage />} />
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
              path="tai-khoan/yeu-thich"
              element={
                <PrivateRoute>
                  <MyFavoritesPage />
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
            <Route path="lien-he" element={<AdminContactsPage />} />
            <Route path="nhan-tin" element={<AdminNewsletterPage />} />
            <Route path="cai-dat" element={<AdminSettingsPage />} />
            <Route path="trang-chu" element={<AdminHomeContentPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  )
}