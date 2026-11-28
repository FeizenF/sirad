import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'

function useHomeClick() {
  const location = useLocation()
  const navigate = useNavigate()

  return (event) => {
    event.preventDefault()
    if (location.pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
    else navigate('/', { state: { scrollTo: 'top' } })
  }
}

/** Shared left panel for Login and Register. */
export default function AuthPanel({ title }) {
  const handleHomeClick = useHomeClick()

  return (
    <aside
      className="auth-panel flex h-[72px] flex-col justify-center bg-navy-900 px-4 py-3 text-white lg:h-auto lg:justify-start lg:px-8 lg:py-8 xl:px-10 xl:py-10"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.05) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          onClick={handleHomeClick}
          className="auth-logo inline-flex min-h-11 w-fit items-center"
          aria-label="SIRAD, ke beranda"
        >
          <span className="auth-logo-inner flex items-center gap-2.5">
            <span className="auth-logo-mark flex h-8 w-8 shrink-0 items-center justify-center border border-white/30 text-white">
              <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold tracking-tight text-white">SIRAD</span>
              <span className="auth-logo-subtitle text-xs text-slate-300">
                Rekrutmen Asisten Dosen
              </span>
            </span>
          </span>
        </Link>

        <Link
          to="/"
          onClick={handleHomeClick}
          className="auth-home inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border border-white/25 bg-white/[0.12] px-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
        >
          <ArrowLeft className="auth-home-icon h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Beranda</span>
        </Link>
      </div>

      <div className="hidden flex-1 items-center lg:flex">
        <h2 className="auth-panel-title max-w-[320px]">{title}</h2>
      </div>
    </aside>
  )
}
