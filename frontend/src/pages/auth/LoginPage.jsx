import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import AuthShell from '../../layouts/AuthShell'
import { AKADEMIK_CONTACT } from '../../data/contact'
import Button from '../../components/ui/Button'
import { Input, PasswordInput } from '../../components/ui/Input'

const DEMO_ACCOUNTS = [
  { role: 'Mahasiswa', email: 'mahasiswa@kampus.ac.id', password: 'Mhs123!' },
  { role: 'Dosen', email: 'budi@kampus.ac.id', password: 'Dosen123!' },
  { role: 'Admin', email: 'admin@kampus.ac.id', password: 'Admin123!' },
]

const SHOW_DEMO_ACCOUNTS =
  import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === 'true'

const LOGIN_ERROR = 'Email atau password tidak sesuai. Periksa kembali, lalu coba lagi.'

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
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
    } catch {
      setError(LOGIN_ERROR)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      panelTitle={
        <>
          Satu ruang untuk seluruh rekrutmen{' '}
          <span className="hero-editorial text-[#93c5fd]">asisten dosen</span>.
        </>
      }
      formTitle="Masuk ke akun Anda"
    >
      <p className="auth-lead">Gunakan email dan password yang terdaftar.</p>

      <div className="mt-8">
        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="mb-5 border-l-2 border-red-500 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={submit} noValidate>
          <div className="space-y-5">
            <Input
              className="auth-field"
              label="Email"
              type="email"
              placeholder="nama@kampus.ac.id"
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({ ...current, email: event.target.value }))
              }
              autoComplete="email"
              required
            />
            <PasswordInput
              className="auth-field"
              label="Password"
              placeholder="Masukkan password"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
              autoComplete="current-password"
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="mt-7 w-full"
            style={{ height: 52 }}
            loading={submitting}
            showSpinner={false}
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>

        <div className="auth-switch-line mt-6 text-center text-sm text-slate-600">
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="inline-flex min-h-12 items-center font-semibold text-brand-700 hover:underline focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Daftar sebagai mahasiswa
          </Link>
        </div>
        <div className="auth-help mt-6 border-t border-slate-200 pt-6 text-center text-xs leading-snug text-slate-600">
          Butuh bantuan? Hubungi{' '}
          <a
            href={`mailto:${AKADEMIK_CONTACT.email}`}
            className="inline-flex min-h-12 items-center font-semibold text-brand-700 hover:underline focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {AKADEMIK_CONTACT.email}
          </a>
        </div>

        {SHOW_DEMO_ACCOUNTS && (
          <div className="auth-demo mt-6">
            <p className="text-[13px] font-medium text-slate-600">Isi dengan akun demo:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => setForm({ email: account.email, password: account.password })}
                  aria-label={`Isi akun ${account.role}`}
                  className="inline-flex h-10 items-center rounded-[5px] border border-slate-300 px-3 text-sm font-medium text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {account.role}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              Password tidak ditampilkan.
            </p>
          </div>
        )}
      </div>
    </AuthShell>
  )
}
