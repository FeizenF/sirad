import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/format'

export function Spinner({ className }) {
  return (
    <Loader2
      className={cn('h-5 w-5 animate-spin text-brand-600', className)}
      aria-hidden="true"
    />
  )
}

export function PageLoader({ label = 'Memuat data...' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500">
      <div className="flex h-12 w-12 items-center justify-center border border-slate-200 bg-white">
        <Spinner className="h-6 w-6" />
      </div>
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}

export function Skeleton({ className }) {
  return (
    <div className={cn('animate-pulse rounded-lg bg-slate-200/70', className)} />
  )
}

export function CardSkeleton({ rows = 3 }) {
  return (
    <div className="surface p-5">
      <Skeleton className="h-5 w-1/3" />
      <div className="mt-4 space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="surface overflow-hidden">
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="space-y-2 p-4">
        {Array.from({ length: rows }).map((_, row) => (
          <div key={row} className="grid grid-cols-1 gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }).map((_, col) => (
              <Skeleton key={col} className="h-9 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
