import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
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
    } catch (err) {
      setError(
        err.response?.data?.message || 'Masuk gagal. Periksa email dan password Anda.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      centerForm
      panelTitle={
        <>
          Satu ruang untuk seluruh rekrutmen{' '}
          <span className="hero-editorial text-[#93c5fd]">asisten dosen</span>.
        </>
      }
      panelDescription="Kelola lowongan, pendaftaran, seleksi, dan pengumuman dalam satu sistem."
      note="Dokumen Anda tersimpan privat dan hanya dapat dibuka panitia yang berwenang."
      formTitle="Masuk ke akun Anda"
      switchPrompt={
        <>
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="inline-flex min-h-11 items-center font-semibold text-brand-700 hover:underline"
          >
            Daftar sebagai mahasiswa
          </Link>
        </>
      }
      help={
        <>
          Butuh bantuan masuk? Hubungi {AKADEMIK_CONTACT.unit}{' '}
          <a
            href={`mailto:${AKADEMIK_CONTACT.email}`}
            className="inline-flex min-h-11 items-center font-semibold text-brand-700 hover:underline"
          >
            {AKADEMIK_CONTACT.email}
          </a>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="border-l-2 border-red-500 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-5" noValidate>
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

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="h-12 w-full"
          loading={submitting}
          iconRight={ArrowRight}
        >
          Masuk
        </Button>
      </form>

      {SHOW_DEMO_ACCOUNTS && (
        <div className="mt-6 border-t border-slate-200 pt-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <p className="text-2xs font-semibold uppercase tracking-wider text-slate-500">
              Akun demo pengujian
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.role}
                type="button"
                onClick={() => setForm({ email: account.email, password: account.password })}
                aria-label={`Isi akun ${account.role}`}
                className="inline-flex min-h-11 items-center rounded-[5px] border border-slate-400 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                {account.role}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Klik untuk mengisi form. Password tidak ditampilkan.
          </p>
        </div>
      )}
    </AuthShell>
  )
}
