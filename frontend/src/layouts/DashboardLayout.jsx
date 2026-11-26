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
  FileSearch,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Megaphone,
  Search,
  Settings,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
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
}

const MENUS = {
  mahasiswa: [
    { section: 'Menu Utama', items: [
      { label: 'Dashboard', to: '/mahasiswa', end: true, icon: 'dashboard' },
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
      { label: 'Dashboard', to: '/admin', end: true, icon: 'dashboard' },
      { label: 'Lowongan', to: '/admin/lowongan', icon: 'lowongan' },
      { label: 'Pendaftaran', to: '/admin/pendaftaran', icon: 'pendaftaran' },
      { label: 'Seleksi', to: '/admin/seleksi', icon: 'seleksi' },
      { label: 'Pengumuman', to: '/admin/pengumuman', icon: 'pengumuman' },
    ] },
    { section: 'Manajemen', items: [
      { label: 'Mahasiswa', to: '/admin/mahasiswa', icon: 'mahasiswa' },
      { label: 'Dosen', to: '/admin/dosen', icon: 'dosen' },
      { label: 'Akun Pengguna', to: '/admin/users', icon: 'akun' },
      { label: 'Laporan', to: '/admin/laporan', icon: 'laporan' },
    ] },
    { section: 'Akun', items: [
      { label: 'Notifikasi', to: '/admin/notifikasi', icon: 'notifikasi' },
      { label: 'Profil', to: '/admin/profil', icon: 'profil' },
    ] },
  ],
  dosen: [
    { section: 'Menu Utama', items: [
      { label: 'Dashboard', to: '/dosen', end: true, icon: 'dashboard' },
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
  return sorted.find((item) => pathname.startsWith(`${item.to}/`))?.label || 'Dashboard'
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
          'group flex min-h-11 items-center gap-3 border-l-2 px-3 py-2 text-sm font-medium transition',
          collapsed && 'lg:justify-center lg:px-2',
          isActive
            ? 'border-brand-400 bg-white/10 text-white'
            : 'border-transparent text-slate-300 hover:bg-white/5 hover:text-white',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'h-4.5 w-4.5 shrink-0 transition',
              isActive ? 'text-white' : 'text-slate-400 group-hover:text-white',
            )}
          />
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
          'fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] flex-col bg-navy-800 transition-[transform,width] duration-200 lg:translate-x-0',
          collapsed ? 'lg:w-20' : 'lg:w-72',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between gap-3 border-b border-white/10 px-5">
          <Link to={`/${user?.role || 'mahasiswa'}`} className="flex min-h-11 min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/25 text-white">
              <GraduationCap className="h-4.5 w-4.5" />
            </span>
            <span className={cn('min-w-0 leading-tight', collapsed && 'lg:hidden')}>
              <span className="block text-sm font-semibold tracking-wide text-white">
                SIRAD
              </span>
              <span className="block text-2xs font-medium leading-tight text-slate-300">
                Rekrutmen Asisten Dosen
              </span>
            </span>
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={onClose}
            aria-label="Tutup sidebar"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="hidden h-11 w-11 items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white lg:inline-flex"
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
                  'eyebrow-mono mb-2 px-3 text-slate-400',
                  collapsed && 'lg:hidden',
                )}
              >
                {group.section}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => (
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
              <p className="truncate text-sm font-semibold text-white">{user?.nama}</p>
              <p className="truncate text-xs text-slate-400">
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
        className="flex min-h-11 items-center gap-2 rounded-md border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 transition hover:bg-slate-50"
        aria-expanded={open}
      >
        <Avatar name={user?.nama} size="sm" />
        <span className="hidden text-left sm:block">
          <span className="block max-w-[10rem] truncate text-xs font-semibold text-slate-800">
            {user?.nama}
          </span>
          <span className="block text-2xs text-slate-500">
            {ROLE_LABELS[user?.role]}
          </span>
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-md border border-slate-200 bg-white shadow-lg animate-scale-in">
          <div className="border-b border-slate-200 px-4 py-3">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user?.nama}
            </p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
              <Mail className="h-3 w-3" />
              {user?.email}
            </p>
          </div>
          <div className="p-1.5">
            <Link
              to={`/${user?.role}/profil`}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <UserRound className="h-4 w-4 text-slate-400" />
              Profil Saya
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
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
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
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
  const searchPath =
    user?.role === 'dosen' ? '/dosen/tugas' : `/${user?.role || 'mahasiswa'}/lowongan`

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

  return (
    <div className="min-h-screen bg-slate-50">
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
        <header className="topbar sticky top-0 z-30 border-b border-slate-200 bg-white no-print">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{title}</p>
                <p className="hidden text-xs text-slate-500 sm:block">
                  {ROLE_LABELS[user?.role]} • Sistem Rekrutmen Asisten Dosen
                </p>
                <span className="mt-1 hidden w-fit border border-brand-200 bg-brand-50 px-2 py-0.5 text-2xs font-medium text-brand-700 md:inline-block">
                  Peran: {ROLE_LABELS[user?.role]}
                </span>
              </div>
            </div>
            <div className="relative flex items-center gap-2">
              <Link
                to={searchPath}
                className="hidden h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 sm:inline-flex"
                aria-label={user?.role === 'dosen' ? 'Buka tugas seleksi' : 'Cari lowongan'}
              >
                <Search className="h-5 w-5" />
              </Link>
              <NotificationBell />
              <ProfileMenu />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-content px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        <footer className="mx-auto max-w-content px-4 pb-8 text-xs text-slate-500 sm:px-6 lg:px-8 no-print">
          © {new Date().getFullYear()} SIRAD — Sistem Informasi Rekrutmen Asisten Dosen
        </footer>
      </div>
    </div>
  )
}
