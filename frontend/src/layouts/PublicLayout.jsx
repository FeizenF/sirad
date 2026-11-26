import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  GraduationCap,
  LogIn,
  Menu,
  UserPlus,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { buttonClasses } from '../components/ui/Button'
import { cn } from '../utils/format'

const NAV_LINKS = [
  { label: 'Beranda', to: '/' },
  { label: 'Lowongan', to: '/lowongan' },
  { label: 'Alur Seleksi', to: '/#alur' },
  { label: 'Peran', to: '/#peran' },
  { label: 'Keunggulan', to: '/#keunggulan' },
]

const SECTION_IDS = ['alur', 'peran', 'keunggulan']

function NavbarLink({ item, onClick, mobile = false, activeHash }) {
  const location = useLocation()
  if (item.to.startsWith('/#')) {
    const hash = item.to.slice(1)
    const active = location.pathname === '/' && activeHash === hash
    const handleClick = (event) => {
      if (location.pathname === '/') {
        event.preventDefault()
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
        window.history.replaceState(null, '', hash)
      }
      onClick?.()
    }
    return (
      <a
        href={item.to}
        onClick={handleClick}
        aria-current={active ? 'location' : undefined}
        className={cn(
          mobile
            ? 'flex min-h-11 items-center border-b border-slate-200 text-sm font-medium'
            : 'flex min-h-11 items-center border-b-2 px-1 text-sm font-medium transition-colors',
          active
            ? mobile
              ? 'text-brand-700'
              : 'border-brand-600 text-brand-700'
            : mobile
              ? 'text-slate-700'
              : 'border-transparent text-slate-600 hover:text-slate-900',
        )}
      >
        {item.label}
      </a>
    )
  }
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          mobile
            ? 'flex min-h-11 items-center border-b border-slate-200 text-sm font-medium transition'
            : 'flex min-h-11 items-center border-b-2 px-1 text-sm font-medium transition',
          isActive
            ? mobile
              ? 'text-brand-700'
              : 'border-brand-600 text-brand-700'
            : mobile
              ? 'text-slate-700'
              : 'border-transparent text-slate-600 hover:text-slate-900',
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

export default function PublicLayout() {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeHash, setActiveHash] = useState('')
  const drawerRef = useRef(null)
  const menuButtonRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (location.pathname !== '/') return undefined
    if (location.hash) setActiveHash(location.hash)
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean)
    if (!sections.length) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveHash(`#${visible[0].target.id}`)
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!mobileOpen) return undefined
    const previousFocus = document.activeElement
    const drawer = drawerRef.current
    const focusable = () =>
      drawer
        ? Array.from(
            drawer.querySelectorAll('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])')
          )
        : []
    focusable()[0]?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
        menuButtonRef.current?.focus()
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [mobileOpen])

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
      <header
        className={cn(
          'sticky top-0 z-50 border-b bg-white transition-shadow',
          scrolled ? 'border-slate-300 shadow-soft' : 'border-slate-200'
        )}
      >
        <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex min-h-11 items-center rounded-sm" aria-label="SIRAD, ke beranda">
            <Wordmark />
          </Link>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => (
              <NavbarLink key={item.label} item={item} activeHash={activeHash} />
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <Link to={`/${user.role}`} className={buttonClasses({ size: 'sm' })}>
                Ringkasan
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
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
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center border border-slate-300 text-slate-600 lg:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div
            id="mobile-nav"
            ref={drawerRef}
            className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="mx-auto max-w-content px-4 pb-5 pt-2 sm:px-6" role="dialog" aria-modal="true" aria-label="Menu navigasi">
              {NAV_LINKS.map((item) => (
                <NavbarLink
                  key={item.label}
                  item={item}
                  mobile
                  activeHash={activeHash}
                  onClick={() => setMobileOpen(false)}
                />
              ))}
              <div className="flex flex-col gap-2 pt-5">
                {user ? (
                  <Link
                    to={`/${user.role}`}
                    className={buttonClasses({ size: 'sm' })}
                    onClick={() => setMobileOpen(false)}
                  >
                    Buka Ringkasan
                  </Link>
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
        <div className="mx-auto max-w-content px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <Wordmark light />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                Platform rekrutmen asisten dosen untuk mengelola lowongan, pendaftaran,
                verifikasi berkas, penilaian, dan pengumuman hasil dalam satu alur kerja.
              </p>
            </div>
            <div>
              <p className="eyebrow-mono text-white">Navigasi</p>
              <ul className="mt-3 text-sm">
                <li><Link to="/" className="inline-flex min-h-11 min-w-12 items-center transition hover:text-white">Beranda</Link></li>
                <li><Link to="/lowongan" className="inline-flex min-h-11 min-w-12 items-center transition hover:text-white">Lowongan</Link></li>
                <li><Link to="/login" className="inline-flex min-h-11 min-w-12 items-center transition hover:text-white">Masuk</Link></li>
                <li><Link to="/register" className="inline-flex min-h-11 min-w-12 items-center transition hover:text-white">Registrasi</Link></li>
              </ul>
            </div>
            <div>
              <p className="eyebrow-mono text-white">Kontak akademik</p>
              <ul className="mt-3 space-y-1 text-sm">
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
