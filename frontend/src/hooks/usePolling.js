import { useEffect, useRef, useState } from 'react'

/**
 * Runs a refresh callback on an interval and when the tab becomes visible.
 * The callback is kept in a ref so callers can pass inline functions safely.
 */
export default function usePolling(callback, { interval = 30000, paused = false } = {}) {
  const callbackRef = useRef(callback)
  callbackRef.current = callback
  const [updatedAt, setUpdatedAt] = useState(() => Date.now())

  useEffect(() => {
    if (paused) return undefined
    let active = true
    const refresh = async () => {
      if (!active) return
      await callbackRef.current?.()
      if (active) setUpdatedAt(Date.now())
    }
    const timer = setInterval(refresh, interval)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      active = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [interval, paused])

  return updatedAt
}
