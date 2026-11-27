import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'
import HeroProcessMap from '../components/HeroProcessMap'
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
 * Shared authentication shell. Login and Register use the same navy sheet,
 * left margin, heading size, ornament placement, and form-column alignment.
 */
export default function AuthLayout({
  title,
  description,
  note,
  children,
  footer,
  className,
  formClassName,
}) {
  return (
    <div className={cn('flex min-h-[100svh] bg-[var(--color-paper)]', className)}>
      <aside
        className="auth-panel relative hidden w-[42%] shrink-0 flex-col border-r border-white/10 bg-navy-900 px-8 py-8 text-white lg:sticky lg:top-0 lg:flex lg:h-[100svh] xl:px-12"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.05) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <span className="auth-panel-ornament pointer-events-none absolute left-5 top-5 h-4 w-4 border-l border-t border-white/30" aria-hidden="true" />
        <span className="auth-panel-ornament pointer-events-none absolute right-5 top-5 h-4 w-4 border-r border-t border-white/30" aria-hidden="true" />
        <span className="auth-panel-ornament pointer-events-none absolute bottom-5 left-5 h-4 w-4 border-b border-l border-white/30" aria-hidden="true" />
        <span className="auth-panel-ornament pointer-events-none absolute bottom-5 right-5 h-4 w-4 border-b border-r border-white/30" aria-hidden="true" />

        <div className="relative flex h-full flex-col justify-between gap-3">
          <HomeWordmark light />
          <div className="h-[132px] max-w-md">
            <h1 className="text-[1.5rem] font-semibold leading-snug tracking-tight xl:text-[1.75rem]">
              {title}
            </h1>
            {description && (
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                {description}
              </p>
            )}
          </div>
          <HeroProcessMap
            variant="auth"
            className="auth-journey h-[46svh] min-h-[320px] w-full"
          />
          {note && (
            <p className="max-w-md border-l border-white/20 pl-3 text-xs leading-relaxed text-slate-300">
              {note}
            </p>
          )}
          <p className="text-2xs text-slate-400">
            © {new Date().getFullYear()} SIRAD, Sistem Informasi Rekrutmen Asisten Dosen.
          </p>
        </div>
      </aside>

      <div className="flex min-h-[100svh] w-full min-w-0 flex-col px-4 py-6 sm:px-8 lg:w-[58%] lg:px-14 lg:py-8 xl:px-20">
        <div className={cn('auth-form-column w-full', formClassName)}>
          <div className="auth-mobile-strip -mx-4 mb-6 flex items-center justify-between gap-3 border-b border-slate-200 px-4 pb-3 sm:-mx-8 sm:px-8 lg:hidden">
            <HomeWordmark />
            <HomeLink />
          </div>
          <div className="auth-back-desktop hidden lg:block">
            <HomeLink />
          </div>
          <div className={cn('auth-form-body', footer && 'flex flex-1 flex-col')}>
            {footer ? (
              <>
                <div className="py-6 lg:my-auto lg:py-8">{children}</div>
                <div className="auth-help-line pb-2 pt-4 text-xs leading-relaxed text-slate-600">
                  {footer}
                </div>
              </>
            ) : (
              <div className="pt-6 lg:pt-8">{children}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
