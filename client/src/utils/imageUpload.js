// Tien ich xu ly anh: doc file tu may, resize va chuyen thanh data URL de luu trong localStorage
import { ACCEPTED_IMAGE_TYPES, IMAGE_MAX_SIZE_MB } from './constants'

export function validateImageFile(file) {
  if (!file) return 'Vui lòng chọn ảnh'
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return 'Chỉ chấp nhận định dạng jpg, png, webp'
  }
  if (file.size / 1024 / 1024 > IMAGE_MAX_SIZE_MB) {
    return `Mỗi ảnh không được vượt quá ${IMAGE_MAX_SIZE_MB} MB`
  }
  return ''
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Không đọc được ảnh'))
    img.src = src
  })
}

// Resize anh ve be gioi han de tiet kiem dung luong localStorage
export async function fileToDataUrl(file, { maxWidth = 1200, quality = 0.82 } = {}) {
  const error = validateImageFile(file)
  if (error) throw new Error(error)

  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const scale = Math.min(1, maxWidth / img.width)
    const width = Math.round(img.width * scale)
    const height = Math.round(img.height * scale)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)
    return canvas.toDataURL('image/jpeg', quality)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function isDataUrl(url) {
  return typeof url === 'string' && url.startsWith('data:')
}
