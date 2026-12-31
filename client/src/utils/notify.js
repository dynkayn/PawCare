import toast from 'react-hot-toast'

// Thong bao dung chung. `action` ({ label, onClick }) hien thanh nut ben trong thong bao,
// `id` giup thong bao cung loai thay the nhau thay vi xep chong.
export const notify = {
  success: (message, options) => toast.success(message, options),
  error: (message, options) => toast.error(message, options),
  info: (message, options) => toast(message, { icon: '🐾', ...options }),
  dismiss: (id) => toast.dismiss(id),
}

export function notifySessionExpired() {
  notify.info('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại', { id: 'session', duration: 6000 })
}
