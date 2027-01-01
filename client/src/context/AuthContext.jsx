import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { getMe, login, register } from '../api/auth.api'
import { SESSION_EXPIRED_EVENT } from '../api/http'
import toast from 'react-hot-toast'
import { notifySessionExpired } from '../utils/notify'
import { hasPermission, isBackoffice } from '../utils/permissions'

const AuthContext = createContext(null)

const TOKEN_KEY = 'pawcare.token'
const USER_KEY = 'pawcare.user'
const SESSION_KEY = 'pawcare.session.v1'
export const CHAT_KEY = 'pawcare.chat.v1'

function safeParse(raw, fallback = null) {
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function initState() {
  const token = window.localStorage.getItem(TOKEN_KEY)
  const rawUser = window.localStorage.getItem(USER_KEY)
  const rawSession = window.localStorage.getItem(SESSION_KEY)
  return {
    user: safeParse(rawUser),
    token,
    loading: Boolean(token && rawSession),
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'RESTORE':
      return { ...state, user: action.user, token: action.token, loading: false }
    case 'LOGIN':
      return { user: action.user, token: action.token, loading: false }
    case 'LOGOUT':
      return { user: null, token: null, loading: false }
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.user } }
    default:
      return state
  }
}

function persist(token, user) {
  window.localStorage.setItem(TOKEN_KEY, token)
  window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  window.localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ token, userId: user.id })
  )
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, initState)

  useEffect(() => {
    let cancelled = false
    function expireSession() {
      // Nhieu API cung tra 401 thi chi xu ly lan dau
      if (!window.localStorage.getItem(TOKEN_KEY)) return
      logoutLocal()
      dispatch({ type: 'LOGOUT' })
      notifySessionExpired()
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, expireSession)

    async function restore() {
      if (!state.token) {
        dispatch({ type: 'RESTORE', user: null, token: null })
        return
      }
      try {
        const user = await getMe()
        if (cancelled) return
        window.localStorage.setItem(USER_KEY, JSON.stringify(user))
        dispatch({ type: 'RESTORE', user, token: state.token })
      } catch (error) {
        if (cancelled) return
        // Mat mang hay may chu loi thi giu dang nhap, chi dang xuat khi token khong con hop le
        if (error.code !== 401 && state.user) {
          dispatch({ type: 'RESTORE', user: state.user, token: state.token })
        } else {
          expireSession()
          dispatch({ type: 'LOGOUT' })
        }
      }
    }
    restore()
    return () => {
      cancelled = true
      window.removeEventListener(SESSION_EXPIRED_EVENT, expireSession)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function logoutLocal() {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
    window.localStorage.removeItem(SESSION_KEY)
    // Cuoc tro chuyen co the chua lich hen, ten be cua nguoi vua dang xuat
    window.sessionStorage.removeItem(CHAT_KEY)
    // Bo thong bao cu nhu "Da them ... Xem gio", chung khong con dung sau khi dang xuat
    toast.remove()
  }

  async function handleLogin(credentials) {
    const data = await login(credentials)
    persist(data.token, data.user)
    dispatch({ type: 'LOGIN', user: data.user, token: data.token })
    return data.user
  }

  async function handleRegister(payload) {
    const data = await register(payload)
    persist(data.token, data.user)
    dispatch({ type: 'LOGIN', user: data.user, token: data.token })
    return data.user
  }

  function logout() {
    logoutLocal()
    dispatch({ type: 'LOGOUT' })
  }

  function updateUser(user) {
    window.localStorage.setItem(USER_KEY, JSON.stringify({ ...state.user, ...user }))
    dispatch({ type: 'UPDATE_USER', user })
  }

  const value = useMemo(
    () => ({
      user: state.user,
      token: state.token,
      loading: state.loading,
      isAuthenticated: Boolean(state.user),
      isAdmin: state.user?.role === 'admin',
      isStaff: state.user?.role === 'staff',
      // Admin hoac nhan vien: vao duoc khu quan tri
      isBackoffice: isBackoffice(state.user),
      can: (permission) => hasPermission(state.user, permission),
      login: handleLogin,
      register: handleRegister,
      logout,
      updateUser,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth phải nằm trong AuthProvider')
  return ctx
}
