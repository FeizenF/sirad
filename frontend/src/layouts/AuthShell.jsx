import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'
import { cn } from '../utils/format'

function HomeLink({ className }) {
  const location = useLocation()
  const navigate = useNavigate()

  const handleClick = (event) => {
    event.preventDefault()
    if (location.pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
    else navigate('/', { state: { scrollTo: 'top' } })
  }

  return (
    <Link
      to="/"
      onClick={handleClick}
      className={cn(
        'inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-white/25 bg-white/10 px-2 text-sm font-medium text-white transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 min-[360px]:gap-2 min-[360px]:px-3',
        className,
      )}
    >
      <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="hidden min-[360px]:inline">Kembali ke Beranda</span>
      <span className="min-[360px]:hidden">Beranda</span>
    </Link>
  )
}

function Wordmark() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <Link
      to="/"
      onClick={(event) => {
        event.preventDefault()
        if (location.pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
        else navigate('/', { state: { scrollTo: 'top' } })
      }}
      className="inline-flex min-h-11 w-fit items-center"
      aria-label="SIRAD, ke beranda"
    >
      <span className="flex items-center gap-1.5 min-[360px]:gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/30 text-white min-[360px]:h-8 min-[360px]:w-8">
          <GraduationCap className="h-4 w-4 min-[360px]:h-4.5 min-[360px]:w-4.5" aria-hidden="true" />
        </span>
        <span className="leading-tight">
          <span className="block text-base font-semibold tracking-tight text-white">SIRAD</span>
          <span className="hidden text-2xs text-slate-300 min-[360px]:block">
            Rekrutmen Asisten Dosen
          </span>
        </span>
      </span>
    </Link>
  )
}

const ORNAMENT_CLASSES = [
  'left-1.5 top-1.5 border-l border-t',
  'right-1.5 top-1.5 border-r border-t',
  'bottom-1.5 left-1.5 border-b border-l',
  'bottom-1.5 right-1.5 border-b border-r',
]

/**
 * Shared authentication frame. Login and Register use the same navy page,
 * framed white card, panel geometry, and form-column rhythm.
 */
export default function AuthShell({
  panelTitle,
  panelDescription,
  steps = [],
  note,
  formTitle,
  switchPrompt,
  help,
  centerForm = false,
  children,
}) {
  return (
    <div
      className="auth-shell flex min-h-[100svh] flex-col bg-[var(--color-paper)] p-0 lg:bg-navy-900 lg:p-6"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.045) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    >
      <div className="auth-card relative mx-auto my-auto w-full max-w-none rounded-none border-0 bg-transparent p-0 shadow-none lg:max-w-[1040px] lg:rounded-[6px] lg:border lg:border-white/15 lg:bg-white lg:p-3 lg:shadow-[0_16px_48px_rgba(3,15,36,0.28)]">
        {ORNAMENT_CLASSES.map((classes) => (
          <span
            key={classes}
            className={cn(
              'pointer-events-none absolute hidden h-3.5 w-3.5 border-brand-300 lg:block',
              classes,
            )}
            aria-hidden="true"
          />
        ))}

        <div className="auth-card-grid grid minmax(0, 1fr) grid-cols-1 lg:min-h-[calc(100svh-112px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <aside
            className="auth-panel flex h-[72px] flex-col justify-center rounded-none bg-navy-900 px-4 py-3 text-white lg:h-auto lg:justify-start lg:rounded-[5px] lg:px-8 lg:py-8 xl:px-10 xl:py-10"
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(147,197,253,0.07), rgba(147,197,253,0) 58%), linear-gradient(to right, rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.04) 1px, transparent 1px)',
              backgroundSize: 'auto, 40px 40px, 40px 40px',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <Wordmark />
              <HomeLink />
            </div>

            <div className="hidden h-[336px] lg:mt-[180px] lg:block">
              <h2 className="auth-panel-title max-w-md">
                {panelTitle}
              </h2>
              {panelDescription && (
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/80 xl:text-base">
                  {panelDescription}
                </p>
              )}
              {steps.length > 0 && (
                <ol className="mt-5 max-w-md space-y-2.5">
                  {steps.map((step, index) => (
                    <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200">
                      <span className="mt-0.5 font-mono text-xs text-[#93c5fd]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
              {note && (
                <p className="mt-6 max-w-md border-l border-white/20 pl-3 text-xs leading-relaxed text-slate-300">
                  {note}
                </p>
              )}
            </div>
          </aside>

          <section className="auth-form-side flex min-w-0 flex-col bg-white px-6 py-8 sm:px-8 lg:px-10 lg:py-10 xl:px-14 xl:py-12">
            <div className={cn('w-full max-w-none lg:max-w-[520px]', centerForm && 'lg:my-auto')}>
              <h1 className="auth-form-title">{formTitle}</h1>
              {switchPrompt && (
                <p className="mt-3 text-sm text-slate-600">{switchPrompt}</p>
              )}
              <div className="mt-6">{children}</div>
              {help && (
                <div className="auth-help mt-6 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">
                  {help}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-slate-500 lg:text-slate-300">
        © {new Date().getFullYear()} SIRAD, Sistem Informasi Rekrutmen Asisten Dosen.
      </p>
    </div>
  )
}
