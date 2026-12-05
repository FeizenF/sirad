import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Award,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  ClipboardCheck,
  ClipboardList,
  FileSearch,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Megaphone,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import NotificationBell from '../components/NotificationBell'
import Avatar from '../components/ui/Avatar'
import { cn, ROLE_LABELS } from '../utils/format'

const ICONS = {
  dashboard: LayoutDashboard,
  lowongan: Briefcase,
  pendaftaran: FileText,
  hasil: Award,
  notifikasi: Bell,
  profil: UserRound,
  mahasiswa: Users,
  dosen: Building2,
  seleksi: CalendarClock,
  pengumuman: Megaphone,
  laporan: ClipboardCheck,
  akun: Settings,
  tugas: FileSearch,
  penilaian: ClipboardCheck,
  pengajuan: ClipboardList,
}

const MENUS = {
  mahasiswa: [
    { section: 'Menu Utama', items: [
      { label: 'Beranda', to: '/mahasiswa', end: true, icon: 'dashboard' },
      { label: 'Lowongan', to: '/mahasiswa/lowongan', icon: 'lowongan' },
      { label: 'Pendaftaran Saya', to: '/mahasiswa/pendaftaran', icon: 'pendaftaran' },
      { label: 'Hasil Seleksi', to: '/mahasiswa/hasil', icon: 'hasil' },
    ] },
    { section: 'Akun', items: [
      { label: 'Notifikasi', to: '/mahasiswa/notifikasi', icon: 'notifikasi' },
      { label: 'Profil', to: '/mahasiswa/profil', icon: 'profil' },
    ] },
  ],
  admin: [
    { section: 'Menu Utama', items: [
      { label: 'Beranda', to: '/admin', end: true, icon: 'dashboard' },
      { label: 'Lowongan', to: '/admin/lowongan', icon: 'lowongan' },
      { label: 'Pengajuan', to: '/admin/pengajuan', icon: 'pengajuan' },
      { label: 'Pendaftaran', to: '/admin/pendaftaran', icon: 'pendaftaran' },
      { label: 'Seleksi', to: '/admin/seleksi', icon: 'seleksi' },
      { label: 'Pengumuman', to: '/admin/pengumuman', icon: 'pengumuman' },
    ] },
    { section: 'Manajemen', items: [
      { label: 'Pengguna', to: '/admin/users', icon: 'mahasiswa' },
      { label: 'Data mahasiswa', to: '/admin/mahasiswa', icon: 'mahasiswa', hidden: true },
      { label: 'Data dosen', to: '/admin/dosen', icon: 'dosen', hidden: true },
      { label: 'Laporan', to: '/admin/laporan', icon: 'laporan' },
    ] },
    { section: 'Akun', items: [
      { label: 'Notifikasi', to: '/admin/notifikasi', icon: 'notifikasi' },
      { label: 'Profil', to: '/admin/profil', icon: 'profil' },
    ] },
  ],
  dosen: [
    { section: 'Menu Utama', items: [
      { label: 'Beranda', to: '/dosen', end: true, icon: 'dashboard' },
      { label: 'Pengajuan Lowongan', to: '/dosen/pengajuan', icon: 'pengajuan' },
      { label: 'Tugas Seleksi', to: '/dosen/tugas', icon: 'tugas' },
      { label: 'Riwayat Penilaian', to: '/dosen/penilaian', icon: 'penilaian' },
      { label: 'Hasil Seleksi', to: '/dosen/hasil', icon: 'hasil' },
    ] },
    { section: 'Akun', items: [
      { label: 'Notifikasi', to: '/dosen/notifikasi', icon: 'notifikasi' },
      { label: 'Profil', to: '/dosen/profil', icon: 'profil' },
    ] },
  ],
}

function flattenMenu(menu) {
  return menu.flatMap((group) => group.items)
}

