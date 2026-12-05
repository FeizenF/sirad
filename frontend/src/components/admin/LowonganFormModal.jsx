import { useEffect, useState } from 'react'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Input, Select, Textarea } from '../ui/Input'
import { extractFieldErrors, toDateInput } from '../../utils/format'

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'aktif', label: 'Aktif' },
  { value: 'ditutup', label: 'Ditutup' },
]

function emptyForm() {
  return {
    kode_lowongan: '',
    judul: '',
    deskripsi: '',
    program_studi: '',
    kuota: 1,
    periode_mulai: '',
    periode_selesai: '',
    status: 'draft',
  }
}

export default function LowonganFormModal({ open, onClose, lowongan, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    if (lowongan) {
      setForm({
        kode_lowongan: lowongan.kode_lowongan || '',
        judul: lowongan.judul || '',
        deskripsi: lowongan.deskripsi || '',
        program_studi: lowongan.program_studi || '',
        kuota: lowongan.kuota ?? 1,
        periode_mulai: toDateInput(lowongan.periode_mulai),
        periode_selesai: toDateInput(lowongan.periode_selesai),
        status: lowongan.status || 'draft',
      })
    } else {
      setForm(emptyForm())
    }
    setErrors({})
  }, [open, lowongan])

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.judul.trim()) nextErrors.judul = 'Judul wajib diisi.'
    if (form.deskripsi.trim().length < 20) {
      nextErrors.deskripsi = 'Deskripsi minimal 20 karakter.'
    }
    if (!form.program_studi.trim()) nextErrors.program_studi = 'Program studi wajib diisi.'
    if (!form.kuota || Number(form.kuota) < 1) nextErrors.kuota = 'Kuota minimal 1.'
    if (!form.periode_mulai) nextErrors.periode_mulai = 'Periode mulai wajib diisi.'
    if (!form.periode_selesai) nextErrors.periode_selesai = 'Periode selesai wajib diisi.'
    if (
      form.periode_mulai &&
      form.periode_selesai &&
      form.periode_mulai > form.periode_selesai
    ) {
      nextErrors.periode_selesai = 'Periode selesai tidak boleh sebelum periode mulai.'
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    const payload = {
      judul: form.judul.trim(),
      deskripsi: form.deskripsi.trim(),
      program_studi: form.program_studi.trim(),
      kuota: Number(form.kuota),
      periode_mulai: form.periode_mulai,
      periode_selesai: form.periode_selesai,
      status: form.status,
    }
    if (form.kode_lowongan.trim()) payload.kode_lowongan = form.kode_lowongan.trim()

    setSaving(true)
    setErrors({})
    try {
      const res = lowongan
        ? await adminService.updateLowongan(lowongan.id, payload)
        : await adminService.createLowongan(payload)
      toast.success(lowongan ? 'Lowongan berhasil diperbarui.' : 'Lowongan berhasil dibuat.')
      onSaved?.(res.data)
      onClose?.()
    } catch (error) {
      const parsed = extractFieldErrors(error)
      setErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lowongan ? 'Ubah Lowongan' : 'Buat Lowongan Baru'}
      description="Lengkapi informasi lowongan. Lowongan berstatus aktif dan berada dalam periode pendaftaran akan tampil untuk mahasiswa."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button onClick={submit} loading={saving}>
            {lowongan ? 'Simpan Perubahan' : 'Buat Lowongan'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Kode Lowongan"
            value={form.kode_lowongan}
            onChange={setField('kode_lowongan')}
            error={errors.kode_lowongan}
            placeholder="Otomatis jika dikosongkan"
            hint="Contoh: AD-2026-003"
          />
          <Input
            label="Program Studi"
            value={form.program_studi}
            onChange={setField('program_studi')}
            error={errors.program_studi}
            placeholder="Teknik Informatika"
            maxLength={100}
            required
          />
        </div>
        <Input
          label="Judul Lowongan"
          value={form.judul}
          onChange={setField('judul')}
          error={errors.judul}
          placeholder="Asisten Dosen Mata Kuliah Struktur Data"
          maxLength={180}
          required
        />
        <Textarea
          label="Deskripsi"
          value={form.deskripsi}
          onChange={setField('deskripsi')}
          error={errors.deskripsi}
          rows={5}
          placeholder="Jelaskan ruang lingkup pekerjaan, mata kuliah, dan tanggung jawab asisten dosen."
          required
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Kuota"
            type="number"
            min="1"
            max="100"
            value={form.kuota}
            onChange={setField('kuota')}
            error={errors.kuota}
            required
          />
          <Input
            label="Periode Mulai"
            type="date"
            value={form.periode_mulai}
            onChange={setField('periode_mulai')}
            error={errors.periode_mulai}
            required
          />
          <Input
            label="Periode Selesai"
            type="date"
            value={form.periode_selesai}
            onChange={setField('periode_selesai')}
            error={errors.periode_selesai}
            required
          />
        </div>
        <Select
          label="Status"
          value={form.status}
          onChange={setField('status')}
          options={STATUS_OPTIONS}
          hint="Draft tidak terlihat oleh mahasiswa. Lowongan ditutup otomatis setelah periode berakhir."
        />
      </form>
    </Modal>
  )
}
