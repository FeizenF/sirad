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
        'flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5',
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Icon className="h-4.5 w-4.5" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-slate-500">{description}</p>
          )}
        </div>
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
        'flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-5',
        className,
      )}
    >
      {children}
    </div>
  )
}