function currentTitle(pathname, menu) {
  const items = flattenMenu(menu)
  const exact = items.find((item) => item.to === pathname)
  if (exact) return exact.label
  const sorted = [...items].sort((a, b) => b.to.length - a.to.length)
  return sorted.find((item) => pathname.startsWith(`${item.to}/`))?.label || 'Beranda'
}

function SidebarLink({ item, onNavigate, collapsed }) {
  const Icon = ICONS[item.icon] || LayoutDashboard
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group flex min-h-11 items-center gap-3 border-l-[3px] px-3 py-2 text-sm transition',
          collapsed && 'lg:justify-center lg:px-2',
          isActive
            ? 'border-[var(--dash-accent)] bg-[var(--sidebar-active)] font-semibold text-[var(--sidebar-ink-strong)]'
            : 'border-transparent text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-active)]',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span className={cn('truncate', collapsed && 'lg:hidden')}>{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

function Sidebar({ menu, open, onClose, user, collapsed, onToggleCollapse, drawerRef }) {
  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={onClose}
          aria-label="Tutup sidebar"
        />
      )}
      <aside
        ref={drawerRef}
        className={cn(
          'dash-sidebar fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] flex-col transition-[transform,width] duration-200 lg:translate-x-0',
          collapsed ? 'lg:w-20' : 'lg:w-72',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div
          className={cn(
            'flex h-16 items-center justify-between gap-3 border-b border-white/10 px-5',
            collapsed && 'lg:h-24 lg:flex-col lg:justify-center lg:gap-1 lg:px-2',
          )}
        >
          <Link to={`/${user?.role || 'mahasiswa'}`} className="flex min-h-11 min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[var(--sidebar-line)] text-[var(--sidebar-ink-strong)]">
              <GraduationCap className="h-4.5 w-4.5" />
            </span>
            <span className={cn('min-w-0 leading-tight', collapsed && 'lg:hidden')}>
              <span className="block text-sm font-semibold tracking-wide text-[var(--sidebar-ink-strong)]">
                SIRAD
              </span>
              <span className="block text-2xs font-medium leading-tight text-[var(--sidebar-ink)]">
                Rekrutmen Asisten Dosen
              </span>
            </span>
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-active)] lg:hidden"
            onClick={onClose}
            aria-label="Tutup sidebar"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            className={cn(
              'hidden h-11 w-11 items-center justify-center text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-active)] lg:inline-flex',
              collapsed && 'lg:h-8 lg:w-8',
            )}
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronsRight className="h-5 w-5" /> : <ChevronsLeft className="h-5 w-5" />}
          </button>
        </div>

        <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-5">
          {menu.map((group) => (
            <div key={group.section} className="mb-6 last:mb-0">
              <p
                className={cn(
                  'eyebrow-mono mb-2 px-3 text-[var(--sidebar-ink)]',
                  collapsed && 'lg:hidden',
                )}
              >
                {group.section}
              </p>
              <div className="space-y-1">
                {group.items
                  .filter((item) => !item.hidden)
                  .map((item) => (
                    <SidebarLink
                      key={item.to}
                      item={item}
                      onNavigate={onClose}
                      collapsed={collapsed}
                    />
                  ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 border-t border-white/10 pt-3">
            <Avatar name={user?.nama} size="sm" tone="navy" />
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <p className="truncate text-sm font-semibold text-[var(--sidebar-ink-strong)]">
                {user?.nama}
              </p>
              <p className="truncate text-xs text-[var(--sidebar-ink)]">
                {ROLE_LABELS[user?.role] || 'Pengguna'}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

function ProfileMenu() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    await logout()
    toast.success('Anda telah keluar dari sistem.', 'Logout berhasil')
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center gap-2 rounded-[10px] border border-[var(--dash-line)] bg-[var(--dash-solid)] py-1.5 pl-1.5 pr-2.5 transition hover:brightness-105"
        aria-expanded={open}
      >
        <Avatar name={user?.nama} size="sm" />
        <span className="hidden text-left sm:block">
          <span className="block max-w-[10rem] truncate text-xs font-semibold text-[var(--dash-ink)]">
            {user?.nama}
          </span>
          <span className="block text-2xs text-[var(--dash-ink-muted)]">
            {ROLE_LABELS[user?.role]}
          </span>
        </span>
        <ChevronDown className="h-4 w-4 text-[var(--dash-ink-muted)]" />
      </button>

      {open && (
        <div className="dash-topbar absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-[12px] shadow-lg animate-scale-in">
          <div className="dash-divider border-b px-4 py-3">
            <p className="truncate text-sm font-semibold text-[var(--dash-ink)]">
              {user?.nama}
            </p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[var(--dash-ink-muted)]">
              <Mail className="h-3 w-3" />
              {user?.email}
            </p>
          </div>
          <div className="p-1.5">
            <Link
              to={`/${user?.role}/profil`}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-[8px] px-3 py-2 text-sm text-[var(--dash-ink-soft)] transition hover:bg-[var(--dash-accent-soft)] hover:text-[var(--dash-ink)]"
            >
              <UserRound className="h-4 w-4 text-[var(--dash-ink-muted)]" />
              Profil Saya
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-11 w-full items-center gap-2 rounded-[8px] px-3 py-2 text-sm text-red-500 transition hover:bg-[var(--dash-accent-soft)]"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DashboardLayout() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('sirad-sidebar-collapsed') === 'true'
    } catch {
      return false
    }
  })
  const sidebarRef = useRef(null)
  const menu = MENUS[user?.role] || MENUS.mahasiswa
  const title = currentTitle(location.pathname, menu)
  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  useEffect(() => {
    try {
      window.localStorage.setItem('sirad-sidebar-collapsed', String(collapsed))
    } catch {
      // Storage may be unavailable in private browsing.
    }
  }, [collapsed])

  useEffect(() => {
    if (!sidebarOpen) return undefined
    const previousFocus = document.activeElement
    const drawer = sidebarRef.current
    const focusable = () =>
      drawer
        ? Array.from(
            drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
          )
        : []
    focusable()[0]?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (!items.length) return
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault()
        items[items.length - 1].focus()
      } else if (!event.shiftKey && document.activeElement === items[items.length - 1]) {
        event.preventDefault()
        items[0].focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [sidebarOpen])

  const handleSearch = (event) => {
    if (event.key !== 'Enter') return
    const query = search.trim().toLocaleLowerCase('id-ID')
    if (!query) return
    const match = flattenMenu(menu).find((item) =>
      item.label.toLocaleLowerCase('id-ID').includes(query),
    )
    if (match) navigate(match.to)
    setSearch('')
  }

  return (
    <div className="dash-app">
      <Sidebar
        menu={menu}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        drawerRef={sidebarRef}
      />

      <div className={collapsed ? 'lg:pl-20' : 'lg:pl-72'}>
        <header className="dash-topbar topbar sticky top-0 z-30 no-print">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--dash-line)] bg-[var(--dash-solid)] text-[var(--dash-ink-soft)] lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <p className="dash-title truncate">{title}</p>
            </div>
            <div className="flex min-w-0 items-center justify-end gap-2">
              <label className="dash-search">
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="sr-only">Cari di dashboard</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={handleSearch}
                  placeholder="Cari menu"
                  aria-label="Cari menu dashboard, tekan Enter untuk membuka"
                />
              </label>
              <button
                type="button"
                className="dash-theme-button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                aria-pressed={theme === 'dark'}
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <div className="relative flex items-center gap-2">
                <NotificationBell />
                <ProfileMenu />
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-content px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        <footer className="dash-muted mx-auto max-w-content px-4 pb-8 sm:px-6 lg:px-8 no-print">
          © {new Date().getFullYear()} SIRAD, Sistem Informasi Rekrutmen Asisten Dosen
        </footer>
      </div>
    </div>
  )
}
