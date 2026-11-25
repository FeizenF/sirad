import { cn } from '../../utils/format'

const TONES = {
  brand: {
    wrap: 'bg-brand-50 text-brand-600',
    bar: 'bg-brand-500',
  },
  navy: {
    wrap: 'bg-navy-50 text-navy-700',
    bar: 'bg-navy-800',
  },
  success: {
    wrap: 'bg-emerald-50 text-emerald-600',
    bar: 'bg-emerald-500',
  },
  warning: {
    wrap: 'bg-amber-50 text-amber-600',
    bar: 'bg-amber-500',
  },
  danger: {
    wrap: 'bg-red-50 text-red-600',
    bar: 'bg-red-500',
  },
  info: {
    wrap: 'bg-sky-50 text-sky-600',
    bar: 'bg-sky-500',
  },
}

export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'brand',
  className,
}) {
  const style = TONES[tone] || TONES.brand
  return (
    <div className={cn('surface relative overflow-hidden p-5', className)}>
      <span className={cn('absolute inset-x-0 top-0 h-1', style.bar)} />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p>}
        </div>
        {Icon && (
          <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', style.wrap)}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
    </div>
  )
}
