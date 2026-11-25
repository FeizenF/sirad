import { cn } from '../../utils/format'

export function Card({ className, children, as: Tag = 'div', ...props }) {
  return (
    <Tag className={cn('surface', className)} {...props}>
      {children}
    </Tag>
  )
}

export function CardHeader({
  title,
  description,
  action,
  icon: Icon,
  className,
  children,
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5',
        className,
      )}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />}
          <h2 className="text-sm font-semibold tracking-tight text-slate-900">{title}</h2>
        </div>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
      {children}
    </div>
  )
}

export function CardBody({ className, children, ...props }) {
  return (
    <div className={cn('px-4 py-4 sm:px-5 sm:py-5', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ className, children }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-5',
        className,
      )}
    >
      {children}
    </div>
  )
}
