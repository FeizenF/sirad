import { Link } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'
import { cn } from '../utils/format'

/**
 * Shared authentication shell so login and registration feel like one flow.
 * `items` accepts { icon, title, text } or { title, text } (rendered with a step number).
 */
export default function AuthLayout({
  badge,
  badgeIcon: BadgeIcon,
  title,
  description,
  items = [],
  note,
  children,
  className,
}) {
  return (
    <div className={cn('flex min-h-screen bg-slate-50', className)}>
      <div className="relative hidden w-1/2 overflow-hidden bg-navy-800 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.35),transparent_55%)]"
        />
        <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl" />

        <div className="relative px-12 pt-12">
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-xl transition hover:opacity-90"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg font-bold text-white">SIRAD</span>
              <span className="block text-xs text-slate-300">
                Rekrutmen Asisten Dosen
              </span>
            </span>
          </Link>
        </div>

        <div className="relative px-12">
          {badge && (
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand-100">
              {BadgeIcon && <BadgeIcon className="h-3.5 w-3.5" aria-hidden="true" />}
              {badge}
            </span>
          )}
          <h1 className="mt-6 text-3xl font-bold leading-tight text-white xl:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200">
              {description}
            </p>
          )}

          {items.length > 0 && (
            <div className="mt-9 space-y-4">
              {items.map((item, index) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-100">
                      {Icon ? (
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      ) : (
                        <span className="text-xs font-bold">{index + 1}</span>
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                        {item.text}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {note && (
            <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-slate-200">
              {note}
            </div>
          )}
        </div>

        <div className="relative px-12 pb-10 text-xs text-slate-300">
          © {new Date().getFullYear()} SIRAD. Sistem Informasi Rekrutmen Asisten Dosen.
        </div>
      </div>

      <div className="flex w-full flex-col px-4 py-10 sm:px-8 lg:w-1/2 lg:px-16 xl:px-24">
        <div className="mx-auto my-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-white">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-base font-bold text-slate-900">SIRAD</span>
                <span className="block text-2xs text-slate-500">
                  Rekrutmen Asisten Dosen
                </span>
              </span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-lg px-1 text-xs font-semibold text-slate-500 transition hover:text-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Beranda
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
