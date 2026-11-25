import { cn } from '../../utils/format'

/**
 * Shared navy hero used by the mahasiswa, dosen, and admin dashboards.
 * Keeps padding, typography, and action sizing identical across roles.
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
        'relative mb-6 overflow-hidden rounded-2xl bg-navy-800 p-5 text-white shadow-card sm:p-8',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.35),transparent_60%)]"
      />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-brand-100">
              {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
              {eyebrow}
            </span>
          )}
          <h1 className="hero-title mt-3">{title}</h1>
          {description && (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-200">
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
