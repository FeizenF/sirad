import { NavLink } from 'react-router-dom'
import { cn } from '../../utils/format'

const TABS = [
  { label: 'Mahasiswa', to: '/admin/mahasiswa' },
  { label: 'Dosen', to: '/admin/dosen' },
  { label: 'Akun', to: '/admin/users' },
]

export default function UserTabs() {
  return (
    <nav className="mb-5 flex flex-wrap gap-5 border-b border-slate-200" aria-label="Jenis pengguna">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            cn(
              'inline-flex min-h-11 items-center border-b-2 text-sm font-medium transition',
              isActive
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
