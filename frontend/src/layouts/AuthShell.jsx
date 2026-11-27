import AuthPanel from '../components/auth/AuthPanel'
import { cn } from '../utils/format'

const ORNAMENT_CLASSES = [
  'left-[-8px] top-[-8px] border-l border-t',
  'right-[-8px] top-[-8px] border-r border-t',
  'bottom-[-8px] left-[-8px] border-b border-l',
  'bottom-[-8px] right-[-8px] border-b border-r',
]

/**
 * Shared authentication frame. Login and Register use the same navy page,
 * framed white card, constant card height, and centered form column.
 */
export default function AuthShell({ panelTitle, panelDescription, note, formTitle, switchPrompt, help, children }) {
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
              'pointer-events-none absolute hidden h-4 w-4 border-white/50 lg:block',
              classes,
            )}
            style={{ borderWidth: '1.5px' }}
            aria-hidden="true"
          />
        ))}

        <div className="auth-card-grid grid minmax(0, 1fr) grid-cols-1 lg:min-h-[clamp(560px,72svh,680px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <AuthPanel title={panelTitle} description={panelDescription} note={note} />

          <section className="auth-form-side flex min-w-0 flex-col bg-white px-6 py-8 sm:px-8 lg:px-10 lg:py-4 xl:px-14">
            <div className="my-auto w-full max-w-[440px]">
              <h1 className="auth-form-title">{formTitle}</h1>
              {switchPrompt && (
                <p className="mt-1 text-sm text-slate-600">{switchPrompt}</p>
              )}
              <div className="mt-4">{children}</div>
              {help && (
                <div className="auth-help mt-4 border-t border-slate-200 pt-3 text-[13px] leading-relaxed text-slate-600">
                  {help}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-slate-600 lg:text-slate-300">
        © {new Date().getFullYear()} SIRAD, Sistem Informasi Rekrutmen Asisten Dosen.
      </p>
    </div>
  )
}
