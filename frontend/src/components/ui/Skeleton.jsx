import { cn } from '../../utils/format'

export function SkeletonLine({ className = '' }) {
  return <div className={cn('skeleton h-3 rounded-full', className)} aria-hidden="true" />
}

export default function Skeleton({ rows = 4, className = '' }) {
  return (
    <div className={cn('space-y-3', className)} role="status" aria-label="Memuat data">
      {Array.from({ length: rows }, (_, index) => (
        <SkeletonLine key={index} className={index % 2 === 0 ? 'w-full' : 'w-3/4'} />
      ))}
      <span className="sr-only">Memuat data…</span>
    </div>
  )
}
