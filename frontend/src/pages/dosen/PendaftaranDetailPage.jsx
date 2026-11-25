import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Download,
  FileText,
  GraduationCap,
  MapPin,
  Save,
  UserRound,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { dosenService } from '../../services/dosenService'
import { downloadDokumen } from '../../services/fileService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { Input, Select, Textarea } from '../../components/ui/Input'
import Badge, { RekomendasiBadge, StatusBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import {
  cn,
  extractFieldErrors,
  formatDate,
  formatDateTime,
  formatFileSize,
  formatScore,
} from '../../utils/format'

const emptyForm = {
  nilai_akademik: '',
  nilai_komunikasi: '',
  nilai_teknis: '',
  nilai_sikap: '',
  rekomendasi: 'dipertimbangkan',
  catatan: '',
}

const SCORE_FIELDS = [
  { key: 'nilai_akademik', label: 'Nilai Akademik', hint: 'Pemahaman teori dan capaian akademik' },
  { key: 'nilai_komunikasi', label: 'Nilai Komunikasi', hint: 'Kejelasan penyampaian dan interaksi' },
  { key: 'nilai_teknis', label: 'Nilai Teknis', hint: 'Kemampuan praktik dan penguasaan materi' },
  { key: 'nilai_sikap', label: 'Nilai Sikap', hint: 'Tanggung jawab, disiplin, dan kerja sama' },
]

export default function DosenPendaftaranDetailPage() {
  const { id } = useParams()
  const toast = useToast()
  const { data, loading, error, reload } = useApi(
    () => dosenService.detailPendaftaran(id),
    [id],
  )
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)

  useEffect(() => {
    if (!data) return
    const nilai = data.penilaian_saya
    if (nilai) {
      setForm({
        nilai_akademik: nilai.nilai_akademik ?? '',
        nilai_komunikasi: nilai.nilai_komunikasi ?? '',
        nilai_teknis: nilai.nilai_teknis ?? '',
        nilai_sikap: nilai.nilai_sikap ?? '',
        rekomendasi: nilai.rekomendasi || 'dipertimbangkan',
        catatan: nilai.catatan || '',
      })
    } else {
      setForm(emptyForm)
    }
    setErrors({})
  }, [data])

  const setField = (field) => (event) => {
    const value = event.target.value
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleDownload = async (dokumen) => {
    setDownloadingId(dokumen.id)
    try {
      await downloadDokumen(dokumen)
    } catch {
      toast.error('Gagal mengunduh dokumen.')
    } finally {
      setDownloadingId(null)
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!data?.boleh_menilai) {
      toast.warning('Pendaftar ini belum dapat dinilai pada status saat ini.')
      return
    }
    const nextErrors = {}
    SCORE_FIELDS.forEach(({ key, label }) => {
      if (form[key] === '' || form[key] === null) {
        nextErrors[key] = `${label} wajib diisi.`
        return
      }
      const angka = Number(form[key])
      if (Number.isNaN(angka) || angka < 0 || angka > 100) {
        nextErrors[key] = `${label} harus berupa angka 0 sampai 100.`
      }
    })
    if (!form.rekomendasi) nextErrors.rekomendasi = 'Rekomendasi wajib dipilih.'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      toast.error('Periksa kembali nilai yang Anda isi.')
      return
    }

    const payload = {
      nilai_akademik: Number(form.nilai_akademik),
      nilai_komunikasi: Number(form.nilai_komunikasi),
      nilai_teknis: Number(form.nilai_teknis),
      nilai_sikap: Number(form.nilai_sikap),
      rekomendasi: form.rekomendasi,
      catatan: form.catatan,
    }

    setSaving(true)
    setErrors({})
    try {
      if (data.penilaian_saya) {
        await dosenService.updatePenilaian(data.penilaian_saya.id, payload)
        toast.success('Penilaian berhasil diperbarui.')
      } else {
        await dosenService.createPenilaian({ ...payload, pendaftaran_id: Number(id) })
        toast.success('Penilaian berhasil disimpan.')
      }
      await reload({ silent: true })
    } catch (err) {
      const parsed = extractFieldErrors(err)
      setErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader label="Memuat data pendaftar..." />
  if (error) {
    return (
      <div>
        <PageHeader
          title="Detail Pendaftar"
          breadcrumb={[
            { label: 'Dashboard', to: '/dosen' },
            { label: 'Tugas Seleksi', to: '/dosen/tugas' },
            { label: 'Detail' },
          ]}
        />
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    )
  }

  const pendaftaran = data || {}
  const mahasiswa = pendaftaran.mahasiswa || {}
  const lowongan = pendaftaran.lowongan || {}
  const persyaratan = pendaftaran.persyaratan || []
  const seleksi = pendaftaran.seleksi
  const penilaian = pendaftaran.penilaian || []
  const penilaianSaya = pendaftaran.penilaian_saya
  const bolehMenilai = Boolean(pendaftaran.boleh_menilai)
  const rataRataForm =
    SCORE_FIELDS.every(({ key }) => form[key] !== '' && !Number.isNaN(Number(form[key])))
      ? (
          SCORE_FIELDS.reduce((sum, { key }) => sum + Number(form[key]), 0) /
          SCORE_FIELDS.length
        ).toFixed(2)
      : null

  return (
    <div>
      <PageHeader
        title="Detail Pendaftar"
        description={`${mahasiswa.nama || 'Mahasiswa'} • ${lowongan.judul || 'Lowongan'}`}
        breadcrumb={[
          { label: 'Dashboard', to: '/dosen' },
          { label: 'Tugas Seleksi', to: '/dosen/tugas' },
          { label: 'Detail Pendaftar' },
        ]}
        actions={
          <>
            <Link
              to={
                pendaftaran.lowongan_id
                  ? `/dosen/lowongan/${pendaftaran.lowongan_id}`
                  : '/dosen/tugas'
              }
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Link>
            <StatusBadge status={pendaftaran.status} />
          </>
        }
      />

      {pendaftaran.catatan_admin && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-semibold text-amber-900">Catatan admin</p>
            <p className="mt-1 text-sm leading-relaxed text-amber-800">
              {pendaftaran.catatan_admin}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              title="Profil Mahasiswa"
              description="Data akademik pendaftar yang dapat menjadi pertimbangan penilaian."
              icon={UserRound}
            />
            <CardBody>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem label="Nama Lengkap" value={mahasiswa.nama} />
                <InfoItem label="NIM" value={mahasiswa.nim} />
                <InfoItem label="Program Studi" value={mahasiswa.program_studi} />
                <InfoItem label="Fakultas" value={mahasiswa.fakultas} />
                <InfoItem label="Semester" value={mahasiswa.semester} />
                <InfoItem
                  label="IPK"
                  value={mahasiswa.ipk != null ? formatScore(mahasiswa.ipk) : '-'}
                />
                <InfoItem label="Email" value={mahasiswa.email} />
                <InfoItem label="No. HP" value={mahasiswa.no_hp} />
                <InfoItem
                  label="Tanggal Mendaftar"
                  value={formatDateTime(pendaftaran.tanggal_daftar)}
                  className="sm:col-span-2"
                />
                {mahasiswa.alamat && (
                  <InfoItem
                    label="Alamat"
                    value={mahasiswa.alamat}
                    className="sm:col-span-2"
                  />
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Dokumen Pendaftaran"
              description="Berkas persyaratan yang diunggah oleh pendaftar."
              icon={FileText}
              action={
                <Badge tone={pendaftaran.dokumen_lengkap ? 'success' : 'warning'} dot>
                  {pendaftaran.dokumen_lengkap ? 'Berkas lengkap' : 'Belum lengkap'}
                </Badge>
              }
            />
            {persyaratan.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="Tidak ada persyaratan dokumen"
                description="Lowongan ini tidak menetapkan persyaratan dokumen khusus."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {persyaratan.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800">{item.nama}</p>
                        {item.wajib ? (
                          <Badge tone="danger">Wajib</Badge>
                        ) : (
                          <Badge tone="neutral">Opsional</Badge>
                        )}
                      </div>
                      {item.deskripsi && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {item.deskripsi}
                        </p>
                      )}
                      {item.dokumen ? (
                        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          <FileText className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="max-w-[16rem] truncate font-medium text-slate-700">
                            {item.dokumen.nama_asli}
                          </span>
                          <span>• {formatFileSize(item.dokumen.file_size)}</span>
                          <span>
                            • {formatDate(item.dokumen.uploaded_at, { short: true })}
                          </span>
                        </p>
                      ) : (
                        <p className="mt-2 text-xs font-medium text-amber-600">
                          Belum ada dokumen diunggah.
                        </p>
                      )}
                    </div>
                    {item.dokumen && (
                      <Button
                        size="xs"
                        variant="secondary"
                        icon={Download}
                        loading={downloadingId === item.dokumen.id}
                        onClick={() => handleDownload(item.dokumen)}
                      >
                        Unduh
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Penilaian Dosen"
              description="Rekap penilaian dari seluruh dosen penilai pada lowongan ini."
              icon={ClipboardCheck}
            />
            <CardBody>
              {penilaian.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada dosen yang memberikan penilaian untuk pendaftar ini.
                </p>
              ) : (
                <div className="space-y-3">
                  {penilaian.map((nilai) => {
                    const milikSaya = nilai.id === penilaianSaya?.id
                    return (
                      <div
                        key={nilai.id}
                        className={cn(
                          'rounded-md border p-4',
                          milikSaya
                            ? 'border-brand-200 bg-brand-50/40'
                            : 'border-slate-200',
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-800">
                            {nilai.dosen_nama || 'Dosen Penilai'}
                            {milikSaya && (
                              <span className="ml-2 text-xs font-medium text-brand-600">
                                (Anda)
                              </span>
                            )}
                          </p>
                          <div className="flex items-center gap-2">
                            <RekomendasiBadge value={nilai.rekomendasi} />
                            <Badge tone="brand">
                              Rata-rata {formatScore(nilai.rata_rata)}
                            </Badge>
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          <ScoreItem label="Akademik" value={nilai.nilai_akademik} />
                          <ScoreItem label="Komunikasi" value={nilai.nilai_komunikasi} />
                          <ScoreItem label="Teknis" value={nilai.nilai_teknis} />
                          <ScoreItem label="Sikap" value={nilai.nilai_sikap} />
                        </div>
                        {nilai.catatan && (
                          <p className="mt-3 rounded-lg bg-white/70 px-3 py-2 text-xs leading-relaxed text-slate-600">
                            {nilai.catatan}
                          </p>
                        )}
                      </div>
                    )
                  })}
                  {pendaftaran.rata_rata_nilai != null && (
                    <div className="flex items-center justify-between rounded-md bg-slate-100 px-4 py-3">
                      <span className="text-sm font-semibold text-slate-700">
                        Rata-rata seluruh penilaian
                      </span>
                      <span className="text-lg font-semibold text-slate-900">
                        {formatScore(pendaftaran.rata_rata_nilai)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title={penilaianSaya ? 'Ubah Penilaian' : 'Form Penilaian'}
              description={
                bolehMenilai
                  ? 'Berikan nilai 0 — 100 pada setiap aspek penilaian.'
                  : 'Pendaftar belum dapat dinilai pada status saat ini.'
              }
              icon={ClipboardCheck}
              action={
                penilaianSaya ? (
                  <Badge tone="success" dot>
                    Sudah dinilai
                  </Badge>
                ) : (
                  <Badge tone="warning" dot>
                    Belum dinilai
                  </Badge>
                )
              }
            />
            <CardBody>
              {!bolehMenilai ? (
                <div className="flex items-start gap-3 rounded-md bg-amber-50 px-4 py-3">
                  <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600" />
                  <p className="text-xs leading-relaxed text-amber-800">
                    Penilaian hanya dapat dilakukan setelah pendaftar lolos verifikasi
                    administrasi oleh admin. Status saat ini:{' '}
                    <span className="font-semibold">{pendaftaran.status_label}</span>.
                  </p>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4" noValidate>
                  {SCORE_FIELDS.map((field) => (
                    <Input
                      key={field.key}
                      label={field.label}
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      inputMode="decimal"
                      value={form[field.key]}
                      onChange={setField(field.key)}
                      error={errors[field.key]}
                      hint={field.hint}
                      placeholder="0 — 100"
                      required
                    />
                  ))}

                  <div className="rounded-md bg-slate-50 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Rata-rata sementara
                      </span>
                      <span className="text-lg font-semibold text-brand-700">
                        {rataRataForm ?? '—'}
                      </span>
                    </div>
                  </div>

                  <Select
                    label="Rekomendasi"
                    value={form.rekomendasi}
                    onChange={setField('rekomendasi')}
                    error={errors.rekomendasi}
                    required
                    options={[
                      { value: 'direkomendasikan', label: 'Direkomendasikan' },
                      { value: 'dipertimbangkan', label: 'Dipertimbangkan' },
                      { value: 'tidak_direkomendasikan', label: 'Tidak Direkomendasikan' },
                    ]}
                  />

                  <Textarea
                    label="Catatan Penilaian"
                    rows={4}
                    value={form.catatan}
                    onChange={setField('catatan')}
                    error={errors.catatan}
                    placeholder="Umpan balik atau pertimbangan tambahan untuk pendaftar ini"
                    hint="Opsional, maksimal 1000 karakter."
                  />

                  <Button
                    type="submit"
                    icon={Save}
                    loading={saving}
                    className="w-full"
                  >
                    {penilaianSaya ? 'Perbarui Penilaian' : 'Simpan Penilaian'}
                  </Button>
                </form>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Lowongan" icon={GraduationCap} />
            <CardBody className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">{lowongan.judul || '-'}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {lowongan.kode_lowongan || '-'} • {lowongan.program_studi || '-'}
                </p>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Kuota</span>
                <span className="font-semibold text-slate-800">
                  {lowongan.kuota || 0} orang
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Kelengkapan berkas</span>
                <Badge tone={pendaftaran.dokumen_lengkap ? 'success' : 'warning'} dot>
                  {pendaftaran.dokumen_lengkap ? 'Lengkap' : 'Belum lengkap'}
                </Badge>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Jadwal Seleksi" icon={CalendarDays} />
            <CardBody>
              {seleksi ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">{seleksi.tahap}</p>
                    <Badge
                      tone={
                        seleksi.status === 'selesai'
                          ? 'success'
                          : seleksi.status === 'dibatalkan'
                            ? 'danger'
                            : 'brand'
                      }
                      dot
                    >
                      {seleksi.status === 'selesai'
                        ? 'Selesai'
                        : seleksi.status === 'dibatalkan'
                          ? 'Dibatalkan'
                          : 'Dijadwalkan'}
                    </Badge>
                  </div>
                  <p className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock3 className="h-4 w-4 text-slate-400" />
                    {formatDateTime(seleksi.jadwal)}
                  </p>
                  <p className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {seleksi.tempat || 'Tempat belum ditentukan'}
                  </p>
                  {seleksi.catatan && (
                    <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                      {seleksi.catatan}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Jadwal seleksi belum ditetapkan oleh admin.
                </p>
              )}
            </CardBody>
          </Card>

          {penilaianSaya && (
            <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-sm font-semibold text-emerald-900">
                  Anda sudah menilai pendaftar ini
                </p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                  Nilai akhir Anda: {formatScore(penilaianSaya.rata_rata)}. Penilaian masih
                  dapat diperbarui selama pendaftar belum difinalisasi.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function InfoItem({ label, value, className }) {
  return (
    <div className={className}>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value || '-'}</p>
    </div>
  )
}

function ScoreItem({ label, value }) {
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-center ring-1 ring-slate-100">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-0.5 text-base font-semibold text-slate-800">{formatScore(value)}</p>
    </div>
  )
}
