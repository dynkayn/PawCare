import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { getMe, login, register } from '../api/auth.api'

const AuthContext = createContext(null)

const TOKEN_KEY = 'pawcare.token'
const USER_KEY = 'pawcare.user'
const SESSION_KEY = 'pawcare.session.v1'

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
      } catch {
        if (cancelled) return
        logoutLocal()
        dispatch({ type: 'LOGOUT' })
      }
    }
    restore()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function logoutLocal() {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
    window.localStorage.removeItem(SESSION_KEY)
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
