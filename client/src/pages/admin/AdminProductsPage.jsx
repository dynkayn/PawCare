import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Star, Eye, EyeOff } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Textarea from '../../components/ui/Textarea'
import Checkbox from '../../components/ui/Checkbox'
import Table from '../../components/ui/Table'
import ImageUploader from '../../components/ui/ImageUploader'
import Pagination from '../../components/ui/Pagination'
import { useFetch } from '../../hooks/useFetch'
import { useDebounce } from '../../hooks/useDebounce'
import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProduct,
} from '../../api/products.api'
import { productSchema } from '../../utils/validators'
import { HEALTH_GROUPS, PRODUCT_PET_TYPES, ADMIN_PAGE_SIZE, LOW_STOCK_THRESHOLD, PLACEHOLDER_IMAGES } from '../../utils/constants'
import { formatPrice } from '../../utils/format'

export default function AdminProductsPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [images, setImages] = useState([])
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  const { data: categories } = useFetch(() => getCategories(), [])
  const { data, loading, error, reload } = useFetch(
    () =>
      getProducts({
        includeHidden: true,
        category: category === 'all' ? undefined : category,
        search: debouncedSearch,
        page,
        pageSize: ADMIN_PAGE_SIZE,
      }),
    [category, debouncedSearch, page]
  )

  const {
    register,
    watch,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      subcategory: '',
      categoryId: '',
      petType: 'dog',
      brand: '',
      description: '',
      price: '',
      salePrice: '',
      stock: 0,
      isActive: true,
      isFeatured: false,
    },
  })

  function openCreate() {
    reset({
      name: '',
      subcategory: '',
      categoryId: categories?.[0]?.id || '',
      petType: 'dog',
      brand: '',
      description: '',
      price: '',
      salePrice: '',
      stock: 0,
      isActive: true,
      isFeatured: false,
    })
    setEditing(null)
    setImages([])
    setModalOpen(true)
  }

  function openEdit(product) {
    reset({
      name: product.name,
      subcategory: product.subcategory || '',
      categoryId: product.categoryId,
      petType: product.petType,
      brand: product.brand,
      description: product.description,
      price: product.price,
      salePrice: product.salePrice ?? '',
      stock: product.stock,
      isActive: product.isActive,
      isFeatured: product.isFeatured,
    })
    setEditing(product)
    setImages(product.images || [])
    setModalOpen(true)
  }

  async function onSubmit(values) {
    setSaving(true)
    try {
      const payload = {
        ...values,
        price: Number(values.price),
        salePrice: values.salePrice ? Number(values.salePrice) : null,
        stock: Number(values.stock),
        images: images.map((img) => ({ url: img.url })),
      }
      if (editing) {
        await updateProduct(editing.id, payload)
        toast.success('Cập nhật sản phẩm thành công')
      } else {
        await createProduct(payload)
        toast.success('Thêm sản phẩm thành công')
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
      await deleteProduct(deleting.id)
      toast.success('Đã ẩn sản phẩm')
      setDeleting(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleToggle(product, patch) {
    try {
      await toggleProduct(product.id, patch)
      if (patch.isFeatured !== undefined) {
        toast.success(patch.isFeatured ? 'Đã đánh dấu sản phẩm nổi bật' : 'Đã bỏ đánh dấu nổi bật')
      } else {
        toast.success(patch.isActive ? 'Sản phẩm đã hiển thị trở lại' : 'Đã ẩn sản phẩm')
      }
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const rows = data?.items || []
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0

  const columns = [
    {
      key: 'name',
      title: 'Sản phẩm',
      render: (r) => (
        <div className="flex items-center gap-3">
          <img
            src={r.images?.[0]?.url || PLACEHOLDER_IMAGES.product}
            alt={r.name}
            className="h-11 w-11 rounded-lg object-cover"
          />
          <div>
            <p className="font-semibold text-ink-900">{r.name}</p>
            <p className="text-xs text-ink-500">{r.brand}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      title: 'Danh mục',
      render: (r) =>
        categories?.find((c) => c.id === r.categoryId)?.name || '-',
    },
    {
      key: 'price',
      title: 'Giá',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-600">
            {formatPrice(r.salePrice ?? r.price)}
          </p>
          {r.salePrice != null && (
            <p className="text-xs text-ink-500 line-through">{formatPrice(r.price)}</p>
          )}
        </div>
      ),
    },
    {
      key: 'stock',
      title: 'Tồn kho',
      render: (r) => (
        <Badge color={r.stock <= LOW_STOCK_THRESHOLD ? 'danger' : 'success'}>
          {r.stock}
        </Badge>
      ),
    },
    {
      key: 'isActive',
      title: 'Trạng thái',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge color={r.isActive ? 'success' : 'neutral'}>
            {r.isActive ? 'Đang bán' : 'Đã ẩn'}
          </Badge>
          {r.isFeatured && <Badge color="primary">Nổi bật</Badge>}
        </div>
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)} aria-label="Sửa sản phẩm">
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleToggle(r, { isActive: !r.isActive })}
            aria-label={r.isActive ? 'Ẩn sản phẩm' : 'Hiện sản phẩm'}
          >
            {r.isActive ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleToggle(r, { isFeatured: !r.isFeatured })}
            aria-label="Đánh dấu nổi bật"
          >
            <Star
              className={`h-3.5 w-3.5 ${r.isFeatured ? 'fill-amber-400 text-amber-400' : ''}`}
              aria-hidden="true"
            />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleting(r)}
            aria-label="Ẩn sản phẩm"
            className="text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Quản lý sản phẩm - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">Quản lý sản phẩm</h1>
        <Button className="ml-auto" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm sản phẩm
        </Button>
      </div>

      <div className="card mt-5 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            type="search"
            placeholder="Tìm theo tên hoặc thương hiệu..."
            aria-label="Tìm kiếm sản phẩm"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
          <Select
            options={[
              { value: 'all', label: 'Tất cả danh mục' },
              ...(categories?.map((c) => ({ value: c.id, label: c.name })) || []),
            ]}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setPage(1)
            }}
            aria-label="Lọc danh mục"
          />
        </div>
      </div>

      <div className="card mt-4 p-4 md:p-5">
        {error ? (
          <div className="py-10 text-center text-sm text-red-600">{error}</div>
        ) : (
          <Table
            columns={columns}
            rows={rows}
            loading={loading}
            emptyMessage="Không có sản phẩm nào phù hợp"
            renderCard={(r) => (
              <div key={r.id} className="rounded-xl border border-ink-200 bg-white p-4">
                <div className="flex items-start gap-3">
                  <img
                    src={r.images?.[0]?.url || PLACEHOLDER_IMAGES.product}
                    alt={r.name}
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink-900">{r.name}</p>
                    <p className="text-xs text-ink-500">{r.brand}</p>
                  </div>
                  <Badge color={r.stock <= LOW_STOCK_THRESHOLD ? 'danger' : 'success'}>
                    {r.stock}
                  </Badge>
                </div>
                <p className="mt-2 font-bold text-brand-600">
                  {formatPrice(r.salePrice ?? r.price)}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => openEdit(r)}>
                    Sửa
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggle(r, { isActive: !r.isActive })}
                  >
                    {r.isActive ? 'Ẩn' : 'Hiện'}
                  </Button>
                </div>
              </div>
            )}
          />
        )}

        <Pagination className="mt-5" page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Hủy
            </Button>
            <Button onClick={handleSubmit(onSubmit)} loading={saving}>
              {editing ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Tên sản phẩm"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input label="Thương hiệu" error={errors.brand?.message} {...register('brand')} />
            <Select
              label="Danh mục"
              options={(categories?.map((c) => ({ value: c.id, label: c.name })) || [])}
              error={errors.categoryId?.message}
              {...register('categoryId')}
            />
            {watch('categoryId') === 'cat-4' && (
              <Select
                label="Nhóm sản phẩm"
                options={HEALTH_GROUPS}
                placeholder="Chọn nhóm sản phẩm"
                error={errors.subcategory?.message}
                {...register('subcategory')}
              />
            )}
            <Select
              label="Loài thú cưng"
              options={PRODUCT_PET_TYPES}
              error={errors.petType?.message}
              {...register('petType')}
            />
            <Input
              label="Giá (đ)"
              type="number"
              error={errors.price?.message}
              {...register('price')}
            />
            <Input
              label="Giá khuyến mại (đ)"
              type="number"
              hint="Để trống nếu không khuyến mại"
              error={errors.salePrice?.message}
              {...register('salePrice')}
            />
            <Input
              label="Tồn kho"
              type="number"
              error={errors.stock?.message}
              {...register('stock')}
            />
          </div>

          <Textarea
            label="Mô tả"
            rows={3}
            error={errors.description?.message}
            {...register('description')}
          />

          <div>
            <p className="label-base">Hình ảnh</p>
            <ImageUploader value={images} onChange={setImages} max={5} />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Checkbox
              label="Đang bán"
              error={errors.isActive?.message}
              {...register('isActive')}
            />
            <Checkbox
              label="Sản phẩm nổi bật"
              error={errors.isFeatured?.message}
              {...register('isFeatured')}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={busy}
        title="Ẩn sản phẩm"
        confirmText="Ẩn sản phẩm"
        message={`Bạn có chắc muốn ẩn "${deleting?.name}" khỏi danh sách bán?`}
      />
    </>
  )
}
