import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import * as api from '../api/favorites.api'
import { useAuth } from './AuthContext'
import { ROUTES } from '../utils/constants'

// San pham yeu thich luu o may chu theo tai khoan, dang nhap may nao cung thay
const FavoritesContext = createContext(null)
// Ban truoc luu tren trinh duyet: chuyen len may chu mot lan roi xoa
const oldKey = (userId) => `pawcare.favorites.${userId}`

function readOld(userId) {
  try {
    return JSON.parse(window.localStorage.getItem(oldKey(userId))) || []
  } catch {
    return []
  }
}

async function load(userId) {
  const old = readOld(userId)
  // San pham khong con ban thi bo qua
  for (const id of old) await api.addFavorite(id).catch((e) => { if (e.code !== 404) throw e })
  window.localStorage.removeItem(oldKey(userId))
  return (await api.getFavorites()).items
}

const EMPTY = { owner: null, items: [], loading: true, error: '' }

export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id || null
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [state, setState] = useState(EMPTY)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!userId) return undefined
    let cancelled = false
    load(userId)
      .then((items) => !cancelled && setState({ owner: userId, items, loading: false, error: '' }))
      .catch((e) => !cancelled && setState({ owner: userId, items: [], loading: false, error: e.message }))
    return () => {
      cancelled = true
    }
  }, [userId, attempt])

  // Du lieu cua tai khoan truoc khong duoc hien cho nguoi sau
  const current = userId && state.owner === userId ? state : EMPTY

  const toggle = useCallback(
    async (productId) => {
      if (!userId) {
        navigate(ROUTES.login, { state: { from: pathname + search } })
        toast('Đăng nhập để lưu sản phẩm yêu thích')
        return
      }
      const liked = current.items.some((p) => p.id === productId)
      try {
        const { items } = await (liked ? api.removeFavorite(productId) : api.addFavorite(productId))
        setState((s) => (s.owner === userId || s.owner === null ? { owner: userId, items, loading: false, error: '' } : s))
      } catch (e) {
        toast.error(e.message)
      }
    },
    [userId, current, navigate, pathname, search]
  )

  const reload = useCallback(() => {
    setState(EMPTY)
    setAttempt((n) => n + 1)
  }, [])

  const value = useMemo(
    () => ({ items: current.items, loading: current.loading, error: current.error, toggle, reload }),
    [current, toggle, reload]
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

// Ngoai provider (test mot thanh phan rieng le) thi coi nhu chua thich gi
const FALLBACK = { items: [], loading: false, error: '', toggle: () => {}, reload: () => {} }

export function useFavorites() {
  return useContext(FavoritesContext) || FALLBACK
}
