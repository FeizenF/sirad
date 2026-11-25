import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { GraduationCap, LogIn, Menu, UserPlus, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { buttonClasses } from '../components/ui/Button'
import { cn } from '../utils/format'

const NAV_LINKS = [
  { label: 'Beranda', to: '/' },
  { label: 'Lowongan', to: '/lowongan' },
  { label: 'Alur Seleksi', to: '/#alur' },
  { label: 'Keunggulan', to: '/#keunggulan' },
]

function NavbarLink({ item, onClick }) {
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
        className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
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
          'rounded-lg px-3 py-2.5 text-sm font-medium transition',
          isActive
            ? 'bg-brand-50 text-brand-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
        )
      }
    >
      {item.label}
    </NavLink>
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
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-slate-900">
                SIRAD
              </span>
              <span className="block text-2xs font-medium text-slate-500">
                Rekrutmen Asisten Dosen
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavbarLink key={item.label} item={item} />
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <Link to={`/${user.role}`} className={buttonClasses({ size: 'sm' })}>
                Dashboard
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 lg:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-100 bg-white lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
              {NAV_LINKS.map((item) => (
                <NavbarLink
                  key={item.label}
                  item={item}
                  onClick={() => setMobileOpen(false)}
                />
              ))}
              <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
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

      <footer className="border-t border-slate-200 bg-navy-800 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-base font-bold text-white">SIRAD</p>
                  <p className="text-xs text-slate-300">
                    Sistem Informasi Rekrutmen Asisten Dosen
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                Platform terintegrasi untuk mengelola publikasi lowongan,
                pendaftaran, verifikasi berkas, seleksi, penilaian dosen, hingga
                pengumuman hasil rekrutmen asisten dosen.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Navigasi</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link to="/" className="transition hover:text-white">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link to="/lowongan" className="transition hover:text-white">
                    Lowongan
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="transition hover:text-white">
                    Masuk
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition hover:text-white">
                    Registrasi
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Kontak</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>Bagian Akademik</li>
                <li>Gedung Rektorat, Lantai 2</li>
                <li>akademik@kampus.ac.id</li>
                <li>(022) 123-4567</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} SIRAD. Seluruh hak cipta dilindungi.</p>
            <p>Sistem Informasi Rekrutmen Asisten Dosen</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
