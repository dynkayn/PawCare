import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { Save, Plus, Trash2, ImagePlus, Eye, EyeOff, ExternalLink } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import ImageUploader from '../../components/ui/ImageUploader'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useFetch } from '../../hooks/useFetch'
import { getHomeContent, updateHomeContent } from '../../api/home.api'
import { notifyHomeContentChanged } from '../../context/HomeContentContext'

const TEXT_FIELDS = [
  { key: 'featuredServicesTitle', label: 'Tiêu đề khối "Dịch vụ nổi bật"' },
  { key: 'featuredServicesSubtitle', label: 'Mô tả khối "Dịch vụ nổi bật"' },
  { key: 'featuredProductsTitle', label: 'Tiêu đề khối "Sản phẩm bán chạy"' },
  { key: 'featuredProductsSubtitle', label: 'Mô tả khối "Sản phẩm bán chạy"' },
  { key: 'galleryTitle', label: 'Tiêu đề khối "Không gian cửa hàng"' },
  { key: 'gallerySubtitle', label: 'Mô tả khối "Không gian cửa hàng"' },
  { key: 'promoTitle', label: 'Tiêu đề khối "Khuyến mãi & Phản hồi"' },
  { key: 'contactTitle', label: 'Tiêu đề khối "Liên hệ nhanh"' },
  { key: 'contactSubtitle', label: 'Mô tả khối "Liên hệ nhanh"' },
]

function toForm(data) {
  return {
    intro: { ...data.intro },
    banners: (data.banners || []).map((b) => ({ ...b })),
    galleryImages: [...(data.galleryImages || [])],
    ...Object.fromEntries(TEXT_FIELDS.map((f) => [f.key, data[f.key] ?? ''])),
  }
}

