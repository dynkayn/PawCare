import { createContext, useCallback, useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { useAuth } from './AuthContext'
import { useCart } from './CartContext'
import { notify } from '../utils/notify'
import { ROUTES } from '../utils/constants'

const LogoutContext = createContext(null)

// Dang xuat dung chung cho menu tai khoan, menu dien thoai va trang quan tri:
// hoi lai truoc, sau do ve trang chu va bao da dang xuat.
export function LogoutProvider({ children }) {
  const { user, logout } = useAuth()
  const { items } = useCart()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const requestLogout = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])

  function handleConfirm() {
    const name = user?.name
    setOpen(false)
    // Ve trang chu truoc de trang can dang nhap khong kip chuyen sang trang dang nhap
    navigate(ROUTES.home)
    logout()
    notify.success(name ? `Đã đăng xuất. Hẹn gặp lại ${name}!` : 'Đã đăng xuất', { id: 'session' })
  }

  return (
    <LogoutContext.Provider value={requestLogout}>
      {children}
      <ConfirmDialog
        open={open}
        onClose={close}
        onConfirm={handleConfirm}
        danger
        title="Đăng xuất"
        confirmText="Đăng xuất"
        cancelText="Ở lại"
        message={`Bạn có chắc muốn đăng xuất khỏi PawCare?${
          items.length > 0 ? ' Giỏ hàng sẽ được giữ lại cho lần đăng nhập sau.' : ''
        }`}
      />
    </LogoutContext.Provider>
  )
}

export function useLogout() {
  const ctx = useContext(LogoutContext)
  if (!ctx) throw new Error('useLogout phải nằm trong LogoutProvider')
  return ctx
}
