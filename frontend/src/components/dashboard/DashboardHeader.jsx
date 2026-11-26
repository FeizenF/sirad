import { useEffect, useState } from 'react'
import { formatRelative } from '../../utils/format'

function updateLabel(timestamp) {
  const relative = formatRelative(new Date(timestamp).toISOString())
  return relative === 'Baru saja' ? 'Diperbarui baru saja' : `Diperbarui ${relative}`
}

export function UpdatedIndicator({ updatedAt }) {
  const [, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 30000)
    return () => clearInterval(timer)
  }, [])
  return (
    <p className="dash-muted inline-flex items-center gap-2" aria-live="polite">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--dash-accent)]" aria-hidden="true" />
      {updateLabel(updatedAt)}
    </p>
  )
}

export default function DashboardHeader({ eyebrow, title, description, updatedAt }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="dash-label">{eyebrow}</p>
        <h1 className="dash-heading mt-2 text-xl sm:text-2xl">{title}</h1>
        <p className="dash-text mt-2 max-w-2xl">{description}</p>
      </div>
      {updatedAt ? <UpdatedIndicator updatedAt={updatedAt} /> : null}
    </div>
  )
}
