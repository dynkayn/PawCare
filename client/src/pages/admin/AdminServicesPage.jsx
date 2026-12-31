import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Textarea from '../../components/ui/Textarea'
import ImageUploader from '../../components/ui/ImageUploader'
import { useFetch } from '../../hooks/useFetch'
import { getServices, createService, updateService, toggleService } from '../../api/services.api'
import { serviceSchema } from '../../utils/validators'
import { SERVICE_TYPES } from '../../utils/constants'
import { formatPrice, formatDuration } from '../../utils/format'
import { tierLabel } from '../../utils/pricing'

const EMPTY_TIER = { minKg: 0, maxKg: 5, price: 0 }
const GALLERY_MAX = 4

// Form nhap moi dong mot y <-> du lieu luu dang mang
const toLines = (list) => (list || []).join('\n')
const fromLines = (text) => String(text || '').split('\n').map((l) => l.trim()).filter(Boolean)

export default function AdminServicesPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState(null)
  const [image, setImage] = useState('')
  const [gallery, setGallery] = useState([])

  const { data, loading, error, reload } = useFetch(
    () => getServices({ includeHidden: true, pageSize: 50 }),
    []
  )

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: '',
      type: 'grooming',
      description: '',
      suitableFor: '',
      includes: '',
      steps: '',
      notes: '',
      duration: 60,
      image: '',
      priceTiers: [EMPTY_TIER],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'priceTiers' })

  function openCreate() {
    reset({
      name: '',
      type: 'grooming',
      description: '',
      suitableFor: '',
      includes: '',
      steps: '',
      notes: '',
      duration: 60,
      image: '',
      priceTiers: [EMPTY_TIER],
    })
    setImage('')
    setGallery([])
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(service) {
    reset({
      name: service.name,
      type: service.type,
      description: service.description,
      duration: service.duration,
      image: service.image,
      suitableFor: service.suitableFor || '',
      includes: toLines(service.includes),
      steps: toLines(service.steps),
      notes: toLines(service.notes),
      priceTiers: service.priceTiers.map((t) => ({ ...t })),
    })
    setImage(service.image || '')
    setGallery((service.gallery || []).map((url) => ({ url, name: 'Ảnh phụ' })))
    setEditing(service)
    setModalOpen(true)
  }

  async function onSubmit(values) {
    setSaving(true)
    try {
      const tiers = values.priceTiers.map((t) => ({
        minKg: Number(t.minKg),
        maxKg: Number(t.maxKg),
        price: Number(t.price),
      }))
      const sorted = [...tiers].sort((a, b) => a.minKg - b.minKg)
      for (let i = 1; i < sorted.length; i += 1) {
        if (sorted[i].minKg < sorted[i - 1].maxKg) {
          toast.error('Các khoảng cân nặng không được chồng lấn nhau')
          setSaving(false)
          return
        }
      }
      const payload = {
        ...values,
        image: image || values.image,
        gallery: gallery.map((g) => g.url),
        includes: fromLines(values.includes),
        steps: fromLines(values.steps),
        notes: fromLines(values.notes),
        priceTiers: tiers,
      }
      if (editing) {
        await updateService(editing.id, payload)
        toast.success('Cập nhật dịch vụ thành công')
      } else {
        await createService(payload)
        toast.success('Thêm dịch vụ thành công')
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleToggle(service) {
    setTogglingId(service.id)
    try {
      await toggleService(service.id)
      toast.success(service.isActive ? 'Đã ẩn dịch vụ' : 'Đã hiển thị dịch vụ')
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <>
      <Helmet>
        <title>Quản lý dịch vụ - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Quản lý dịch vụ</h1>
        <Button className="ml-auto" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm dịch vụ
        </Button>
      </div>

      <div className="card mt-5 overflow-hidden">
        {error ? (
          <p className="py-10 text-center text-sm text-red-600">{error}</p>
        ) : loading ? (
          <div className="space-y-2 p-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-lg bg-ink-200" />
            ))}
          </div>
        ) : data?.items?.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-500">Chưa có dịch vụ nào.</p>
        ) : (
          <div className="divide-y divide-ink-100">
            {data?.items?.map((service) => (
              <div key={service.id} className="flex items-center gap-4 p-4">
                <img
                  src={service.image}
                  alt={service.name}
                  loading="lazy"
                  className="h-14 w-20 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-ink-900">{service.name}</h2>
                    <Badge color={service.isActive ? 'success' : 'neutral'}>
                      {service.isActive ? 'Hiển thị' : 'Đã ẩn'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-500">
                    {SERVICE_TYPES.find((t) => t.value === service.type)?.label} ·{' '}
                    {formatDuration(service.duration)}
                  </p>
                  <p className="mt-1 text-xs text-ink-600">
                    {service.priceTiers
                      .map((t) => `${tierLabel(t)}: ${formatPrice(t.price)}`)
                      .join(' · ')}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggle(service)}
                    loading={togglingId === service.id}
                    aria-label={service.isActive ? 'Ẩn dịch vụ' : 'Hiện thị dịch vụ'}
                  >
                    {service.isActive ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(service)}
                    aria-label="Sửa dịch vụ"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Cập nhật dịch vụ' : 'Thêm dịch vụ'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Hủy
            </Button>
            <Button onClick={handleSubmit(onSubmit)} loading={saving}>
              {editing ? 'Lưu thay đổi' : 'Thêm dịch vụ'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Tên dịch vụ"
            error={errors.name?.message}
            {...register('name')}
          />
          <Select
            label="Loại dịch vụ"
            options={SERVICE_TYPES}
            error={errors.type?.message}
            {...register('type')}
          />
          <Textarea
            label="Mô tả"
            rows={3}
            error={errors.description?.message}
            {...register('description')}
          />
          <Input
            label="Phù hợp với"
            error={errors.suitableFor?.message}
            {...register('suitableFor')}
          />
          <Textarea label="Dịch vụ bao gồm" hint="Mỗi dòng một ý" rows={4} {...register('includes')} />
          <Textarea label="Quy trình thực hiện" hint="Mỗi dòng một bước" rows={5} {...register('steps')} />
          <Textarea label="Lưu ý cho khách" hint="Mỗi dòng một ý" rows={3} {...register('notes')} />
          <Input
            label="Thời lượng (phút)"
            type="number"
            error={errors.duration?.message}
            {...register('duration')}
          />

          <div>
            <p className="label-base">Ảnh dịch vụ</p>
            <ImageUploader
              value={image ? [{ url: image, name: 'Ảnh dịch vụ' }] : []}
              onChange={(list) => setImage(list[0]?.url || '')}
              max={1}
              urlLabel="Hoặc dán đường dẫn ảnh dịch vụ"
            />
          </div>

          <div>
            <p className="label-base">Ảnh phụ ở trang chi tiết (tối đa {GALLERY_MAX})</p>
            <ImageUploader
              value={gallery}
              onChange={setGallery}
              max={GALLERY_MAX}
              urlLabel="Hoặc dán đường dẫn ảnh phụ"
            />
          </div>

          <div>
            <p className="label-base">Bảng giá theo khoảng cân nặng</p>
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-end gap-2">
                  <Input
                    label="Từ (kg)"
                    type="number"
                    step="0.5"
                    containerClassName="flex-1"
                    error={errors.priceTiers?.[index]?.minKg?.message}
                    {...register(`priceTiers.${index}.minKg`)}
                  />
                  <Input
                    label="Đến (kg)"
                    type="number"
                    step="0.5"
                    containerClassName="flex-1"
                    error={errors.priceTiers?.[index]?.maxKg?.message}
                    {...register(`priceTiers.${index}.maxKg`)}
                  />
                  <Input
                    label="Giá"
                    type="number"
                    containerClassName="flex-1"
                    error={errors.priceTiers?.[index]?.price?.message}
                    {...register(`priceTiers.${index}.price`)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                    aria-label="Xóa khoảng cân nặng"
                    className="mb-0.5 text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => append({ ...EMPTY_TIER })}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Thêm khoảng
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}