import { cn } from '../../utils/format'

const TONES = {
  brand: 'text-brand-600',
  navy: 'text-navy-700',
  success: 'text-emerald-600',
  warning: 'text-amber-600',
  danger: 'text-red-600',
  info: 'text-sky-600',
}

/** Compact metric used inside a divided strip, never as a standalone card. */
export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'brand',
  className,
}) {
  return (
    <div className={cn('metric-cell', className)}>
      <div className="flex items-center gap-1.5">
        {Icon && (
          <Icon className={cn('h-3.5 w-3.5 shrink-0', TONES[tone] || TONES.brand)} aria-hidden="true" />
        )}
        <span className="metric-label">{label}</span>
      </div>
      <p className="metric-value">{value}</p>
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  )
}
