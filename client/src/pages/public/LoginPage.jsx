import { Helmet } from 'react-helmet-async'
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import LoginNotice from '../../components/common/LoginNotice'
import { useAuth } from '../../context/AuthContext'
import { loginSchema } from '../../utils/validators'
import { ROUTES } from '../../utils/constants'
import { isBackoffice } from '../../utils/permissions'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const from = useLocation().state?.from
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values) {
    setFormError('')
    try {
      const user = await login(values)
      toast.success(`Chào mừng ${user.name} quay lại PawCare!`, { id: 'session' })
      navigate(from || (isBackoffice(user) ? ROUTES.admin : ROUTES.home), { replace: true })
    } catch (error) {
      setFormError(error.message)
      toast.error(error.message)
    }
  }

  return (
    <>
      <Helmet>
        <title>Đăng nhập - PawCare</title>
      </Helmet>

      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card md:p-8">
        <h1 className="font-display text-xl font-extrabold text-ink-900 md:text-2xl">Đăng nhập</h1>
        <p className="mt-1.5 text-sm text-ink-600">
          Chào mừng bạn quay lại với PawCare.
        </p>

        <LoginNotice from={from} />

        {formError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="ban@email.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <div className="relative">
            <Input
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-1 top-6 flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 transition hover:text-ink-600"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full">
            Đăng nhập
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-600">
          Chưa có tài khoản?{' '}
          <Link to={ROUTES.register} state={{ from }} className="font-semibold text-brand-600 hover:underline">
            Đăng ký ngay
          </Link>
        </p>

        <div className="mt-6 rounded-lg bg-ink-50 p-3.5 text-xs text-ink-600">
          <p className="font-semibold text-ink-700">Tài khoản mẫu để thử:</p>
          <p className="mt-1">Admin: admin@pawcare.vn / admin123</p>
          <p>Nhân viên: nhanvien@pawcare.vn / nhanvien123</p>
          <p>Khách: anh@gmail.com / khach123</p>
        </div>
      </div>
    </>
  )
}