import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import AuthLayout from '../../layouts/AuthLayout'
import Button from '../../components/ui/Button'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { extractFieldErrors } from '../../utils/format'

const PROGRAM_STUDI = [
  'Informatika',
  'Sistem Informasi',
  'Teknik Komputer',
  'Teknik Elektro',
  'Manajemen',
  'Akuntansi',
  'Ilmu Komunikasi',
  'Pendidikan Bahasa Inggris',
  'Matematika',
  'Statistika',
]

const FAKULTAS_PROGRAM = {
  Informatika: 'Fakultas Teknik',
  'Sistem Informasi': 'Fakultas Teknik',
  'Teknik Komputer': 'Fakultas Teknik',
  'Teknik Elektro': 'Fakultas Teknik',
  Manajemen: 'Fakultas Ekonomi dan Bisnis',
  Akuntansi: 'Fakultas Ekonomi dan Bisnis',
  'Ilmu Komunikasi': 'Fakultas Ilmu Sosial',
  'Pendidikan Bahasa Inggris': 'Fakultas Pendidikan',
  Matematika: 'Fakultas Matematika dan Ilmu Pengetahuan Alam',
  Statistika: 'Fakultas Matematika dan Ilmu Pengetahuan Alam',
}

const initialForm = {
  nama: '',
  email: '',
  password: '',
  konfirmasi: '',
  nim: '',
  program_studi: '',
  fakultas: '',
  semester: '',
  ipk: '',
  no_hp: '',
  alamat: '',
}

