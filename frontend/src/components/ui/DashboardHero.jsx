import { cn } from '../../utils/format'

/**
 * Editorial page heading shared by role dashboards. Actions stay on the same
 * reading axis as the title so dashboard pages open with information, not decor.
 */
export default function DashboardHero({
  eyebrow,
  icon: Icon,
  title,
  description,
  children,
  className,
}) {
  return (
    <section
      className={cn(
        'mb-6 border-b border-slate-200 pb-5',
        className,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <div className="flex items-center gap-2">
              <span className="h-3 w-0.5 bg-brand-600" aria-hidden="true" />
              <span className="text-2xs font-semibold uppercase tracking-[0.18em] text-brand-600">
                {Icon && <Icon className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />}
                {eyebrow}
              </span>
            </div>
          )}
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          )}
        </div>
        {children && (
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
            {children}
          </div>
        )}
      </div>
    </section>
  )
}
