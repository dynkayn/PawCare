import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getHomeContent } from '../api/home.api'
import { DEFAULT_HOME } from '../mocks/seed/home'

const HomeContext = createContext(null)

// Admin bam "Luu thay doi" -> su kien nay -> trang chu tai lai noi dung moi
export const HOME_CONTENT_CHANGED_EVENT = 'pawcare:home-content-changed'

export function notifyHomeContentChanged() {
  window.dispatchEvent(new CustomEvent(HOME_CONTENT_CHANGED_EVENT))
}

export function HomeContentProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_HOME)

  const refresh = useCallback(() => {
    let cancelled = false
    getHomeContent()
      .then((data) => {
        if (!cancelled && data) setContent(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => refresh(), [refresh])

  useEffect(() => {
    window.addEventListener(HOME_CONTENT_CHANGED_EVENT, refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener(HOME_CONTENT_CHANGED_EVENT, refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  const value = useMemo(() => ({ content, setContent, refresh }), [content, refresh])
  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>
}

export function useHomeContent() {
  const ctx = useContext(HomeContext)
  if (!ctx) throw new Error('useHomeContent phải nằm trong HomeContentProvider')
  return ctx
}
