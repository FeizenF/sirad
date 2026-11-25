import { Link } from 'react-router-dom'
import { Compass, Home } from 'lucide-react'
import { buttonClasses } from '../components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Compass className="h-8 w-8" />
        </div>
        <p className="mt-6 text-5xl font-semibold tracking-tight text-slate-900">404</p>
        <h1 className="mt-2 text-lg font-semibold text-slate-800">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Alamat yang Anda buka tidak tersedia atau telah dipindahkan. Periksa kembali
          tautan Anda.
        </p>
        <Link to="/" className={`${buttonClasses({ size: 'md' })} mt-6`}>
          <Home className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}
