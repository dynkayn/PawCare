import { useState } from 'react'
import toast from 'react-hot-toast'
import { KeyRound } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import ConfirmDialog from '../ui/ConfirmDialog'
import { resetCustomerPassword } from '../../api/settings.api'
import { passwordSchema } from '../../utils/validators'

// Khach quen mat khau thi goi cho shop: admin dat mat khau moi roi doc cho khach.
// Hien ro chu (khong che) vi admin can doc lai cho khach.
// Dung lai cho tai khoan nhan vien: truyen onReset (goi API khac) va description
export default function ResetPasswordForm({
  customer,
  onReset = resetCustomerPassword,
  description = 'Dùng khi khách quên mật khẩu. Hãy xác minh đúng là khách (gọi số đã đăng ký) trước khi đặt.',
}) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const result = passwordSchema.safeParse(password)
    setError(result.success ? '' : result.error.issues[0].message)
    if (result.success) setConfirming(true)
  }

  async function handleConfirm() {
    setSaving(true)
    try {
      const { message } = await onReset(customer.id, password)
      toast.success(message)
      setPassword('')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
      setConfirming(false)
    }
  }

  return (
    <section className="rounded-xl border border-ink-200 p-4">
      <h3 className="flex items-center gap-2 font-semibold text-ink-900">
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        Đặt lại mật khẩu
      </h3>
      <p className="mt-1 text-xs text-ink-500">
        {description}
      </p>
      <form onSubmit={handleSubmit} className="mt-3 space-y-3" noValidate>
        <Input
          label="Mật khẩu mới"
          type="text"
          autoComplete="off"
          placeholder="Tối thiểu 8 ký tự, có chữ và số"
          value={password}
          error={error}
          onChange={(e) => {
            setPassword(e.target.value)
            setError('')
          }}
        />
        <Button type="submit" size="sm" variant="outline">
          Đặt mật khẩu mới
        </Button>
      </form>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={handleConfirm}
        loading={saving}
        title="Đặt lại mật khẩu"
        confirmText="Đặt lại"
        message={`Đổi mật khẩu của ${customer.name} (${customer.email})? Mật khẩu cũ sẽ không dùng được nữa.`}
      />
    </section>
  )
}
