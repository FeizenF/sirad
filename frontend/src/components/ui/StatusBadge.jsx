import { cn } from '../../utils/format'

const VARIANTS = {
  neutral: 'status-neutral',
  success: 'status-success',
  warning: 'status-warning',
  danger: 'status-danger',
  info: 'status-info',
}

export default function StatusBadge({ children, variant = 'neutral', className = '' }) {
  return (
    <span className={cn('status-badge', VARIANTS[variant] ?? VARIANTS.neutral, className)}>
      <span className="status-dot" aria-hidden="true" />
      {children}
    </span>
  )
}
