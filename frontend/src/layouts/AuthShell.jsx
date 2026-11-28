import AuthPanel from '../components/auth/AuthPanel'

/**
 * Shared authentication frame. Login and Register use the same pale page,
 * white card, and a horizontally and vertically centered form block.
 */
export default function AuthShell({ panelTitle, formTitle, blockWidth = '420px', children }) {
  return (
    <div className="auth-shell flex min-h-[100svh] flex-col bg-[var(--color-auth-page)] p-0 lg:p-6">
      <div className="auth-card mx-auto mt-[clamp(24px,5svh,48px)] w-full max-w-none self-start overflow-hidden rounded-[8px] border border-[rgba(15,31,74,0.10)] bg-white shadow-[0_8px_24px_rgba(10,22,52,0.08)] lg:max-w-[1000px]">
        <div className="auth-card-grid grid minmax(0, 1fr) grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]">
          <AuthPanel title={panelTitle} />

          <section className="auth-form-side flex min-w-0 flex-col bg-white px-6 py-14 sm:px-8 lg:px-12">
            <div className="mx-auto my-auto w-full" style={{ maxWidth: blockWidth }}>
              <h1 className="auth-form-title">{formTitle}</h1>
              <div className="mt-2">{children}</div>
            </div>
          </section>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-slate-700">
        © {new Date().getFullYear()} SIRAD, Sistem Informasi Rekrutmen Asisten Dosen.
      </p>
    </div>
  )
}
