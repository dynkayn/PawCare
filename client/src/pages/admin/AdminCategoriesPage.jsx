import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, FolderTree } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Input from '../../components/ui/Input'
import { useFetch } from '../../hooks/useFetch'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../api/products.api'
import { categorySchema } from '../../utils/validators'

export default function AdminCategoriesPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const { data, loading, error, reload } = useFetch(() => getCategories(), [])
  const rows = data || []

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '' },
  })

  function openCreate() {
    reset({ name: '' })
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(category) {
    reset({ name: category.name })
    setEditing(category)
    setModalOpen(true)
  }

  async function onSubmit(values) {
    setSaving(true)
    try {
      if (editing) {
        await updateCategory(editing.id, values)
        toast.success('Cập nhật danh mục thành công')
      } else {
        await createCategory(values)
        toast.success('Thêm danh mục thành công')
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setBusy(true)
    try {
      await deleteCategory(deleting.id)
      toast.success('Đã xóa danh mục')
      setDeleting(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Quản lý danh mục - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-extrabold text-neutral-900 md:text-2xl">Quản lý danh mục</h1>
        <Button className="ml-auto" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm danh mục
        </Button>
      </div>

      <div className="card mt-5 p-4 md:p-5">
        {error ? (
          <div className="py-10 text-center text-sm text-red-600">{error}</div>
        ) : loading ? (
          <div className="py-10 text-center text-sm text-neutral-500">Đang tải dữ liệu...</div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-sm text-neutral-500">Chưa có danh mục nào</div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((category) => (
              <li
                key={category.id}
                className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <FolderTree className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-neutral-900">{category.name}</p>
                  <p className="truncate text-xs text-neutral-500">/{category.slug}</p>
                </div>
                <Badge color={category.productCount > 0 ? 'info' : 'neutral'}>
                  {category.productCount} SP
                </Badge>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEdit(category)}
                    aria-label={`Sửa ${category.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleting(category)}
                    aria-label={`Xóa ${category.name}`}
                    className="text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Cập nhật danh mục' : 'Thêm danh mục'}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Hủy
            </Button>
            <Button onClick={handleSubmit(onSubmit)} loading={saving}>
              {editing ? 'Lưu thay đổi' : 'Thêm danh mục'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Tên danh mục"
            placeholder="Ví dụ: Đồ chơi mèo"
            error={errors.name?.message}
            {...register('name')}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={busy}
        title="Xóa danh mục"
        confirmText="Xóa danh mục"
        message={`Xóa danh mục "${deleting?.name}"? Danh mục đang có sản phẩm sẽ không thể xóa.`}
      />
    </>
  )
}
