import { useCallback, useEffect, useRef, useState } from 'react'

export function useFetch(fetcher, deps = [], options = {}) {
  const { immediate = true } = options
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)
  const mounted = useRef(true)
  const fetcherRef = useRef(fetcher)
  // Doi ngay lien tuc: ket qua cua lan goi cu den tre khong duoc de len lan moi
  const latest = useRef(0)

  // Luon giu ham fetcher moi nhat ma khong lam load() doi danh tinh
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const load = useCallback(async (...args) => {
    const call = ++latest.current
    const isCurrent = () => mounted.current && call === latest.current
    setLoading(true)
    setError(null)
    try {
      const result = await fetcherRef.current(...args)
      if (isCurrent()) setData(result)
      return result
    } catch (err) {
      if (isCurrent()) setError(err.message || 'Đã có lỗi xảy ra')
      return null
    } finally {
      if (isCurrent()) setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Tai du lieu moi khi deps doi la dung muc dich cua effect (dong bo voi API ben ngoai)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (immediate) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading, error, reload: load, setData }
}
