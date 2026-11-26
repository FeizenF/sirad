import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'
import { scrollToLandingTarget } from '../hooks/useLandingMotion'
import { cn } from '../utils/format'

function HomeLink({ className }) {
  const location = useLocation()
  const navigate = useNavigate()

  const handleClick = (event) => {
    event.preventDefault()
    if (location.pathname === '/') scrollToLandingTarget('top')
    else navigate('/', { state: { scrollTo: 'top' } })
  }

  return (
    <Link
      to="/"
      onClick={handleClick}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-sm text-xs font-medium text-slate-600 transition-colors hover:text-slate-900',
        className,
      )}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Kembali ke Beranda
    </Link>
  )
}

function HomeWordmark({ light = false }) {
  const location = useLocation()
  const navigate = useNavigate()

  const handleClick = (event) => {
    event.preventDefault()
    if (location.pathname === '/') scrollToLandingTarget('top')
    else navigate('/', { state: { scrollTo: 'top' } })
  }

  return (
    <Link
      to="/"
      onClick={handleClick}
      className="inline-flex min-h-11 w-fit items-center"
      aria-label="SIRAD, ke beranda"
    >
      <Wordmark light={light} />
    </Link>
  )
}

function Wordmark({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={cn(
          'flex h-8 w-8 items-center justify-center border',
          light ? 'border-white/30 text-white' : 'border-navy-800 bg-navy-800 text-white',
        )}
      >
        <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span
          className={cn(
            'block text-base font-semibold tracking-tight',
            light ? 'text-white' : 'text-slate-900',
          )}
        >
          SIRAD
        </span>
        <span className={cn('block text-2xs', light ? 'text-slate-300' : 'text-slate-500')}>
          Rekrutmen Asisten Dosen
        </span>
      </span>
    </span>
  )
}

/**
 * Shared authentication shell. Login and Register use identical proportions so
 * the navy information sheet never shifts between routes.
 */
export default function AuthLayout({
  title,
  description,
  items = [],
  note,
  children,
  className,
}) {
  return (
    <div className={cn('flex min-h-screen bg-[var(--color-paper)]', className)}>
      <aside
        className="relative hidden w-[42%] shrink-0 flex-col border-r border-white/10 bg-navy-800 px-8 py-8 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start xl:px-12"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.05) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <span className="pointer-events-none absolute left-5 top-5 h-4 w-4 border-l border-t border-white/30" aria-hidden="true" />
        <span className="pointer-events-none absolute right-5 top-5 h-4 w-4 border-r border-t border-white/30" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-5 left-5 h-4 w-4 border-b border-l border-white/30" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-5 right-5 h-4 w-4 border-b border-r border-white/30" aria-hidden="true" />

        <div className="relative flex flex-col gap-5">
          <HomeWordmark light />

          <div>
            <h1 className="max-w-md text-[1.5rem] font-semibold leading-snug tracking-tight xl:text-[1.75rem]">
              {title}
            </h1>
            {description && (
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-200">
                {description}
              </p>
            )}
          </div>

          {items.length > 0 && (
            <ul className="max-w-md space-y-1.5 border-t border-white/15 pt-3">
              {items.map((item, index) => (
                <li key={item} className="flex items-center gap-3 text-sm text-slate-100">
                  <span className="w-5 shrink-0 font-mono text-2xs text-brand-300">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 truncate">{item}</span>
                </li>
              ))}
            </ul>
          )}

          {note && (
            <p className="max-w-md border-l-2 border-brand-400 pl-3 text-xs leading-relaxed text-slate-200">
              {note}
            </p>
          )}
        </div>

        <p className="relative mt-auto pt-5 text-2xs text-slate-300">
          © {new Date().getFullYear()} SIRAD, Sistem Informasi Rekrutmen Asisten Dosen.
        </p>
      </aside>

      <div className="flex w-full min-w-0 flex-col px-4 py-8 sm:px-8 lg:w-[58%] lg:min-h-screen lg:px-14 xl:px-20">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <HomeWordmark />
          <HomeLink />
        </div>
        <div className="hidden lg:flex">
          <HomeLink />
        </div>

        <div className="mx-auto w-full max-w-lg pt-8 lg:pt-10">
          {children}
        </div>
      </div>
    </div>
  )
}
