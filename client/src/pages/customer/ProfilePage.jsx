import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { User, KeyRound, Save } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useAuth } from '../../context/AuthContext'
import { updateProfile, changePassword } from '../../api/auth.api'
import { profileSchema, changePasswordSchema } from '../../utils/validators'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '', phone: user?.phone || '' },
  })

  const passwordForm = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  async function onProfileSubmit(values) {
    setSavingProfile(true)
    try {
      const updated = await updateProfile(values)
      updateUser(updated)
      toast.success('Cập nhật hồ sơ thành công')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSavingProfile(false)
    }
  }

  async function onPasswordSubmit(values) {
    setSavingPassword(true)
    try {
      await changePassword(values)
      passwordForm.reset()
      toast.success('Đổi mật khẩu thành công')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Hồ sơ cá nhân - PawCare</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <h1 className="text-2xl font-extrabold text-neutral-900 md:text-3xl">Hồ sơ cá nhân</h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          Cập nhật thông tin liên hệ và mật khẩu của bạn.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="card p-5 md:p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
              <User className="h-4 w-4 text-primary-600" aria-hidden="true" />
              Thông tin cá nhân
            </h2>
            <form
              onSubmit={profileForm.handleSubmit(onProfileSubmit)}
              className="mt-5 space-y-4"
              noValidate
            >
              <Input
                label="Họ và tên"
                error={profileForm.formState.errors.name?.message}
                {...profileForm.register('name')}
              />
              <Input
                label="Số điện thoại"
                type="tel"
                error={profileForm.formState.errors.phone?.message}
                {...profileForm.register('phone')}
              />
              <Input
                label="Email"
                value={user?.email || ''}
                disabled
                hint="Email không thể thay đổi. Liên hệ PawCare nếu bạn cần hỗ trợ."
              />
              <Button type="submit" loading={savingProfile}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Lưu thay đổi
              </Button>
            </form>
          </section>

          <section className="card p-5 md:p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
              <KeyRound className="h-4 w-4 text-primary-600" aria-hidden="true" />
              Đổi mật khẩu
            </h2>
            <form
              onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
              className="mt-5 space-y-4"
              noValidate
            >
              <Input
                label="Mật khẩu hiện tại"
                type="password"
                autoComplete="current-password"
                error={passwordForm.formState.errors.currentPassword?.message}
                {...passwordForm.register('currentPassword')}
              />
              <Input
                label="Mật khẩu mới"
                type="password"
                autoComplete="new-password"
                hint="Tối thiểu 8 ký tự, có chữ và số"
                error={passwordForm.formState.errors.newPassword?.message}
                {...passwordForm.register('newPassword')}
              />
              <Input
                label="Nhập lại mật khẩu mới"
                type="password"
                autoComplete="new-password"
                error={passwordForm.formState.errors.confirmPassword?.message}
                {...passwordForm.register('confirmPassword')}
              />
              <Button type="submit" loading={savingPassword} variant="secondary">
                <Save className="h-4 w-4" aria-hidden="true" />
                Đổi mật khẩu
              </Button>
            </form>
          </section>
        </div>
      </div>
    </>
  )
}