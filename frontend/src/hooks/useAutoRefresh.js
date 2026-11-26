import { useRef } from 'react'
import { useToast } from '../context/ToastContext'
import usePolling from './usePolling'

/**
 * Polls existing API loaders, reports the last refresh time, and shows one
 * toast when the combined response changes after the first successful poll.
 */
export default function useAutoRefresh(
  reloaders,
  { interval = 30000, message = 'Data dashboard berubah sejak kunjungan terakhir.', title = 'Diperbarui otomatis' } = {},
) {
  const toast = useToast()
  const reloadersRef = useRef(reloaders)
  reloadersRef.current = reloaders
  const signatureRef = useRef(null)

  return usePolling(async () => {
    const results = await Promise.all(
      reloadersRef.current.map((reload) => reload({ silent: true })),
    )
    if (results.some((result) => result === null || result === undefined)) return
    const signature = JSON.stringify(results)
    if (signatureRef.current !== null && signature !== signatureRef.current) {
      toast.info(message, title)
    }
    signatureRef.current = signature
  }, { interval })
}