export default function RegisterPage() {
  const { user, loading, register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to={`/${user.role}`} replace />

  const setField = (field) => (event) => {
    const value = event.target.value
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === 'program_studi' ? { fakultas: FAKULTAS_PROGRAM[value] || '' } : {}),
    }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (form.nama.trim().length < 3) next.nama = 'Nama minimal 3 karakter.'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) next.email = 'Format email tidak valid.'
    if (form.password.length < 8) next.password = 'Password minimal 8 karakter.'
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = 'Password harus mengandung huruf dan angka.'
    }
    if (form.password !== form.konfirmasi) next.konfirmasi = 'Konfirmasi password tidak cocok.'
    if (!/^[A-Za-z0-9.\-]{4,20}$/.test(form.nim)) {
      next.nim = 'NIM harus 4-20 karakter.'
    }
    if (!form.program_studi) next.program_studi = 'Program studi wajib dipilih.'
    const semester = Number(form.semester)
    if (!form.semester || semester < 1 || semester > 14) {
      next.semester = 'Semester harus antara 1 dan 14.'
    }
    const ipk = Number(form.ipk)
    if (form.ipk === '' || Number.isNaN(ipk) || ipk < 0 || ipk > 4) {
      next.ipk = 'IPK harus antara 0 dan 4.'
    }
    return next
  }

  const submit = async (event) => {
    event.preventDefault()
    const next = validate()
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    setSubmitting(true)
    setErrors({})
    try {
      const payload = { ...form }
      delete payload.konfirmasi
      await register(payload)
      toast.success('Akun berhasil dibuat. Lengkapi profil dan mulai mendaftar.', 'Registrasi berhasil')
      navigate('/mahasiswa', { replace: true })
    } catch (error) {
      const parsed = extractFieldErrors(error)
      setErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      badge="Registrasi Mahasiswa"
      badgeIcon={ShieldCheck}
      title="Mulai perjalanan Anda menjadi asisten dosen."
      description="Lengkapi data diri dan data akademik dengan benar. Data ini akan digunakan pada proses verifikasi dan penilaian seleksi."
      items={[
        { title: 'Isi data akademik', text: 'NIM, program studi, semester, dan IPK.' },
        { title: 'Pilih lowongan', text: 'Temukan lowongan asisten dosen yang sesuai.' },
        { title: 'Unggah dokumen', text: 'CV, KHS, transkrip, dan berkas pendukung.' },
        { title: 'Pantau hasil', text: 'Status seleksi dan pengumuman transparan.' },
      ]}
      note={
        <span className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>
            Dokumen yang Anda unggah disimpan secara privat dan hanya dapat diakses
            oleh admin serta dosen yang ditugaskan.
          </span>
        </span>
      }
    >
      <div>
        <div className="border-b border-slate-200 pb-5">
          <div className="flex items-center gap-2">
            <span className="h-3 w-0.5 bg-brand-600" aria-hidden="true" />
            <span className="eyebrow">Pendaftaran akun mahasiswa</span>
          </div>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
            Buat akun mahasiswa
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Semua kolom bertanda <span className="text-red-500">*</span> wajib diisi.
          </p>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
          <fieldset>
            <legend className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <span className="font-mono text-2xs text-brand-600">01</span>
              <span className="text-sm font-semibold text-slate-800">Akun</span>
            </legend>
            <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
            <Input
              label="Nama lengkap"
              icon={UserRound}
              value={form.nama}
              onChange={setField('nama')}
              error={errors.nama}
              placeholder="Nama sesuai KTM"
              required
            />
            <Input
              label="Email"
              type="email"
              icon={Mail}
              value={form.email}
              onChange={setField('email')}
              error={errors.email}
              placeholder="nama@kampus.ac.id"
              autoComplete="email"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                icon={Lock}
                value={form.password}
                onChange={setField('password')}
                error={errors.password}
                hint="Minimal 8 karakter, mengandung huruf dan angka."
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="mt-1 inline-flex min-h-11 items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showPassword ? 'Sembunyikan' : 'Tampilkan'} password
              </button>
            </div>
            <Input
              label="Konfirmasi password"
              type={showPassword ? 'text' : 'password'}
              icon={Lock}
              value={form.konfirmasi}
              onChange={setField('konfirmasi')}
              error={errors.konfirmasi}
              autoComplete="new-password"
              required
            />
            </div>
          </fieldset>

          <fieldset>
            <legend className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <span className="font-mono text-2xs text-brand-600">02</span>
              <span className="text-sm font-semibold text-slate-800">Data Akademik</span>
            </legend>
            <div className="pt-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="NIM"
                value={form.nim}
                onChange={setField('nim')}
                error={errors.nim}
                placeholder="20210001"
                required
              />
              <Select
                label="Program studi"
                value={form.program_studi}
                onChange={setField('program_studi')}
                error={errors.program_studi}
                placeholder="Pilih program studi"
                options={PROGRAM_STUDI.map((prodi) => ({ value: prodi, label: prodi }))}
                required
              />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Fakultas"
                value={form.fakultas}
                onChange={setField('fakultas')}
                error={errors.fakultas}
                placeholder="Fakultas Teknik"
                hint="Diisi otomatis dari program studi; boleh diubah jika perlu."
              />
              <Input
                label="Semester"
                type="number"
                min="1"
                max="14"
                value={form.semester}
                onChange={setField('semester')}
                error={errors.semester}
                placeholder="6"
                required
              />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="IPK"
                type="number"
                step="0.01"
                min="0"
                max="4"
                value={form.ipk}
                onChange={setField('ipk')}
                error={errors.ipk}
                placeholder="3.50"
                required
              />
              <Input
                label="Nomor HP"
                value={form.no_hp}
                onChange={setField('no_hp')}
                error={errors.no_hp}
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <Textarea
              label="Alamat"
              value={form.alamat}
              onChange={setField('alamat')}
              error={errors.alamat}
              rows={3}
              placeholder="Alamat tempat tinggal saat ini"
              className="mt-4"
              wrapperClassName="mt-4"
            />
            </div>
          </fieldset>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Sudah punya akun?{' '}
              <Link to="/login" className="inline-flex min-h-11 items-center font-semibold text-brand-600 hover:underline">
                Masuk di sini
              </Link>
            </p>
            <Button type="submit" size="lg" loading={submitting} iconRight={ArrowRight}>
              Buat Akun
            </Button>
          </div>
        </form>
      </div>
    </AuthLayout>
  )
}
