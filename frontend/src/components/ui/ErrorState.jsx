import { AlertTriangle } from 'lucide-react'
import Button from './Button'

export default function ErrorState({
  message = 'Data belum dapat dimuat.',
  onRetry,
  className = '',
}) {
  return (
    <div className={`error-state ${className}`} role="alert">
      <span className="error-state-icon" aria-hidden="true">
        <AlertTriangle size={18} />
      </span>
      <div>
        <p className="font-medium text-slate-800">Gagal memuat data</p>
        <p className="mt-1 text-sm text-slate-500">{message}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
            Coba lagi
          </Button>
        )}
      </div>
    </div>
  )
}
