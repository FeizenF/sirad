import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  GraduationCap,
  LogIn,
  Menu,
  UserPlus,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { AKADEMIK_CONTACT } from '../data/contact'
import { buttonClasses } from '../components/ui/Button'
import { scrollToLandingTarget } from '../hooks/useLandingMotion'
import { cn } from '../utils/format'

const NAV_LINKS = [
  { label: 'Beranda', target: 'beranda', scrollTarget: 'top' },
  { label: 'Lowongan', target: 'lowongan' },
  { label: 'Alur Seleksi', target: 'alur' },
  { label: 'Peran', target: 'peran' },
]

const SECTION_KEYS = NAV_LINKS.map((item) => item.target)
const NAV_OFFSET = 64

function routeActiveKey(pathname) {
  if (pathname === '/lowongan' || pathname.startsWith('/lowongan/')) return 'lowongan'
  return null
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
}

function NavbarLink({ item, onClick, mobile = false, activeKey, onSelect }) {
  const location = useLocation()
  const navigate = useNavigate()
  const routeKey = routeActiveKey(location.pathname)
  const isActive = Boolean(activeKey) && activeKey === item.target
  const current = routeKey === item.target ? 'page' : isActive ? 'location' : undefined
  const scrollTarget = item.scrollTarget || item.target

  const handleClick = (event) => {
    event.preventDefault()
    onSelect?.(item.target, scrollTarget)
    if (location.pathname === '/') scrollToLandingTarget(scrollTarget)
    else navigate('/', { state: { scrollTo: scrollTarget } })
    onClick?.()
  }

  return (
    <Link
      to="/"
      data-nav-key={item.target}
      onClick={handleClick}
      aria-current={current}
      className={cn(
        'public-nav-link flex min-h-11 items-center text-sm transition-colors',
        mobile
          ? cn(
              'public-nav-link-mobile border-b border-l-4 py-2 pl-3',
              isActive ? 'nav-link-mobile-active font-bold' : 'font-medium',
            )
          : cn('rounded-sm px-1 font-medium'),
      )}
    >
      {item.label}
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

export default function PublicLayout() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [overHero, setOverHero] = useState(() => location.pathname === '/')
  const drawerRef = useRef(null)
  const menuButtonRef = useRef(null)
  const navRef = useRef(null)
  const lockRef = useRef(null)
  const [activeKey, setActiveKey] = useState(() => routeActiveKey(location.pathname) || null)
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false })

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const routeKey = routeActiveKey(location.pathname)
    if (routeKey) {
      setActiveKey(routeKey)
      return undefined
    }
    if (location.pathname !== '/') {
      setActiveKey(null)
      return undefined
    }

    setActiveKey('beranda')
    const sections = SECTION_KEYS.map((key) =>
      document.querySelector(`[data-nav-section="${key}"]`),
    ).filter(Boolean)
    if (!sections.length) return undefined

    const visible = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const key = entry.target.dataset.navSection
          if (entry.isIntersecting) visible.set(key, entry.intersectionRatio)
          else visible.delete(key)
        })
        if (lockRef.current) return
        const ranked = sections
          .filter((section) => visible.has(section.dataset.navSection))
          .sort((a, b) => visible.get(b.dataset.navSection) - visible.get(a.dataset.navSection))
        if (ranked.length) setActiveKey(ranked[0].dataset.navSection)
        else if (window.scrollY < 80) setActiveKey('beranda')
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: [0, 0.01, 0.5, 1] },
    )
    sections.forEach((section) => observer.observe(section))

    const onScroll = () => {
      if (!lockRef.current && window.scrollY < 48) setActiveKey('beranda')
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [location.pathname])

  useEffect(
    () => () => {
      const lock = lockRef.current
      if (lock) {
        if (lock.raf) cancelAnimationFrame(lock.raf)
        if (lock.timer) clearTimeout(lock.timer)
      }
    },
    [],
  )

  useLayoutEffect(() => {
    const update = () => {
      const container = navRef.current
      const link = container?.querySelector(`[data-nav-key="${activeKey}"]`)
      if (!container || !link || !activeKey) {
        setIndicator({ left: 0, width: 0, visible: false })
        return
      }
      const outer = container.getBoundingClientRect()
      const inner = link.getBoundingClientRect()
      setIndicator({ left: inner.left - outer.left, width: inner.width, visible: true })
    }
    update()
    window.addEventListener('resize', update)
    document.fonts?.ready.then(update).catch(() => {})
    return () => window.removeEventListener('resize', update)
  }, [activeKey, location.pathname])

  const lockActiveKey = (key, scrollTarget) => {
    const previous = lockRef.current
    if (previous) {
      if (previous.raf) cancelAnimationFrame(previous.raf)
      if (previous.timer) clearTimeout(previous.timer)
    }
    setActiveKey(key)
    const lock = { key, target: scrollTarget, raf: 0, timer: 0 }
    const release = () => {
      if (lockRef.current !== lock) return
      if (lock.raf) cancelAnimationFrame(lock.raf)
      clearTimeout(lock.timer)
      lockRef.current = null
    }
    const check = () => {
      if (lockRef.current !== lock) return
      const element = lock.target === 'top' ? null : document.getElementById(lock.target)
      const reached =
        lock.target === 'top'
          ? window.scrollY <= 2
          : element && Math.abs(element.getBoundingClientRect().top - NAV_OFFSET) < 6
      if (reached) {
        release()
        return
      }
      lock.raf = requestAnimationFrame(check)
    }
    lock.timer = setTimeout(release, prefersReducedMotion() ? 200 : 2400)
    lockRef.current = lock
    lock.raf = requestAnimationFrame(check)
  }

  useEffect(() => {
    if (location.pathname !== '/') {
      setOverHero(false)
      return undefined
    }

    setOverHero(true)
    let observer
    const frame = requestAnimationFrame(() => {
      const marker = document.querySelector('[data-hero-end]')
      if (!marker) return
      observer = new IntersectionObserver(
        ([entry]) => setOverHero(entry.boundingClientRect.top > 64),
        { rootMargin: '-64px 0px 0px 0px', threshold: 0 },
      )
      observer.observe(marker)
    })

    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }, [location.pathname])

  useEffect(() => {
    const requested = location.state?.scrollTo
    if (!requested || location.pathname !== '/') return undefined
    const timer = setTimeout(() => scrollToLandingTarget(requested), 80)
    return () => clearTimeout(timer)
  }, [location.pathname, location.state])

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

  const handleHomeClick = (event) => {
    event.preventDefault()
    lockActiveKey('beranda', 'top')
    if (location.pathname === '/') scrollToLandingTarget('top')
    else navigate('/', { state: { scrollTo: 'top' } })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header
        data-nav-surface={overHero ? 'hero' : 'solid'}
        className="public-header fixed inset-x-0 top-0 z-50 border-b"
      >
        <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={handleHomeClick}
            className="inline-flex min-h-11 items-center rounded-sm"
            aria-label="SIRAD, ke beranda"
          >
            <Wordmark light={overHero} />
          </Link>

          <nav
            ref={navRef}
            className="relative hidden items-center gap-6 lg:flex"
            aria-label="Navigasi utama"
          >
            {NAV_LINKS.map((item) => (
              <NavbarLink
                key={item.label}
                item={item}
                activeKey={activeKey}
                onSelect={lockActiveKey}
              />
            ))}
            <span
              className="nav-indicator"
              aria-hidden="true"
              style={{
                transform: `translateX(${indicator.left}px)`,
                width: `${indicator.width}px`,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <Link
                to={`/${user.role}`}
                className={buttonClasses({
                  size: 'sm',
                  className: 'public-nav-action public-nav-action-primary',
                })}
              >
                Ringkasan
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'public-nav-action px-4' })}
                >
                  <LogIn className="h-4 w-4" />
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className={buttonClasses({
                    size: 'sm',
                    className: 'public-nav-action public-nav-action-primary px-4',
                  })}
                >
                  <UserPlus className="h-4 w-4" />
                  Daftar
                </Link>
              </>
            )}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className="public-nav-menu-button inline-flex h-11 w-11 items-center justify-center border lg:hidden"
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
            className="public-nav-drawer max-h-[calc(100vh-4rem)] overflow-y-auto border-t lg:hidden"
          >
            <div className="mx-auto max-w-content px-4 pb-5 pt-2 sm:px-6" role="dialog" aria-modal="true" aria-label="Menu navigasi">
              {NAV_LINKS.map((item) => (
                <NavbarLink
                  key={item.label}
                  item={item}
                  mobile
                  activeKey={activeKey}
                  onSelect={lockActiveKey}
                  onClick={() => setMobileOpen(false)}
                />
              ))}
              <div className="flex flex-col gap-2 pt-5">
                {user ? (
                  <Link
                    to={`/${user.role}`}
                    className={buttonClasses({
                      size: 'sm',
                      className: 'public-nav-action public-nav-action-primary w-full',
                    })}
                    onClick={() => setMobileOpen(false)}
                  >
                    Buka Ringkasan
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className={buttonClasses({
                        variant: 'ghost',
                        size: 'sm',
                        className: 'public-nav-action w-full px-4',
                      })}
                      onClick={() => setMobileOpen(false)}
                    >
                      <LogIn className="h-4 w-4" />
                      Masuk
                    </Link>
                    <Link
                      to="/register"
                      className={buttonClasses({
                        size: 'sm',
                        className: 'public-nav-action public-nav-action-primary w-full px-4',
                      })}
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

      <main className={location.pathname === '/' ? undefined : 'pt-16'}>
        <Outlet />
      </main>

      <footer className="border-t border-white/20 bg-navy-900 text-slate-300">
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
                <li><Link to="/" onClick={handleHomeClick} className="inline-flex min-h-11 min-w-12 items-center transition hover:text-white">Beranda</Link></li>
                <li><Link to="/lowongan" className="inline-flex min-h-11 min-w-12 items-center transition hover:text-white">Lowongan</Link></li>
                <li><Link to="/login" className="inline-flex min-h-11 min-w-12 items-center transition hover:text-white">Masuk</Link></li>
                <li><Link to="/register" className="inline-flex min-h-11 min-w-12 items-center transition hover:text-white">Registrasi</Link></li>
              </ul>
            </div>
            <div>
              <p className="eyebrow-mono text-white">Kontak akademik</p>
              <ul className="mt-3 space-y-1 text-sm">
                <li>{AKADEMIK_CONTACT.unit}</li>
                <li>{AKADEMIK_CONTACT.address}</li>
                <li>{AKADEMIK_CONTACT.email}</li>
                <li>{AKADEMIK_CONTACT.phone}</li>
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
