import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Landmark, Save, Store, Clock, Users, RotateCcw } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import Select from '../../components/ui/Select'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useFetch } from '../../hooks/useFetch'
import { getSettings, updateSettings } from '../../api/settings.api'
import { resetSampleData } from '../../api/auth.api'
import { useSettings } from '../../context/SettingsContext'
import { BANKS } from '../../utils/vietqr'
import { settingsSchema } from '../../utils/validators'

export default function AdminSettingsPage() {
  const { data, loading, error } = useFetch(() => getSettings(), [])
  const { setSettings } = useSettings()
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetting, setResetting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      storeName: 'PawCare',
      address: '',
      phone: '',
      email: '',
      openTime: '08:00',
      closeTime: '20:00',
      capacity: 3,
      slotStep: 30,
      bankBin: '970407',
      bankAccount: '',
      bankHolder: '',
    },
  })

  useEffect(() => {
    if (data) reset(data)
  }, [data, reset])

  async function onSubmit(values) {
    try {
      setSettings(await updateSettings(values))
      toast.success('Đã lưu cài đặt cửa hàng')
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function handleReset() {
    setResetting(true)
    try {
      await resetSampleData()
      toast.success('Đã đặt lại dữ liệu mẫu, trang sẽ tải lại')
      setConfirmReset(false)
      window.setTimeout(() => window.location.reload(), 800)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Cài đặt cửa hàng - PawCare Admin</title>
      </Helmet>

      <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Cài đặt cửa hàng</h1>

      {error ? (
        <div className="card mt-5 p-5 text-sm text-red-600">{error}</div>
      ) : loading ? (
        <div className="card mt-5 p-5 text-sm text-ink-500">Đang tải cài đặt...</div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-5 space-y-5"
          noValidate
        >
          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-ink-900">
              <Store className="h-5 w-5 text-brand-500" aria-hidden="true" />
              Thông tin cửa hàng
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Tên cửa hàng"
                error={errors.storeName?.message}
                {...register('storeName')}
              />
              <Input
                label="Email liên hệ"
                type="email"
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                label="Số điện thoại"
                error={errors.phone?.message}
                {...register('phone')}
              />
              <Textarea
                label="Địa chỉ"
                rows={2}
                containerClassName="sm:col-span-2"
                error={errors.address?.message}
                {...register('address')}
              />
            </div>
          </section>

          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-ink-900">
              <Clock className="h-5 w-5 text-mint-600" aria-hidden="true" />
              Giờ làm việc &amp; khung giờ
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                label="Giờ mở cửa"
                type="time"
                error={errors.openTime?.message}
                {...register('openTime')}
              />
              <Input
                label="Giờ đóng cửa"
                type="time"
                error={errors.closeTime?.message}
                {...register('closeTime')}
              />
              <Input
                label="Số chỗ làm việc"
                type="number"
                min="1"
                hint="Số lịch hẹn tối đa cùng lúc"
                error={errors.capacity?.message}
                {...register('capacity')}
              />
              <Input
                label="Độ dài khung giờ (phút)"
                type="number"
                min="15"
                step="15"
                hint="Ví dụ 30 phút mỗi khung"
                error={errors.slotStep?.message}
                {...register('slotStep')}
              />
            </div>
          </section>

          <section className="card p-5">
            <h2 className="mb-1 flex items-center gap-2 font-bold text-ink-900">
              <Landmark className="h-5 w-5 text-brand-500" aria-hidden="true" />
              Tài khoản nhận chuyển khoản
            </h2>
            <p className="mb-4 text-sm text-ink-600">
              Dùng để tạo mã QR khi khách thanh toán. Xóa trống số tài khoản thì khách chỉ còn chọn COD.
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <Select
                label="Ngân hàng"
                options={BANKS.map((b) => ({ value: b.bin, label: b.name }))}
                error={errors.bankBin?.message}
                {...register('bankBin')}
              />
              <Input
                label="Số tài khoản"
                inputMode="numeric"
                error={errors.bankAccount?.message}
                {...register('bankAccount')}
              />
              <Input
                label="Chủ tài khoản"
                error={errors.bankHolder?.message}
                {...register('bankHolder')}
              />
            </div>
          </section>

          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-ink-900">
              <Users className="h-5 w-5 text-brand-500" aria-hidden="true" />
              Phân quyền tài khoản quản trị
            </h2>
            <p className="text-sm text-ink-600">
              Tài khoản quản trị mẫu: <span className="font-semibold">admin@pawcare.vn</span> /{' '}
              <span className="font-semibold">admin123</span>. Có thể thêm tài khoản quản trị qua
              API thật khi chuyển sang <code className="rounded bg-ink-100 px-1">VITE_USE_MOCK=false</code>.
            </p>
          </section>

          <section className="card border-red-200 p-5">
            <h2 className="mb-2 font-bold text-ink-900">Đặt lại dữ liệu mẫu</h2>
            <p className="mb-4 text-sm text-ink-600">
              Khôi phục toàn bộ dịch vụ, sản phẩm, lịch hẹn và đơn hàng về trạng thái ban đầu. Dùng khi
              demo và muốn lấy lại dữ liệu sạch.
            </p>
            <Button variant="danger" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Đặt lại dữ liệu mẫu
            </Button>
          </section>

          <div className="flex justify-end">
            <Button type="submit" loading={isSubmitting}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Lưu cài đặt
            </Button>
          </div>
        </form>
      )}

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={handleReset}
        loading={resetting}
        danger
        title="Đặt lại dữ liệu mẫu"
        confirmText="Đặt lại"
        message="Toàn bộ thay đổi đã thực hiện trên dữ liệu mẫu sẽ bị ghi đè. Bạn có chắc không?"
      />
    </>
  )
}
