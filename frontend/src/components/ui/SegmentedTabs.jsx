import { cn } from '../../utils/format'

/** Underline tabs for state filters. Avoids pillbuttons and keeps list pages editorial. */
export default function SegmentedTabs({
  items,
  value,
  onChange,
  label = 'Penyaringan',
  className,
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('flex flex-wrap gap-x-6 gap-y-1 border-b border-slate-200', className)}
    >
      {items.map((item) => {
        const active = value === item.value
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              '-mb-px border-b-2 py-2.5 text-sm font-medium transition',
              active
                ? 'border-brand-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
