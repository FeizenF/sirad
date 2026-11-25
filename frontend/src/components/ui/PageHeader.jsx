import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '../../utils/format'

export default function PageHeader({
  title,
  description,
  breadcrumb = [],
  actions,
  className,
}) {
  return (
    <div className={cn('mb-6', className)}>
      {breadcrumb.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-400">
          {breadcrumb.map((item, index) => {
            const last = index === breadcrumb.length - 1
            return (
              <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
                {item.to && !last ? (
                  <Link to={item.to} className="transition hover:text-brand-600">
                    {item.label}
                  </Link>
                ) : (
                  <span className={last ? 'text-slate-600' : ''}>{item.label}</span>
                )}
                {!last && <ChevronRight className="h-3.5 w-3.5" />}
              </span>
            )
          })}
        </nav>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {title}
          </h1>
          {description && (
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
        )}
      </div>
    </div>
  )
}
