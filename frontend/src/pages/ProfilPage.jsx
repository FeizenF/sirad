import { useState } from 'react'
import { CheckCircle2, KeyRound, Mail, Save, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { authService } from '../services/authService'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Button from '../components/ui/Button'
import { Input, Select, Textarea } from '../components/ui/Input'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import { extractFieldErrors, ROLE_LABELS } from '../utils/format'

export default function ProfilPage() {
  const { user, role, refreshUser } = useAuth()
  const toast = useToast()
  const profil = user?.profil || {}
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    nama: user?.nama || '',
    nim: profil.nim || '',
    program_studi: profil.program_studi || '',
    fakultas: profil.fakultas || '',
    semester: profil.semester ?? '',
    ipk: profil.ipk ?? '',
    nidn: profil.nidn || '',
    jabatan_fungsional: profil.jabatan_fungsional || '',
    no_hp: profil.no_hp || '',
    alamat: profil.alamat || '',
  })
  const [passwordForm, setPasswordForm] = useState({
    password_lama: '',
    password_baru: '',
    konfirmasi: '',
  })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [changingPassword, setChangingPassword] = useState(false)

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submitProfile = async (event) => {
    event.preventDefault()
    const payload = { nama: form.nama }
    if (role === 'mahasiswa') {
      Object.assign(payload, {
        nim: form.nim,
        program_studi: form.program_studi,
        fakultas: form.fakultas,
        semester: form.semester,
        ipk: form.ipk,
        no_hp: form.no_hp,
        alamat: form.alamat,
      })
    }
    if (role === 'dosen') {
      Object.assign(payload, {
        nidn: form.nidn,
        program_studi: form.program_studi,
        jabatan_fungsional: form.jabatan_fungsional,
        no_hp: form.no_hp,
      })
    }
    setSaving(true)
    setErrors({})
    try {
      await authService.updateProfile(payload)
      await refreshUser()
      toast.success('Profil berhasil diperbarui.', 'Tersimpan')
    } catch (error) {
      const parsed = extractFieldErrors(error)
      setErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSaving(false)
    }
  }

  const submitPassword = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!passwordForm.password_lama) nextErrors.password_lama = 'Password saat ini wajib diisi.'
    if (!passwordForm.password_baru) nextErrors.password_baru = 'Password baru wajib diisi.'
    if (passwordForm.password_baru.length < 8) {
      nextErrors.password_baru = 'Password minimal 8 karakter.'
    }
    if (passwordForm.password_baru !== passwordForm.konfirmasi) {
      nextErrors.konfirmasi = 'Konfirmasi password tidak cocok.'
    }
    if (Object.keys(nextErrors).length) {
      setPasswordErrors(nextErrors)
      return
    }
    setChangingPassword(true)
    setPasswordErrors({})
    try {
      await authService.changePassword({
        password_lama: passwordForm.password_lama,
        password_baru: passwordForm.password_baru,
      })
      setPasswordForm({ password_lama: '', password_baru: '', konfirmasi: '' })
      toast.success('Password berhasil diubah.', 'Keamanan akun')
    } catch (error) {
      const parsed = extractFieldErrors(error)
      setPasswordErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setChangingPassword(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Profil Saya"
        description="Kelola informasi pribadi, data akademik, dan keamanan akun Anda."
        breadcrumb={[{ label: 'Dashboard', to: `/${role}` }, { label: 'Profil' }]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardBody className="flex flex-col items-center text-center">
              <Avatar name={user?.nama} size="lg" />
              <h2 className="mt-3 text-lg font-semibold text-slate-900">{user?.nama}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <Mail className="h-3.5 w-3.5" />
                {user?.email}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Badge tone="brand">{ROLE_LABELS[user?.role]}</Badge>
                <Badge tone={user?.is_active ? 'success' : 'danger'} dot>
                  {user?.is_active ? 'Akun aktif' : 'Akun nonaktif'}
                </Badge>
              </div>
              <div className="mt-5 w-full space-y-2 border-t border-slate-200 pt-4 text-left text-sm">
                {role === 'mahasiswa' && (
                  <>
                    <InfoRow label="NIM" value={form.nim || '-'} />
                    <InfoRow label="Program Studi" value={form.program_studi || '-'} />
                    <InfoRow label="Semester" value={form.semester || '-'} />
                    <InfoRow label="IPK" value={form.ipk || '-'} />
                  </>
                )}
                {role === 'dosen' && (
                  <>
                    <InfoRow label="NIDN" value={form.nidn || '-'} />
                    <InfoRow label="Program Studi" value={form.program_studi || '-'} />
                    <InfoRow label="Jabatan" value={form.jabatan_fungsional || '-'} />
                  </>
                )}
                {role === 'admin' && (
                  <InfoRow label="Hak Akses" value="Administrator Sistem" />
                )}
              </div>
            </CardBody>
          </Card>

          <div className="surface flex items-start gap-3 bg-brand-50/60 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Keamanan akun</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Password disimpan dengan hashing bcrypt. Gunakan password yang kuat
                dan jangan bagikan kredensial Anda kepada siapa pun.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              title="Informasi Profil"
              description="Perubahan akan langsung tersimpan pada database."
              icon={UserRound}
            />
            <CardBody>
              <form onSubmit={submitProfile} className="space-y-4" noValidate>
                <Input
                  label="Nama lengkap"
                  value={form.nama}
                  onChange={setField('nama')}
                  error={errors.nama}
                  required
                  placeholder="Nama lengkap"
                />
                <Input
                  label="Email"
                  value={user?.email || ''}
                  disabled
                  hint="Email digunakan untuk login dan tidak dapat diubah dari halaman ini."
                />

                {role === 'mahasiswa' && (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="NIM"
                        value={form.nim}
                        onChange={setField('nim')}
                        error={errors.nim}
                        required
                      />
                      <Input
                        label="Program Studi"
                        value={form.program_studi}
                        onChange={setField('program_studi')}
                        error={errors.program_studi}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="Fakultas"
                        value={form.fakultas}
                        onChange={setField('fakultas')}
                        error={errors.fakultas}
                      />
                      <Input
                        label="Semester"
                        type="number"
                        min="1"
                        max="14"
                        value={form.semester}
                        onChange={setField('semester')}
                        error={errors.semester}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="IPK"
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        value={form.ipk}
                        onChange={setField('ipk')}
                        error={errors.ipk}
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
                    />
                  </>
                )}

                {role === 'dosen' && (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="NIDN"
                        value={form.nidn}
                        onChange={setField('nidn')}
                        error={errors.nidn}
                        required
                      />
                      <Input
                        label="Program Studi"
                        value={form.program_studi}
                        onChange={setField('program_studi')}
                        error={errors.program_studi}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="Jabatan Fungsional"
                        value={form.jabatan_fungsional}
                        onChange={setField('jabatan_fungsional')}
                        error={errors.jabatan_fungsional}
                        placeholder="Lektor, Asisten Ahli, ..."
                      />
                      <Input
                        label="Nomor HP"
                        value={form.no_hp}
                        onChange={setField('no_hp')}
                        error={errors.no_hp}
                      />
                    </div>
                  </>
                )}

                <div className="flex justify-end border-t border-slate-200 pt-4">
                  <Button type="submit" icon={Save} loading={saving}>
                    Simpan Perubahan
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Ubah Password"
              description="Gunakan minimal 8 karakter yang menggabungkan huruf dan angka."
              icon={KeyRound}
            />
            <CardBody>
              <form onSubmit={submitPassword} className="space-y-4" noValidate>
                <Input
                  label="Password saat ini"
                  type="password"
                  value={passwordForm.password_lama}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      password_lama: event.target.value,
                    }))
                  }
                  error={passwordErrors.password_lama}
                  required
                  autoComplete="current-password"
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Password baru"
                    type="password"
                    value={passwordForm.password_baru}
                    onChange={(event) =>
                      setPasswordForm((current) => ({
                        ...current,
                        password_baru: event.target.value,
                      }))
                    }
                    error={passwordErrors.password_baru}
                    required
                    autoComplete="new-password"
                  />
                  <Input
                    label="Konfirmasi password baru"
                    type="password"
                    value={passwordForm.konfirmasi}
                    onChange={(event) =>
                      setPasswordForm((current) => ({
                        ...current,
                        konfirmasi: event.target.value,
                      }))
                    }
                    error={passwordErrors.konfirmasi}
                    required
                    autoComplete="new-password"
                  />
                </div>
                <div className="flex justify-end border-t border-slate-200 pt-4">
                  <Button
                    type="submit"
                    variant="secondary"
                    icon={CheckCircle2}
                    loading={changingPassword}
                  >
                    Ubah Password
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-slate-500">{label}</span>
      <span className="max-w-[60%] truncate font-semibold text-slate-800">{value}</span>
    </div>
  )
}
