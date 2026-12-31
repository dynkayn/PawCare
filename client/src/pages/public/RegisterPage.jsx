import { Helmet } from 'react-helmet-async'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useAuth } from '../../context/AuthContext'
import { registerSchema } from '../../utils/validators'
import { ROUTES } from '../../utils/constants'

export default function RegisterPage() {
  const { register: registerAccount } = useAuth()
  const navigate = useNavigate()
  // Trang khach dinh vao truoc khi phai dang nhap / dang ky
  const from = useLocation().state?.from
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  })

  async function onSubmit(values) {
    setFormError('')
    try {
      const user = await registerAccount({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      })
      toast.success(`Đăng ký thành công! Chào mừng ${user.name}.`)
      navigate(from || ROUTES.home, { replace: true })
    } catch (error) {
      setFormError(error.message)
      toast.error(error.message)
    }
  }

  return (
    <>
      <Helmet>
        <title>Đăng ký - PawCare</title>
      </Helmet>

      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card md:p-8">
        <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Đăng ký tài khoản</h1>
        <p className="mt-1.5 text-sm text-ink-600">
          Tạo tài khoản để đặt lịch và theo dõi đơn hàng của bạn.
        </p>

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
            label="Họ và tên"
            autoComplete="name"
            placeholder="Nguyễn Văn A"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="ban@email.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Số điện thoại"
            type="tel"
            autoComplete="tel"
            placeholder="0909 123 456"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <div className="relative">
            <Input
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Tối thiểu 8 ký tự, có chữ và số"
              error={errors.password?.message}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-3 top-[34px] text-ink-500 transition hover:text-ink-600"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <Input
            label="Nhập lại mật khẩu"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="••••••••"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" loading={isSubmitting} className="w-full">
            Đăng ký
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-600">
          Đã có tài khoản?{' '}
          <Link to={ROUTES.login} state={{ from }} className="font-semibold text-brand-600 hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </>
  )
}