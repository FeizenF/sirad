import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { buttonClasses } from '../components/ui/Button'

export default function UnauthorizedPage() {
  const { user } = useAuth()
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-xl font-semibold text-slate-900">Akses ditolak</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Anda tidak memiliki hak akses ke halaman ini. Setiap peran hanya dapat membuka
          menu dan data sesuai kewenangannya.
        </p>
        <Link
          to={user ? `/${user.role}` : '/login'}
          className={`${buttonClasses({ size: 'md' })} mt-6`}
        >
          <ArrowLeft className="h-4 w-4" />
          {user ? 'Kembali ke Dashboard' : 'Masuk'}
        </Link>
      </div>
    </div>
  )
}
