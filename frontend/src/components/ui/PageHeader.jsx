import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '../../utils/format'

export default function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumb = [],
  actions,
  className,
}) {
  return (
    <div className={cn('mb-5 sm:mb-6', className)}>
      {breadcrumb.length > 0 && (
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
        >
          {breadcrumb.map((item, index) => {
            const last = index === breadcrumb.length - 1
            return (
              <span
                key={`${item.label}-${index}`}
                className="inline-flex items-center gap-1.5"
              >
                {item.to && !last ? (
                  <Link
                    to={item.to}
                    className="inline-flex min-h-8 items-center transition hover:text-brand-600"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className={last ? 'text-slate-700' : ''}>{item.label}</span>
                )}
                {!last && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
              </span>
            )
          })}
        </nav>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
          <h1 className="page-title">{title}</h1>
          {description && (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
