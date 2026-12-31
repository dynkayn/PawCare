import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { notify } from '../utils/notify'
import { ROUTES } from '../utils/constants'

// Them / xoa san pham trong gio kem thong bao
export function useCartNotify() {
  const { items, addItem, removeItem, restoreItem } = useCart()
  const navigate = useNavigate()

  // Chi bao thanh cong sau khi gio da duoc luu
  async function addToCart(product, qty = 1) {
    const inCart = items.find((i) => i.product.id === product.id)?.qty || 0
    const added = Math.min(qty, product.stock - inCart)
    const options = {
      id: `cart-${product.id}`,
      action: { label: 'Xem giỏ', onClick: () => navigate(ROUTES.cart) },
    }
    // Gio da co het so hang con lai trong kho thi khong bao "da them"
    if (added <= 0) {
      notify.info(`Giỏ hàng đã có tối đa ${product.stock} "${product.name}" còn trong kho`, options)
      return
    }
    if (!(await addItem(product, added))) return
    notify.success(
      added < qty
        ? `Chỉ còn ${product.stock} trong kho, đã thêm ${added} "${product.name}"`
        : `Đã thêm ${added > 1 ? `${added} ` : ''}"${product.name}" vào giỏ hàng`,
      options
    )
  }

  async function removeFromCart(item) {
    const index = items.indexOf(item)
    if (!(await removeItem(item.product.id))) return
    notify.success(`Đã xóa "${item.product.name}" khỏi giỏ hàng`, {
      id: `cart-${item.product.id}`,
      duration: 6000,
      action: { label: 'Hoàn tác', onClick: () => restoreItem(item, index) },
    })
  }

  return { addToCart, removeFromCart }
}
