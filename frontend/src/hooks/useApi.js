import { useCallback, useEffect, useRef, useState } from 'react'
import { getApiError } from '../utils/format'

/**
 * Small data-fetching hook. The fetcher is stored in a ref so callers can pass
 * an inline function without causing an infinite render loop.
 */
export default function useApi(fetcher, deps = [], options = {}) {
  const { immediate = true } = options
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true)
      setError(null)
      try {
        const res = await fetcherRef.current()
        setData(res?.data ?? null)
        return res?.data ?? null
      } catch (err) {
        const parsed = getApiError(err)
        setError(parsed)
        return null
      } finally {
        setLoading(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    deps,
  )

  useEffect(() => {
    if (immediate) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, immediate])

  return { data, loading, error, reload: load, setData }
}
