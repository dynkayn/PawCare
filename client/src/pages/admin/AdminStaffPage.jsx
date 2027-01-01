import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { UserPlus, Trash2, KeyRound, ShieldCheck, ShieldOff, Mail, Phone } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Modal from '../../components/ui/Modal'
import Drawer from '../../components/ui/Drawer'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import ResetPasswordForm from '../../components/admin/ResetPasswordForm'
import { useFetch } from '../../hooks/useFetch'
import { getStaff, createStaff, resetStaffPassword, deleteStaff } from '../../api/staff.api'
import { emailSchema, phoneSchema, passwordSchema } from '../../utils/validators'
import { formatDate } from '../../utils/format'

// Cac phan chi quan tri vien lam duoc, hien cho admin biet nhan vien KHONG thay gi
const ADMIN_ONLY = [
  'Dashboard và báo cáo doanh thu',
  'Dịch vụ, sản phẩm, danh mục',
  'Đăng ký nhận tin',
  'Giao diện trang chủ và cài đặt cửa hàng',
  'Đặt lại mật khẩu khách, xóa yêu cầu tư vấn',
  'Quản lý nhân viên',
]

const staffFormSchema = z.object({
  name: z.string().trim().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
})

const EMPTY_FORM = { name: '', email: '', phone: '', password: '' }

export default function AdminStaffPage() {
  const { data, loading, error, reload } = useFetch(() => getStaff(), [])
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [detail, setDetail] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [removing, setRemoving] = useState(false)

  const staff = data?.items || []
  const permissions = data?.permissions || []

  function openCreate() {
    setForm(EMPTY_FORM)
    setErrors({})
    setCreating(true)
  }

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }))
    setErrors((e) => ({ ...e, [name]: undefined }))
  }

  async function handleCreate(event) {
    event.preventDefault()
    const result = staffFormSchema.safeParse(form)
    if (!result.success) {
      const next = {}
      for (const issue of result.error.issues) next[issue.path[0]] ??= issue.message
      setErrors(next)
      return
    }
    setSaving(true)
    try {
      const user = await createStaff(result.data)
      toast.success(`Đã tạo tài khoản nhân viên ${user.name}`)
      setCreating(false)
      reload()
    } catch (err) {
      if (err.message?.includes('Email')) setErrors({ email: err.message })
      else toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setRemoving(true)
    try {
      const { message } = await deleteStaff(deleting.id)
      toast.success(message)
      if (detail?.id === deleting.id) setDetail(null)
      setDeleting(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setRemoving(false)
    }
  }

  const columns = [
    {
      key: 'name',
      title: 'Nhân viên',
      render: (u) => (
        <div>
          <p className="font-semibold text-ink-900">{u.name}</p>
          <p className="text-xs text-ink-500">{u.email}</p>
        </div>
      ),
    },
    { key: 'phone', title: 'Điện thoại', render: (u) => <span className="whitespace-nowrap">{u.phone}</span> },
    { key: 'createdAt', title: 'Ngày tạo', render: (u) => formatDate(u.createdAt) },
    {
      key: 'actions',
      title: <span className="sr-only">Thao tác</span>,
      render: (u) => (
        <div className="flex justify-end gap-1.5">
          <Button size="sm" variant="outline" onClick={() => setDetail(u)}>
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Đổi mật khẩu
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="!px-2 text-coral-600 hover:!bg-coral-50"
            onClick={() => setDeleting(u)}
            aria-label={`Xóa tài khoản ${u.name}`}
            title="Xóa tài khoản"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Nhân viên - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Nhân viên cửa hàng</h1>
          <p className="mt-0.5 text-sm text-ink-500">
            Tài khoản cho nhân viên đăng nhập vào trang quản trị với quyền giới hạn.
          </p>
        </div>
        <Button className="ml-auto" size="sm" onClick={openCreate}>
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Thêm nhân viên
        </Button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="card p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink-900">
            <ShieldCheck className="h-4 w-4 text-mint-600" aria-hidden="true" />
            Nhân viên được làm
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-ink-700">
            {permissions.map((p) => (
              <li key={p.key}>• {p.label}</li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink-900">
            <ShieldOff className="h-4 w-4 text-coral-600" aria-hidden="true" />
            Chỉ quản trị viên
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-ink-700">
            {ADMIN_ONLY.map((label) => (
              <li key={label}>• {label}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card mt-4 p-4 md:p-5">
        {error ? (
          <div className="py-10 text-center">
            <p className="text-sm text-coral-600">{error}</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => reload()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <Table
            columns={columns}
            rows={staff}
            loading={loading}
            emptyMessage="Chưa có nhân viên nào. Bấm “Thêm nhân viên” để tạo tài khoản."
            renderCard={(u) => (
              <div key={u.id} className="rounded-xl border border-ink-200 bg-white p-4">
                <p className="font-bold text-ink-900">{u.name}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-600">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {u.email}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-600">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {u.phone}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setDetail(u)}>
                    Đổi mật khẩu
                  </Button>
                  <Button size="sm" variant="ghost" className="text-coral-600" onClick={() => setDeleting(u)}>
                    Xóa
                  </Button>
                </div>
              </div>
            )}
          />
        )}
      </div>

      <Modal
        open={creating}
        onClose={() => !saving && setCreating(false)}
        title="Thêm nhân viên"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreating(false)} disabled={saving}>
              Hủy
            </Button>
            <Button type="submit" form="staff-form" loading={saving}>
              Tạo tài khoản
            </Button>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleCreate} className="space-y-3" noValidate>
          <Input
            label="Họ tên"
            value={form.name}
            error={errors.name}
            onChange={(e) => setField('name', e.target.value)}
            autoComplete="off"
          />
          <Input
            label="Email đăng nhập"
            type="email"
            value={form.email}
            error={errors.email}
            onChange={(e) => setField('email', e.target.value)}
            autoComplete="off"
          />
          <Input
            label="Số điện thoại"
            type="tel"
            value={form.phone}
            error={errors.phone}
            onChange={(e) => setField('phone', e.target.value)}
            autoComplete="off"
          />
          <Input
            label="Mật khẩu"
            type="text"
            placeholder="Tối thiểu 8 ký tự, có chữ và số"
            hint="Hiện rõ để bạn đưa lại cho nhân viên. Nhân viên có thể tự đổi trong Hồ sơ cá nhân."
            value={form.password}
            error={errors.password}
            onChange={(e) => setField('password', e.target.value)}
            autoComplete="new-password"
          />
        </form>
      </Modal>

      <Drawer open={Boolean(detail)} onClose={() => setDetail(null)} title="Tài khoản nhân viên">
        {detail && (
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-base font-bold text-ink-900">{detail.name}</p>
              <p className="text-ink-600">{detail.email}</p>
              <p className="text-ink-600">{detail.phone}</p>
            </div>
            <ResetPasswordForm
              key={detail.id}
              customer={detail}
              onReset={resetStaffPassword}
              description="Dùng khi nhân viên quên mật khẩu. Mật khẩu cũ sẽ hết hiệu lực ngay."
            />
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={removing}
        danger
        title="Xóa tài khoản nhân viên"
        confirmText="Xóa tài khoản"
        cancelText="Quay lại"
        message={
          deleting &&
          `Xóa tài khoản của ${deleting.name} (${deleting.email})? Nhân viên sẽ bị đăng xuất và không đăng nhập lại được.`
        }
      />
    </>
  )
}
