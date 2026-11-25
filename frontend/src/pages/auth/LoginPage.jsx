import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

const DEMO_ACCOUNTS = [
  { role: 'Mahasiswa', email: 'mahasiswa@kampus.ac.id', password: 'Mhs123!' },
  { role: 'Dosen', email: 'budi@kampus.ac.id', password: 'Dosen123!' },
  { role: 'Admin', email: 'admin@kampus.ac.id', password: 'Admin123!' },
]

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
      toast.success(`Selamat datang, ${res.data.user.nama}.`, 'Login berhasil')
      const from = location.state?.from?.pathname
      const target =
        res.data.user.role === 'mahasiswa' && from?.startsWith('/mahasiswa')
          ? from
          : `/${res.data.user.role}`
      navigate(target, { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login gagal. Periksa email dan password Anda.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="relative hidden w-1/2 overflow-hidden bg-navy-800 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="relative px-12 pt-12">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white">
              <GraduationCap className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-lg font-bold text-white">SIRAD</span>
              <span className="block text-xs text-slate-400">
                Rekrutmen Asisten Dosen
              </span>
            </span>
          </Link>
        </div>

        <div className="relative px-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-brand-200">
            <Sparkles className="h-3.5 w-3.5" />
            Academic Management System
          </span>
          <h1 className="mt-6 text-3xl font-bold leading-tight text-white xl:text-4xl">
            Satu platform untuk seluruh proses rekrutmen asisten dosen.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            Kelola publikasi lowongan, pendaftaran mahasiswa, verifikasi dokumen,
            penjadwalan seleksi, penilaian dosen, hingga pengumuman hasil secara
            terintegrasi dan aman.
          </p>

          <div className="mt-9 space-y-4">
            {[
              {
                icon: Users,
                title: 'Tiga peran terintegrasi',
                text: 'Mahasiswa, admin, dan dosen memiliki dashboard serta hak akses masing-masing.',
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
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-200">
                  <item.icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative px-12 pb-10 text-xs text-slate-500">
          © {new Date().getFullYear()} SIRAD. Sistem Informasi Rekrutmen Asisten Dosen.
        </div>
      </div>

      <div className="flex w-full flex-col justify-center px-4 py-10 sm:px-8 lg:w-1/2 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-base font-bold text-slate-900">SIRAD</span>
                <span className="block text-[11px] text-slate-500">
                  Rekrutmen Asisten Dosen
                </span>
              </span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Beranda
            </Link>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Masuk ke akun Anda
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Gunakan email dan password yang telah terdaftar untuk melanjutkan.
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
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
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-slate-800"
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
            <Link to="/register" className="font-semibold text-brand-600 hover:underline">
              Daftar sebagai mahasiswa
            </Link>
          </p>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Akun demo pengujian
              </p>
            </div>
            <div className="mt-3 space-y-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => setForm({ email: account.email, password: account.password })}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2 text-left transition hover:border-brand-200 hover:bg-brand-50/50"
                >
                  <span>
                    <span className="block text-xs font-semibold text-slate-800">
                      {account.role}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {account.email}
                    </span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {account.password}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              Klik salah satu akun untuk mengisi form. Akun demo dibuat oleh perintah
              seed backend.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
