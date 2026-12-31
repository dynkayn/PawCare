import { useReducer } from 'react'
import { useAuth } from '../context/AuthContext'

function readIds(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

// San pham yeu thich, luu rieng cho tung tai khoan tren trinh duyet nay
export function useFavorite(productId) {
  const { user } = useAuth()
  const [, refresh] = useReducer((n) => n + 1, 0)
  const key = `pawcare.favorites.${user?.id || 'guest'}`
  const liked = readIds(key).includes(productId)

  function toggleFavorite() {
    const ids = readIds(key).filter((id) => id !== productId)
    window.localStorage.setItem(key, JSON.stringify(liked ? ids : [...ids, productId]))
    refresh()
  }

  return [liked, toggleFavorite]
}
