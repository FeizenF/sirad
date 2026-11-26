import { Link } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'
import { cn } from '../utils/format'

/**
 * Shared authentication shell. The navy panel reads like an information sheet,
 * not a decorative split-screen: a short statement followed by numbered steps.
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
    <div className={cn('flex min-h-screen bg-white', className)}>
      <div className="relative hidden w-[42%] flex-col justify-between border-r border-slate-200 bg-navy-800 px-10 py-10 text-white lg:flex xl:px-14">
        <span className="pointer-events-none absolute left-6 top-6 h-4 w-4 border-l border-t border-white/30" aria-hidden="true" />
        <span className="pointer-events-none absolute right-6 top-6 h-4 w-4 border-r border-t border-white/30" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-6 left-6 h-4 w-4 border-b border-l border-white/30" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-6 right-6 h-4 w-4 border-b border-r border-white/30" aria-hidden="true" />
        <Link to="/" className="inline-flex min-h-11 items-center gap-2.5" aria-label="SIRAD, ke beranda">
          <span className="flex h-8 w-8 items-center justify-center border border-white/25">
            <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-semibold">SIRAD</span>
            <span className="block text-2xs text-slate-300">Rekrutmen Asisten Dosen</span>
          </span>
        </Link>

        <div className="py-12">
          {badge && (
            <div className="flex items-center gap-2">
              <span className="h-3 w-0.5 bg-brand-400" aria-hidden="true" />
              <span className="eyebrow-mono text-brand-300">
                {BadgeIcon && <BadgeIcon className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />}
                {badge}
              </span>
            </div>
          )}
          <h1 className="mt-5 max-w-md text-2xl font-semibold leading-snug tracking-tight xl:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200">
              {description}
            </p>
          )}

          {items.length > 0 && (
            <ol className="mt-9 max-w-md divide-y divide-white/15 border-y border-white/15">
              {items.map((item, index) => {
                const Icon = item.icon
                return (
                  <li key={item.title} className="flex gap-3 py-3.5">
                    <span className="w-6 shrink-0 font-mono text-xs text-brand-300">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-medium text-white">
                        {Icon && <Icon className="h-4 w-4 text-slate-300" aria-hidden="true" />}
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{item.text}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}

          {note && (
            <div className="mt-6 border-l-2 border-brand-400 pl-4 text-xs leading-relaxed text-slate-200">
              {note}
            </div>
          )}
        </div>

        <p className="text-xs text-slate-300">
          © {new Date().getFullYear()} SIRAD. Sistem Informasi Rekrutmen Asisten Dosen.
        </p>
      </div>

      <div className="flex w-full flex-col px-4 py-10 sm:px-8 lg:w-[58%] lg:px-14 xl:px-20">
        <div className="mx-auto my-auto w-full max-w-lg">
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <Link to="/" className="inline-flex min-h-11 items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center border border-navy-800 bg-navy-800 text-white">
                <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block text-base font-semibold text-slate-900">SIRAD</span>
                <span className="block text-2xs text-slate-500">Rekrutmen Asisten Dosen</span>
              </span>
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-1 rounded-sm px-1 text-xs font-medium text-slate-500 transition hover:text-slate-900"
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
