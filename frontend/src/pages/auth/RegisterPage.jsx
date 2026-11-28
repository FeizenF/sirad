import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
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

const ACCOUNT_FIELDS = ['nama', 'email', 'password', 'konfirmasi']
const STEP_NAMES = { 1: 'Akun', 2: 'Data akademik' }
const STEP_INTRO = {
  1: 'Buat email dan password untuk masuk ke SIRAD.',
  2: 'Data ini dipakai untuk verifikasi dan seleksi.',
}

export default function RegisterPage() {
  const { user, loading, register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const formRef = useRef(null)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [extraOpen, setExtraOpen] = useState(false)

  const extraNeedsOpen = Boolean(form.no_hp || form.alamat || errors.no_hp || errors.alamat)

  useEffect(() => {
    if (step === 2 && extraNeedsOpen) setExtraOpen(true)
  }, [step, extraNeedsOpen])

  if (!loading && user) return <Navigate to={`/${user.role}`} replace />

  const focusFirstError = () => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
      })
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

  const validateAccount = () => {
    const next = {}
    if (form.nama.trim().length < 3) next.nama = 'Nama lengkap wajib diisi.'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) next.email = 'Format email belum benar.'
    if (
      form.password.length < 8 ||
      !/[A-Za-z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      next.password = 'Password minimal 8 karakter dan berisi huruf serta angka.'
    }
    if (form.password !== form.konfirmasi) {
      next.konfirmasi = 'Konfirmasi password belum sama.'
    }
    return next
  }

  const validateAcademic = () => {
    const next = {}
    if (!/^[A-Za-z0-9.\-]{4,20}$/.test(form.nim)) next.nim = 'NIM wajib diisi.'
    if (!form.program_studi) next.program_studi = 'Program studi wajib dipilih.'
    const semester = Number(form.semester)
    if (!form.semester || semester < 1 || semester > 14) {
      next.semester = 'Semester harus antara 1 dan 14.'
    }
    const ipk = Number(form.ipk)
    if (form.ipk === '' || Number.isNaN(ipk) || ipk < 0 || ipk > 4) {
      next.ipk = 'IPK harus berupa angka antara 0 dan 4,00.'
    }
    return next
  }

  const goNext = () => {
    const next = validateAccount()
    if (Object.keys(next).length) {
      setErrors(next)
      focusFirstError()
      return
    }
    setErrors({})
    setStep(2)
  }

  const goBack = (event) => {
    event.preventDefault()
    setErrors({})
    setStep(1)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (step === 1) {
      goNext()
      return
    }

    const next = validateAcademic()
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
      if (ACCOUNT_FIELDS.some((field) => parsed.errors[field])) setStep(1)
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
      formTitle="Buat akun mahasiswa"
      blockWidth="520px"
    >
      <p className="auth-lead auth-lead-step">{STEP_INTRO[step]}</p>

      <div className="mt-8">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[13px] font-medium text-slate-600">Langkah {step} dari 2</p>
            <p className="text-sm font-semibold text-slate-900">{STEP_NAMES[step]}</p>
          </div>
          <ol className="mt-2 flex gap-2" aria-label="Langkah pendaftaran">
            {[1, 2].map((value) => (
              <li
                key={value}
                aria-current={step === value ? 'step' : undefined}
                className={`h-1 flex-1 rounded-full ${step === value ? 'bg-brand-600' : 'bg-slate-200'}`}
              >
                <span className="sr-only">Langkah {value}: {STEP_NAMES[value]}</span>
              </li>
            ))}
          </ol>
        </div>

        <form ref={formRef} onSubmit={submit} noValidate className="mt-5">
          <div className="auth-step-panel space-y-5">
            {step === 1 ? (
              <>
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
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2">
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
                </div>

                <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2">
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
                </div>

                <Input
                  className="auth-field"
                  label="Fakultas"
                  optional
                  value={form.fakultas}
                  onChange={setField('fakultas')}
                  error={errors.fakultas}
                  placeholder="Terisi otomatis"
                  hint="Terisi otomatis dari program studi dan dapat diubah"
                />

                <details
                  className="auth-extra"
                  open={extraOpen}
                  onToggle={(event) => setExtraOpen(event.currentTarget.open)}
                >
                  <summary className="auth-extra-summary flex min-h-12 cursor-pointer list-none items-center text-sm font-semibold text-slate-700 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-brand-500">
                    Data tambahan (opsional)
                  </summary>
                  <div className="mt-5 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2">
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
                      className="auth-field auth-textarea"
                      label="Alamat"
                      optional
                      value={form.alamat}
                      onChange={setField('alamat')}
                      error={errors.alamat}
                      rows={2}
                      placeholder="Alamat tempat tinggal saat ini"
                    />
                  </div>
                </details>
              </>
            )}
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3">
            {step === 1 ? (
              <Button type="submit" variant="primary" size="lg" className="h-[52px] w-full col-span-2">
                Lanjut
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  className="h-[52px] w-full"
                  onClick={goBack}
                >
                  Kembali
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="h-[52px] w-full"
                  loading={submitting}
                  showSpinner={false}
                >
                  {submitting ? 'Memproses...' : 'Buat Akun'}
                </Button>
              </>
            )}
          </div>
        </form>

        <div className="auth-switch-line mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="inline-flex min-h-12 items-center font-semibold text-brand-700 hover:underline focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Masuk
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
