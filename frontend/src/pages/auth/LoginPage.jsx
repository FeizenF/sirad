import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import AuthLayout from '../../layouts/AuthLayout'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

const DEMO_ACCOUNTS = import.meta.env.DEV
  ? [
      { role: 'Mahasiswa', email: 'mahasiswa@kampus.ac.id', password: 'Mhs123!' },
      { role: 'Dosen', email: 'budi@kampus.ac.id', password: 'Dosen123!' },
      { role: 'Admin', email: 'admin@kampus.ac.id', password: 'Admin123!' },
    ]
  : []

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) {
    const from = location.state?.from?.pathname
    const target =
      user.role === 'mahasiswa' && from?.startsWith('/mahasiswa') ? from : `/${user.role}`
    return <Navigate to={target} replace />
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.email || !form.password) {
      setError('Email dan password wajib diisi.')
      return
    }
    setSubmitting(true)
    try {
      const res = await login(form)
      toast.success(`Selamat datang, ${res.data.user.nama}.`, 'Masuk berhasil')
      const from = location.state?.from?.pathname
      const target =
        res.data.user.role === 'mahasiswa' && from?.startsWith('/mahasiswa')
          ? from
          : `/${res.data.user.role}`
      navigate(target, { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message || 'Masuk gagal. Periksa email dan password Anda.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      badge="Sistem Manajemen Akademik"
      badgeIcon={Sparkles}
      title="Satu platform untuk seluruh proses rekrutmen asisten dosen."
      description="Kelola publikasi lowongan, pendaftaran mahasiswa, verifikasi dokumen, penjadwalan seleksi, penilaian dosen, hingga pengumuman hasil secara terintegrasi dan aman."
      items={[
        {
          icon: Users,
          title: 'Tiga peran terintegrasi',
          text: 'Mahasiswa, admin, dan dosen memiliki halaman ringkasan serta hak akses masing-masing.',
        },
        {
          icon: ShieldCheck,
          title: 'Data aman & terkontrol',
          text: 'Autentikasi JWT, password ter-hash, dan dokumen tersimpan privat.',
        },
        {
          icon: CheckCircle2,
          title: 'Alur seleksi transparan',
          text: 'Setiap perubahan status tercatat dan dapat dilihat oleh mahasiswa.',
        },
      ]}
    >
      <div className="border-b border-slate-200 pb-5">
        <div className="flex items-center gap-2">
          <span className="h-3 w-0.5 bg-brand-600" aria-hidden="true" />
          <span className="eyebrow">Akses sistem</span>
        </div>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
          Masuk ke akun Anda
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Gunakan email dan password yang telah terdaftar untuk melanjutkan.
        </p>
      </div>

      {error && (
        <div role="alert" className="mt-5 border-l-2 border-red-500 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          icon={Mail}
          placeholder="nama@kampus.ac.id"
          value={form.email}
          onChange={(event) =>
            setForm((current) => ({ ...current, email: event.target.value }))
          }
          autoComplete="email"
          required
        />
        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            placeholder="Masukkan password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="mt-1 inline-flex min-h-11 items-center gap-2 text-xs font-medium text-slate-600 transition hover:text-slate-900"
          >
            {showPassword ? (
              <>
                <EyeOff className="h-3.5 w-3.5" /> Sembunyikan password
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" /> Tampilkan password
              </>
            )}
          </button>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={submitting}
          iconRight={ArrowRight}
        >
          Masuk
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        Belum memiliki akun?{' '}
        <Link to="/register" className="inline-flex min-h-11 items-center font-semibold text-brand-600 hover:underline">
          Daftar sebagai mahasiswa
        </Link>
      </p>

      {import.meta.env.DEV && DEMO_ACCOUNTS.length > 0 && (
        <div className="mt-8 border-t border-slate-200 pt-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-600" />
            <p className="text-2xs font-semibold uppercase tracking-wider text-slate-500">
              Akun demo pengujian
            </p>
          </div>
          <div className="mt-3 space-y-1">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.role}
                type="button"
                onClick={() => setForm({ email: account.email, password: account.password })}
                className="flex min-h-11 w-full items-center justify-between gap-3 border-b border-slate-200 px-3 text-left transition hover:bg-slate-50"
              >
                <span>
                  <span className="block text-xs font-semibold text-slate-800">
                    {account.role}
                  </span>
                  <span className="block text-xs text-slate-500">{account.email}</span>
                </span>
                <span className="font-mono text-xs text-slate-500">{account.password}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Klik salah satu akun untuk mengisi form. Akun demo dibuat oleh perintah seed backend.
          </p>
        </div>
      )}
    </AuthLayout>
  )
}