export default function AdminHomeContentPage() {
  const { data, loading, error, reload } = useFetch(() => getHomeContent(), [])
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingBanner, setDeletingBanner] = useState(null)
  const [deletingImage, setDeletingImage] = useState(null)

  // Moi lan tai xong du lieu tu API thi nap lai vao form
  const [loadedData, setLoadedData] = useState(null)
  if (data && data !== loadedData) {
    setLoadedData(data)
    setForm(toForm(data))
  }

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function updateIntro(key, value) {
    setForm((prev) => ({ ...prev, intro: { ...prev.intro, [key]: value } }))
  }

  function updateBanner(index, patch) {
    setForm((prev) => ({
      ...prev,
      banners: prev.banners.map((b, i) => (i === index ? { ...b, ...patch } : b)),
    }))
  }

  function addBanner() {
    setForm((prev) => ({
      ...prev,
      banners: [
        ...prev.banners,
        {
          id: `bnr-${Date.now()}`,
          title: 'Tiêu đề banner mới',
          subtitle: 'Mô tả ngắn cho banner',
          image: '',
          buttonText: 'Đặt lịch ngay',
          buttonLink: '/dat-lich',
          secondaryText: 'Xem sản phẩm',
          secondaryLink: '/san-pham',
          showText: true,
          isActive: true,
        },
      ],
    }))
  }

  function removeBanner(index) {
    setForm((prev) => ({
      ...prev,
      banners: prev.banners.filter((_, i) => i !== index),
    }))
  }

  function addGalleryImage() {
    setForm((prev) => ({ ...prev, galleryImages: [...prev.galleryImages, ''] }))
  }

  function updateGalleryImage(index, value) {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.map((img, i) => (i === index ? value : img)),
    }))
  }

  function removeGalleryImage(index) {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== index),
    }))
  }

  async function handleSave() {
    setSaving(true)
    try {
      await updateHomeContent({
        ...form,
        galleryImages: form.galleryImages.filter(Boolean),
      })
      notifyHomeContentChanged()
      toast.success('Đã lưu giao diện trang chủ')
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteBanner() {
    removeBanner(deletingBanner)
    setDeletingBanner(null)
    toast.success('Đã xóa banner')
  }

  async function handleDeleteImage() {
    removeGalleryImage(deletingImage)
    setDeletingImage(null)
    toast.success('Đã xóa ảnh')
  }

  if (loading) {
    return (
      <div className="card p-5 text-sm text-ink-500">Đang tải nội dung trang chủ...</div>
    )
  }

  if (error) {
    return <div className="card p-5 text-sm text-red-600">{error}</div>
  }

  if (!form) return null

  return (
    <>
      <Helmet>
        <title>Giao diện trang chủ - PawCare Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink-900 md:text-2xl">
            Giao diện trang chủ
          </h1>
          <p className="mt-1 text-sm text-ink-600">
            Chỉnh sửa banner, ảnh và tiêu đề hiển thị trên trang chủ PawCare.
          </p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => window.open('/', '_blank')}>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Xem trang chủ
          </Button>
          <Button onClick={handleSave} loading={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Lưu thay đổi
          </Button>
        </div>
      </div>

      <section className="card mt-5 p-5">
        <h2 className="mb-4 font-bold text-ink-900">Banner hero (slider)</h2>
        <div className="space-y-4">
          {form.banners.map((banner, index) => (
            <div key={banner.id || index} className="rounded-xl border border-ink-200 p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-ink-900">Banner {index + 1}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    updateBanner(index, { isActive: banner.isActive === false })
                  }
                  aria-label={banner.isActive ? 'Ẩn banner' : 'Hiện banner'}
                >
                  {banner.isActive === false ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto text-red-600"
                  onClick={() => setDeletingBanner(index)}
                  aria-label={`Xóa banner ${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Tiêu đề"
                  value={banner.title}
                  onChange={(e) => updateBanner(index, { title: e.target.value })}
                />
                <Input
                  label="Nút chính"
                  value={banner.buttonText}
                  onChange={(e) => updateBanner(index, { buttonText: e.target.value })}
                />
                <Input
                  label="Liên kết nút chính"
                  placeholder="/dat-lich"
                  value={banner.buttonLink}
                  onChange={(e) => updateBanner(index, { buttonLink: e.target.value })}
                />
                <Input
                  label="Nút phụ"
                  value={banner.secondaryText}
                  onChange={(e) => updateBanner(index, { secondaryText: e.target.value })}
                />
                <Input
                  label="Liên kết nút phụ"
                  placeholder="/san-pham"
                  value={banner.secondaryLink}
                  onChange={(e) => updateBanner(index, { secondaryLink: e.target.value })}
                />
              </div>

              <Textarea
                label="Mô tả"
                rows={2}
                className="mt-4"
                value={banner.subtitle}
                onChange={(e) => updateBanner(index, { subtitle: e.target.value })}
              />

              <label className="mt-4 flex items-center gap-2 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={banner.showText === true}
                  onChange={(e) => updateBanner(index, { showText: e.target.checked })}
                />
                Hiện tiêu đề, mô tả và nút đè lên ảnh (bỏ chọn nếu ảnh đã có sẵn chữ)
              </label>

              <div className="mt-4">
                <p className="label-base">Ảnh banner (nên dùng 1366 × 865)</p>
                <ImageUploader
                  value={banner.image ? [{ url: banner.image, name: 'Ảnh banner' }] : []}
                  onChange={(list) => updateBanner(index, { image: list[0]?.url || '' })}
                  max={1}
                  urlLabel="Hoặc dán đường dẫn ảnh"
                />
              </div>
            </div>
          ))}
        </div>

        <Button variant="outline" className="mt-4" onClick={addBanner}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm banner
        </Button>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-4 font-bold text-ink-900">Ảnh không gian cửa hàng</h2>
        <div className="space-y-3">
          {form.galleryImages.map((src, index) => (
            <div key={index} className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label={`Ảnh ${index + 1}`}
                  placeholder="https://..."
                  value={src}
                  onChange={(e) => updateGalleryImage(index, e.target.value)}
                />
              </div>
              <Button
                variant="ghost"
                className="mb-0.5 text-red-600"
                onClick={() => setDeletingImage(index)}
                aria-label={`Xóa ảnh ${index + 1}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
        <Button variant="outline" className="mt-4" onClick={addGalleryImage}>
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          Thêm ảnh
        </Button>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-4 font-bold text-ink-900">Tiêu đề các khối</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {TEXT_FIELDS.map((field) => (
            <Input
              key={field.key}
              label={field.label}
              value={form[field.key] || ''}
              onChange={(e) => updateField(field.key, e.target.value)}
            />
          ))}
        </div>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-4 font-bold text-ink-900">Giới thiệu về PawCare</h2>
        <div className="space-y-4">
          <Input
            label="Tiêu đề"
            value={form.intro?.title || ''}
            onChange={(e) => updateIntro('title', e.target.value)}
          />
          <Textarea
            label="Nội dung giới thiệu"
            rows={4}
            value={form.intro?.description || ''}
            onChange={(e) => updateIntro('description', e.target.value)}
          />
        </div>
      </section>

      <ConfirmDialog
        open={deletingBanner !== null}
        onClose={() => setDeletingBanner(null)}
        onConfirm={handleDeleteBanner}
        danger
        title="Xóa banner"
        confirmText="Xóa"
        message={`Xóa banner ${Number(deletingBanner) + 1}? Nhớ bấm "Lưu thay đổi" để áp dụng.`}
      />

      <ConfirmDialog
        open={deletingImage !== null}
        onClose={() => setDeletingImage(null)}
        onConfirm={handleDeleteImage}
        danger
        title="Xóa ảnh"
        confirmText="Xóa"
        message={`Xóa ảnh ${Number(deletingImage) + 1}? Nhớ bấm "Lưu thay đổi" để áp dụng.`}
      />
    </>
  )
}
