import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, GraduationCap, LogIn, Menu, UserPlus, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { buttonClasses } from '../components/ui/Button'
import { cn } from '../utils/format'

const NAV_LINKS = [
  { label: 'Beranda', to: '/' },
  { label: 'Lowongan', to: '/lowongan' },
  { label: 'Alur Seleksi', to: '/#alur' },
  { label: 'Keunggulan', to: '/#keunggulan' },
]

function NavbarLink({ item, onClick, mobile = false }) {
  const location = useLocation()
  if (item.to.startsWith('/#')) {
    const hash = item.to.slice(1)
    const handleClick = (event) => {
      if (location.pathname === '/') {
        event.preventDefault()
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
      }
      onClick?.()
    }
    return (
      <a
        href={item.to}
        onClick={handleClick}
        className={
          mobile
            ? 'block border-b border-slate-200 py-3 text-sm font-medium text-slate-700'
            : 'border-b-2 border-transparent py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900'
        }
      >
        {item.label}
      </a>
    )
  }
  return (
    <NavLink
      to={item.to}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          mobile
            ? 'block border-b border-slate-200 py-3 text-sm font-medium transition'
            : 'border-b-2 py-2 text-sm font-medium transition',
          isActive
            ? mobile
              ? 'text-brand-700'
              : 'border-brand-600 text-brand-700'
            : mobile
              ? 'text-slate-700'
              : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900',
        )
      }
    >
      {item.label}
    </NavLink>
  )
}

function Wordmark({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={cn(
          'flex h-8 w-8 items-center justify-center border',
          light ? 'border-white/25 text-white' : 'border-navy-800 bg-navy-800 text-white',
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

export default function PublicLayout() {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (location.hash) {
      const timer = setTimeout(() => {
        document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [location.hash])

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="rounded-sm" aria-label="SIRAD, ke beranda">
            <Wordmark />
          </Link>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => (
              <NavbarLink key={item.label} item={item} />
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <Link to={`/${user.role}`} className={buttonClasses({ size: 'sm' })}>
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={buttonClasses({ variant: 'ghost', size: 'sm' })}
                >
                  <LogIn className="h-4 w-4" />
                  Masuk
                </Link>
                <Link to="/register" className={buttonClasses({ size: 'sm' })}>
                  <UserPlus className="h-4 w-4" />
                  Daftar
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center border border-slate-300 text-slate-600 lg:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 bg-white lg:hidden">
            <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
              {NAV_LINKS.map((item) => (
                <NavbarLink
                  key={item.label}
                  item={item}
                  mobile
                  onClick={() => setMobileOpen(false)}
                />
              ))}
              <div className="flex flex-col gap-2 py-4">
                {user ? (
                  <button
                    type="button"
                    className={buttonClasses({ size: 'sm' })}
                    onClick={() => navigate(`/${user.role}`)}
                  >
                    Buka Dashboard
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                      onClick={() => setMobileOpen(false)}
                    >
                      <LogIn className="h-4 w-4" />
                      Masuk
                    </Link>
                    <Link
                      to="/register"
                      className={buttonClasses({ size: 'sm' })}
                      onClick={() => setMobileOpen(false)}
                    >
                      <UserPlus className="h-4 w-4" />
                      Daftar Mahasiswa
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t-2 border-brand-600 bg-navy-800 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <Wordmark light />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                Platform rekrutmen asisten dosen untuk mengelola lowongan,
                pendaftaran, verifikasi berkas, penilaian, dan pengumuman hasil
                dalam satu alur kerja.
              </p>
            </div>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-white">
                Navigasi
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link to="/" className="inline-flex min-h-8 items-center transition hover:text-white">Beranda</Link></li>
                <li><Link to="/lowongan" className="inline-flex min-h-8 items-center transition hover:text-white">Lowongan</Link></li>
                <li><Link to="/login" className="inline-flex min-h-8 items-center transition hover:text-white">Masuk</Link></li>
                <li><Link to="/register" className="inline-flex min-h-8 items-center transition hover:text-white">Registrasi</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-white">
                Kontak akademik
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>Bagian Akademik</li>
                <li>Gedung Rektorat, Lantai 2</li>
                <li>akademik@kampus.ac.id</li>
                <li>(022) 123-4567</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} SIRAD. Seluruh hak cipta dilindungi.</p>
            <p>Sistem Informasi Rekrutmen Asisten Dosen</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
