import { useCallback, useEffect, useRef, useState } from 'react'

export function useFetch(fetcher, deps = [], options = {}) {
  const { immediate = true } = options
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)
  const mounted = useRef(true)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const load = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetcherRef.current(...args)
      if (mounted.current) setData(result)
      return result
    } catch (err) {
      if (mounted.current) setError(err.message || 'Đã có lỗi xảy ra')
      return null
    } finally {
      if (mounted.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (immediate) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading, error, reload: load, setData }
}
