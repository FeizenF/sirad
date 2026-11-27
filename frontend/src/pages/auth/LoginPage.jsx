import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import AuthLayout from '../../layouts/AuthLayout'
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
    <AuthLayout
      formClassName="max-w-[420px]"
      footer={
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
      title={
        <>
          Satu ruang untuk seluruh rekrutmen{' '}
          <span className="hero-editorial text-[#93c5fd]">asisten dosen</span>.
        </>
      }
      description="Kelola lowongan, pendaftaran, seleksi, dan pengumuman dalam satu sistem."
      note="Dokumen Anda tersimpan privat dan hanya dapat dibuka panitia yang berwenang."
    >
      <div className="auth-form-card relative rounded-sm border border-slate-200 bg-white p-8 sm:p-10 lg:flex lg:h-[min(620px,76svh)] lg:min-h-[560px] lg:flex-col lg:justify-between">
        <span className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-brand-400" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-brand-400" aria-hidden="true" />
        <div className="border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-0.5 bg-brand-600" aria-hidden="true" />
          <span className="eyebrow">Akses sistem</span>
        </div>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          Masuk ke akun Anda
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Gunakan email dan password yang telah terdaftar.
        </p>
      </div>

      {error && (
        <div role="alert" className="mt-4 border-l-2 border-red-500 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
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
        <PasswordInput
          label="Password"
          icon={Lock}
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
          size="lg"
          className="w-full"
          loading={submitting}
          iconRight={ArrowRight}
        >
          Masuk
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Belum memiliki akun?{' '}
        <Link to="/register" className="inline-flex min-h-11 items-center font-semibold text-brand-600 hover:underline">
          Daftar sebagai mahasiswa
        </Link>
      </p>

      {SHOW_DEMO_ACCOUNTS && (
        <div className="mt-6 border-t border-slate-200 pt-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-600" />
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
                className="inline-flex min-h-11 items-center rounded-md border border-slate-500 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                {account.role}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Klik untuk mengisi form. Password tidak ditampilkan.
          </p>
        </div>
      )}
      </div>
    </AuthLayout>
  )
}
