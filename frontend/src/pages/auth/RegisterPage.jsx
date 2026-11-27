import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import AuthShell from '../../layouts/AuthShell'
import Button from '../../components/ui/Button'
import { Input, PasswordInput, Select, Textarea } from '../../components/ui/Input'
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
  const formRef = useRef(null)
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to={`/${user.role}`} replace />

  const focusFirstError = () => {
    requestAnimationFrame(() => {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
    })
  }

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
      focusFirstError()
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
      focusFirstError()
      toast.error(parsed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      panelTitle={
        <>
          Daftar sekali, pantau{' '}
          <span className="hero-editorial text-[#93c5fd]">seluruh seleksi</span>.
        </>
      }
      panelDescription="Isi data diri dan akademik sekali. Data ini dipakai untuk verifikasi dan seleksi."
      steps={[
        'Buat akun mahasiswa',
        'Pilih lowongan yang sesuai',
        'Pantau seleksi hingga pengumuman',
      ]}
      note="Dokumen Anda tersimpan privat dan hanya dapat dibuka panitia yang berwenang."
      formTitle="Buat akun mahasiswa"
      switchPrompt={
        <>
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center font-semibold text-brand-700 hover:underline"
          >
            Masuk
          </Link>
        </>
      }
    >
      <form ref={formRef} onSubmit={submit} className="space-y-5" noValidate>
        <fieldset>
          <legend className="w-full border-b border-slate-200 pb-2 text-sm font-semibold text-slate-800">
            Akun
          </legend>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
            <Input
              className="auth-field"
              label="Nama lengkap"
              value={form.nama}
              onChange={setField('nama')}
              error={errors.nama}
              placeholder="Nama sesuai KTM"
              autoComplete="name"
              required
            />
            <Input
              className="auth-field"
              label="Email"
              type="email"
              value={form.email}
              onChange={setField('email')}
              error={errors.email}
              placeholder="nama@kampus.ac.id"
              autoComplete="email"
              required
            />
            <PasswordInput
              className="auth-field"
              label="Password"
              value={form.password}
              onChange={setField('password')}
              error={errors.password}
              hint="Minimal 8 karakter, kombinasi huruf dan angka."
              autoComplete="new-password"
              required
            />
            <PasswordInput
              className="auth-field"
              label="Konfirmasi password"
              value={form.konfirmasi}
              onChange={setField('konfirmasi')}
              error={errors.konfirmasi}
              autoComplete="new-password"
              required
            />
          </div>
        </fieldset>

        <fieldset>
          <legend className="w-full border-b border-slate-200 pb-2 text-sm font-semibold text-slate-800">
            Data akademik
          </legend>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
            <Input
              className="auth-field"
              label="NIM"
              value={form.nim}
              onChange={setField('nim')}
              error={errors.nim}
              placeholder="20210001"
              autoComplete="off"
              required
            />
            <Select
              className="auth-field"
              label="Program studi"
              value={form.program_studi}
              onChange={setField('program_studi')}
              error={errors.program_studi}
              placeholder="Pilih program studi"
              options={PROGRAM_STUDI.map((prodi) => ({ value: prodi, label: prodi }))}
              required
            />
            <Input
              className="auth-field"
              label="Fakultas"
              optional
              value={form.fakultas}
              onChange={setField('fakultas')}
              error={errors.fakultas}
              placeholder="Terisi otomatis"
              hint="Diisi otomatis dari program studi dan dapat diubah."
            />
            <Input
              className="auth-field"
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
            <Input
              className="auth-field"
              label="IPK"
              type="number"
              step="0.01"
              min="0"
              max="4"
              value={form.ipk}
              onChange={setField('ipk')}
              error={errors.ipk}
              placeholder="3.50"
              hint="Skala 4,00"
              required
            />
            <Input
              className="auth-field"
              label="Nomor HP"
              optional
              value={form.no_hp}
              onChange={setField('no_hp')}
              error={errors.no_hp}
              placeholder="08xxxxxxxxxx"
              autoComplete="tel"
            />
            <Textarea
              className="auth-field"
              label="Alamat"
              optional
              value={form.alamat}
              onChange={setField('alamat')}
              error={errors.alamat}
              rows={2}
              placeholder="Alamat tempat tinggal saat ini"
              wrapperClassName="sm:col-span-2"
            />
          </div>
        </fieldset>

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 lg:flex-row lg:justify-end">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="h-12 w-full lg:w-auto"
            loading={submitting}
            iconRight={ArrowRight}
          >
            Buat Akun
          </Button>
        </div>
      </form>
    </AuthShell>
  )
}
