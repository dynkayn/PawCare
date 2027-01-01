import { useFavorites } from '../context/FavoritesContext'

// Trang thai yeu thich cua mot san pham: [dangThich, doiTrangThai]
export function useFavorite(productId) {
  const { items, toggle } = useFavorites()
  return [items.some((p) => p.id === productId), () => toggle(productId)]
}
