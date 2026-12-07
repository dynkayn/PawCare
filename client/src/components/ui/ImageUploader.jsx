import { useRef, useState } from 'react'
import { ImagePlus, Star, Trash2, Link2, Upload } from 'lucide-react'
import { ACCEPTED_IMAGE_TYPES, IMAGE_MAX_COUNT, IMAGE_MAX_SIZE_MB } from '../../utils/constants'
import { fileToDataUrl, validateImageFile } from '../../utils/imageUpload'

export default function ImageUploader({
  value = [],
  onChange,
  max = IMAGE_MAX_COUNT,
  allowUrl = true,
  urlLabel = 'Hoặc dán đường dẫn ảnh',
}) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [url, setUrl] = useState('')

  async function handleFiles(event) {
    const files = Array.from(event.target.files || [])
    setError('')
    if (!files.length) return
    if (value.length + files.length > max) {
      setError(`Chỉ được tải tối đa ${max} ảnh`)
      return
    }
    setBusy(true)
    try {
      const previews = []
      for (const file of files) {
        const message = validateImageFile(file)
        if (message) {
          setError(message)
          return
        }
        // eslint-disable-next-line no-await-in-loop
        const dataUrl = await fileToDataUrl(file)
        previews.push({ url: dataUrl, name: file.name })
      }
      onChange([...value, ...previews])
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  function handleAddUrl() {
    const trimmed = url.trim()
    if (!trimmed) return
    if (value.length >= max) {
      setError(`Chỉ được tải tối đa ${max} ảnh`)
      return
    }
    setError('')
    onChange([...value, { url: trimmed, name: trimmed.split('/').pop() || 'Ảnh' }])
    setUrl('')
  }

  function removeAt(index) {
    onChange(value.filter((_, i) => i !== index))
  }

  function setPrimary(index) {
    const target = value[index]
    if (!target) return
    onChange([target, ...value.filter((_, i) => i !== index)])
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((img, index) => (
          <div key={`${img.url}-${index}`} className="relative h-24 w-24">
            <img
              src={img.url}
              alt={img.name || `Ảnh ${index + 1}`}
              className="h-full w-full rounded-lg border border-neutral-200 object-cover"
            />
            {index === 0 && (
              <span className="absolute left-1 top-1 rounded bg-primary-500 px-1.5 py-0.5 text-[10px] font-medium text-white">
                Ảnh đại diện
              </span>
            )}
            <div className="absolute inset-x-1 bottom-1 flex justify-center gap-1">
              {index !== 0 && (
                <button
                  type="button"
                  onClick={() => setPrimary(index)}
                  aria-label="Đặt làm ảnh đại diện"
                  className="rounded bg-white/90 p-1 text-neutral-700 shadow"
                >
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => removeAt(index)}
                aria-label="Xóa ảnh"
                className="rounded bg-white/90 p-1 text-red-600 shadow"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-neutral-300 text-neutral-500 transition hover:border-primary-400 hover:text-primary-600 disabled:opacity-50"
          >
            {busy ? (
              <Upload className="h-5 w-5 animate-pulse" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            )}
            <span className="text-xs">{busy ? 'Đang xử lý...' : 'Tải ảnh lên'}</span>
          </button>
        )}
      </div>

      {allowUrl && (
        <div className="mt-3 flex items-end gap-2">
          <div className="flex-1">
            <label className="label-base" htmlFor="image-url-input">
              {urlLabel}
            </label>
            <div className="relative mt-1">
              <Link2
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                id="image-url-input"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="input-base pl-9"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddUrl}
            disabled={!url.trim() || value.length >= max}
            className="h-11 rounded-lg border border-neutral-300 px-4 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Thêm
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        multiple
        onChange={handleFiles}
        className="hidden"
      />
      <p className="mt-2 text-xs text-neutral-500">
        Tối đa {max} ảnh, mỗi ảnh không quá {IMAGE_MAX_SIZE_MB} MB (jpg, png, webp). Ảnh tải lên được
        nén lại để lưu trong trình duyệt.
      </p>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
