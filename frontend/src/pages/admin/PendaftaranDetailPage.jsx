import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Megaphone,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  UserRound,
  XCircle,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import { downloadDokumen } from '../../services/fileService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Button, { buttonClasses } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Input, Select, Textarea } from '../../components/ui/Input'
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
  STATUS_META,
  toDateTimeInput,
} from '../../utils/format'

const STATUS_OPTIONS = Object.entries(STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}))

export default function PendaftaranDetailPage() {
  const { id } = useParams()
  const toast = useToast()
  const { data, loading, error, reload } = useApi(
    () => adminService.detailPendaftaran(id),
    [id],
  )
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [verifyForm, setVerifyForm] = useState({ status: 'lolos_administrasi', catatan: '' })
  const [verifyErrors, setVerifyErrors] = useState({})
  const [savingVerify, setSavingVerify] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const [statusForm, setStatusForm] = useState({ status: '', catatan: '' })
  const [statusErrors, setStatusErrors] = useState({})
  const [savingStatus, setSavingStatus] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [scheduleForm, setScheduleForm] = useState({
    tahap: 'Wawancara',
    jadwal: '',
    tempat: '',
    catatan: '',
    status: 'dijadwalkan',
  })
  const [scheduleErrors, setScheduleErrors] = useState({})
  const [savingSchedule, setSavingSchedule] = useState(false)
  const [pendingDeleteSchedule, setPendingDeleteSchedule] = useState(false)
  const [deletingSchedule, setDeletingSchedule] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)

  if (loading) return <PageLoader label="Memuat detail pendaftaran..." />
  if (error) {
    return (
      <div>
        <PageHeader
          title="Detail Pendaftaran"
          breadcrumb={[
            { label: 'Dashboard', to: '/admin' },
            { label: 'Pendaftaran', to: '/admin/pendaftaran' },
            { label: 'Detail' },
          ]}
        />
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    )
  }

  const pendaftaran = data || {}
  const mahasiswa = pendaftaran.mahasiswa || {}
  const persyaratan = pendaftaran.persyaratan || []
  const penilaian = pendaftaran.penilaian || []
  const riwayat = pendaftaran.riwayat || []
  const seleksi = pendaftaran.seleksi
  const pengumuman = pendaftaran.pengumuman

  const openVerify = () => {
    setVerifyForm({ status: 'lolos_administrasi', catatan: '' })
    setVerifyErrors({})
    setVerifyOpen(true)
  }

  const submitVerify = async (event) => {
    event.preventDefault()
    setSavingVerify(true)
    setVerifyErrors({})
    try {
      await adminService.verifikasi(pendaftaran.id, verifyForm)
      toast.success('Verifikasi berkas berhasil disimpan.')
      setVerifyOpen(false)
      reload({ silent: true })
    } catch (err) {
      const parsed = extractFieldErrors(err)
      setVerifyErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSavingVerify(false)
    }
  }

  const openStatus = () => {
    setStatusForm({ status: pendaftaran.status || '', catatan: pendaftaran.catatan_admin || '' })
    setStatusErrors({})
    setStatusOpen(true)
  }

  const submitStatus = async (event) => {
    event.preventDefault()
    if (!statusForm.status) {
      setStatusErrors({ status: 'Status wajib dipilih.' })
      return
    }
    setSavingStatus(true)
    setStatusErrors({})
    try {
      await adminService.ubahStatus(pendaftaran.id, statusForm)
      toast.success('Status pendaftaran berhasil diperbarui.')
      setStatusOpen(false)
      reload({ silent: true })
    } catch (err) {
      const parsed = extractFieldErrors(err)
      setStatusErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSavingStatus(false)
    }
  }

  const openSchedule = () => {
    setScheduleForm({
      tahap: seleksi?.tahap || 'Wawancara',
      jadwal: seleksi ? toDateTimeInput(seleksi.jadwal) : '',
      tempat: seleksi?.tempat || '',
      catatan: seleksi?.catatan || '',
      status: seleksi?.status || 'dijadwalkan',
    })
    setScheduleErrors({})
    setScheduleOpen(true)
  }

  const submitSchedule = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!scheduleForm.tahap.trim()) nextErrors.tahap = 'Tahap seleksi wajib diisi.'
    if (!scheduleForm.jadwal) nextErrors.jadwal = 'Jadwal seleksi wajib diisi.'
    if (Object.keys(nextErrors).length) {
      setScheduleErrors(nextErrors)
      return
    }
    setSavingSchedule(true)
    setScheduleErrors({})
    try {
      if (seleksi) {
        await adminService.updateSeleksi(seleksi.id, scheduleForm)
        toast.success('Jadwal seleksi berhasil diperbarui.')
      } else {
        await adminService.createSeleksi({
          pendaftaran_id: pendaftaran.id,
          tahap: scheduleForm.tahap,
          jadwal: scheduleForm.jadwal,
          tempat: scheduleForm.tempat,
          catatan: scheduleForm.catatan,
        })
        toast.success('Jadwal seleksi berhasil dibuat.')
      }
      setScheduleOpen(false)
      reload({ silent: true })
    } catch (err) {
      const parsed = extractFieldErrors(err)
      setScheduleErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSavingSchedule(false)
    }
  }

  const deleteSchedule = async () => {
    setDeletingSchedule(true)
    try {
      await adminService.deleteSeleksi(seleksi.id)
      toast.success('Jadwal seleksi berhasil dihapus.')
      setPendingDeleteSchedule(false)
      reload({ silent: true })
    } catch (err) {
      toast.error(extractFieldErrors(err).message)
    } finally {
      setDeletingSchedule(false)
    }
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

  const canVerify = ['menunggu_verifikasi', 'berkas_tidak_lengkap'].includes(pendaftaran.status)

  return (
    <div>
      <PageHeader
        title="Detail Pendaftaran"
        description={`${mahasiswa.nama || '-'} • ${pendaftaran.lowongan?.judul || '-'}`}
        breadcrumb={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Pendaftaran', to: '/admin/pendaftaran' },
          { label: 'Detail' },
        ]}
        actions={
          <>
            <Link to="/admin/pendaftaran" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Link>
            {canVerify && (
              <Button size="sm" icon={ShieldCheck} onClick={openVerify}>
                Verifikasi Berkas
              </Button>
            )}
            <Button size="sm" variant="secondary" icon={Pencil} onClick={openStatus}>
              Ubah Status
            </Button>
            <StatusBadge status={pendaftaran.status} />
          </>
        }
      />

      {pendaftaran.catatan_admin && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-semibold text-amber-900">Catatan admin terakhir</p>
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
              title="Data Mahasiswa"
              description="Informasi profil dan akademik pendaftar."
              icon={UserRound}
            />
            <CardBody>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Info label="Nama Lengkap" value={mahasiswa.nama} />
                  <div className="mt-4">
                    <Info label="NIM" value={mahasiswa.nim} />
                  </div>
                  <div className="mt-4">
                    <Info label="Program Studi" value={mahasiswa.program_studi} />
                  </div>
                  <div className="mt-4">
                    <Info label="Fakultas" value={mahasiswa.fakultas || '-'} />
                  </div>
                </div>
                <div>
                  <Info label="Semester" value={mahasiswa.semester} />
                  <div className="mt-4">
                    <Info label="IPK" value={formatScore(mahasiswa.ipk)} />
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                    <Mail className="h-4 w-4 text-slate-400" />
                    {mahasiswa.email || '-'}
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="h-4 w-4 text-slate-400" />
                    {mahasiswa.no_hp || '-'}
                  </div>
                  <div className="mt-2 flex items-start gap-2 text-sm text-slate-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    {mahasiswa.alamat || '-'}
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Berkas Persyaratan"
              description="Periksa keabsahan dokumen sebelum meloloskan administrasi."
              icon={FileText}
              action={
                <Badge tone={pendaftaran.dokumen_lengkap ? 'success' : 'warning'} dot>
                  {pendaftaran.dokumen_lengkap ? 'Lengkap' : 'Belum lengkap'}
                </Badge>
              }
            />
            {persyaratan.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="Tidak ada persyaratan"
                description="Lowongan ini tidak menetapkan persyaratan dokumen."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {persyaratan.map((item) => {
                  const dokumen = item.dokumen
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-800">{item.nama}</p>
                          <Badge tone={item.wajib ? 'danger' : 'neutral'}>
                            {item.wajib ? 'Wajib' : 'Opsional'}
                          </Badge>
                          {dokumen ? (
                            <Badge tone="success">Terunggah</Badge>
                          ) : (
                            <Badge tone="warning">Belum ada</Badge>
                          )}
                        </div>
                        {dokumen ? (
                          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                            <span className="max-w-[18rem] truncate font-medium text-slate-700">
                              {dokumen.nama_asli}
                            </span>
                            <span>• {formatFileSize(dokumen.file_size)}</span>
                            <span>• {formatDate(dokumen.uploaded_at, { short: true })}</span>
                          </p>
                        ) : (
                          <p className="mt-1.5 text-xs text-slate-500">
                            Mahasiswa belum mengunggah dokumen ini.
                          </p>
                        )}
                      </div>
                      {dokumen && (
                        <Button
                          size="xs"
                          variant="secondary"
                          icon={Download}
                          loading={downloadingId === dokumen.id}
                          onClick={() => handleDownload(dokumen)}
                        >
                          Unduh
                        </Button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Penilaian Dosen"
              description="Nilai dari seluruh dosen penilai pada lowongan ini."
              icon={GraduationCap}
            />
            <CardBody>
              {penilaian.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada penilaian dosen.</p>
              ) : (
                <div className="space-y-4">
                  {penilaian.map((nilai) => (
                    <div key={nilai.id} className="rounded-md border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {nilai.dosen_nama || 'Dosen Penilai'}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge tone="brand">Rata-rata {formatScore(nilai.rata_rata)}</Badge>
                          <Badge
                            tone={
                              nilai.rekomendasi === 'direkomendasikan'
                                ? 'success'
                                : nilai.rekomendasi === 'tidak_direkomendasikan'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {nilai.rekomendasi === 'direkomendasikan'
                              ? 'Direkomendasikan'
                              : nilai.rekomendasi === 'tidak_direkomendasikan'
                                ? 'Tidak Direkomendasikan'
                                : 'Dipertimbangkan'}
                          </Badge>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <Score label="Akademik" value={nilai.nilai_akademik} />
                        <Score label="Komunikasi" value={nilai.nilai_komunikasi} />
                        <Score label="Teknis" value={nilai.nilai_teknis} />
                        <Score label="Sikap" value={nilai.nilai_sikap} />
                      </div>
                      {nilai.catatan && (
                        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                          {nilai.catatan}
                        </p>
                      )}
                    </div>
                  ))}
                  {pendaftaran.rata_rata_nilai != null && (
                    <div className="flex items-center justify-between rounded-md bg-brand-50 px-4 py-3">
                      <span className="text-sm font-semibold text-brand-800">
                        Rata-rata seluruh penilaian
                      </span>
                      <span className="text-lg font-semibold text-brand-700">
                        {formatScore(pendaftaran.rata_rata_nilai)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Riwayat Status" icon={Clock3} />
            <CardBody>
              {riwayat.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada riwayat status.</p>
              ) : (
                <ol className="relative space-y-4 border-l border-slate-200 pl-5">
                  {riwayat.map((item, index) => (
                    <li key={item.id} className="relative">
                      <span
                        className={cn(
                          'absolute -left-[1.6rem] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white',
                          index === riwayat.length - 1 ? 'bg-brand-500' : 'bg-slate-300',
                        )}
                      />
                      <p className="text-sm font-semibold text-slate-800">
                        {item.status_baru_label}
                      </p>
                      {item.keterangan && (
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                          {item.keterangan}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(item.created_at)} • {item.changed_by || 'Sistem'}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Ringkasan Pendaftaran" icon={FileText} />
            <CardBody className="space-y-4">
              <Row label="Lowongan">
                <span className="text-right text-sm font-semibold text-slate-800">
                  {pendaftaran.lowongan?.judul}
                </span>
              </Row>
              <Row label="Kode">
                <span className="text-sm font-semibold text-slate-800">
                  {pendaftaran.lowongan?.kode_lowongan}
                </span>
              </Row>
              <Row label="Tanggal daftar">
                <span className="text-sm font-semibold text-slate-800">
                  {formatDateTime(pendaftaran.tanggal_daftar)}
                </span>
              </Row>
              <Row label="Status">
                <StatusBadge status={pendaftaran.status} />
              </Row>
              <Row label="Kelengkapan berkas">
                <Badge tone={pendaftaran.dokumen_lengkap ? 'success' : 'warning'} dot>
                  {pendaftaran.dokumen_lengkap ? 'Lengkap' : 'Belum lengkap'}
                </Badge>
              </Row>
              <Row label="Diverifikasi">
                <span className="text-sm font-semibold text-slate-800">
                  {pendaftaran.verified_at
                    ? formatDate(pendaftaran.verified_at, { short: true })
                    : 'Belum'}
                </span>
              </Row>
              <Row label="Rata-rata nilai">
                <span className="text-sm font-semibold text-slate-800">
                  {formatScore(pendaftaran.rata_rata_nilai)}
                </span>
              </Row>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Jadwal Seleksi"
              icon={CalendarDays}
              action={
                <Button size="xs" variant="outline" icon={seleksi ? Pencil : CalendarDays} onClick={openSchedule}>
                  {seleksi ? 'Ubah' : 'Atur'}
                </Button>
              }
            />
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
                    <CalendarDays className="h-4 w-4 text-slate-400" />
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
                  <Button
                    size="xs"
                    variant="ghost"
                    icon={Trash2}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => setPendingDeleteSchedule(true)}
                  >
                    Hapus jadwal
                  </Button>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-slate-500">
                    Jadwal seleksi belum ditetapkan. Atur jadwal setelah pendaftar lolos
                    verifikasi administrasi.
                  </p>
                  <Button size="sm" className="mt-3" icon={CalendarDays} onClick={openSchedule}>
                    Atur Jadwal
                  </Button>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Pengumuman" icon={Megaphone} />
            <CardBody>
              {pengumuman ? (
                <div>
                  <p className="text-sm font-semibold text-slate-800">{pengumuman.judul}</p>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {pengumuman.isi}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">
                    Dipublikasikan {formatDateTime(pengumuman.published_at)}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Belum ada pengumuman hasil seleksi yang dipublikasikan untuk lowongan ini.
                  Status akhir mahasiswa akan ditampilkan sebagai "Dalam Proses Seleksi"
                  sampai pengumuman dipublikasikan.
                </p>
              )}
              <Link
                to="/admin/pengumuman"
                className={buttonClasses({ size: 'sm', variant: 'secondary', className: 'mt-4 w-full' })}
              >
                Kelola Pengumuman
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        title="Verifikasi Berkas Pendaftaran"
        description="Tentukan hasil verifikasi administrasi berdasarkan kelengkapan dokumen."
        footer={
          <>
            <Button variant="secondary" onClick={() => setVerifyOpen(false)} disabled={savingVerify}>
              Batal
            </Button>
            <Button onClick={submitVerify} loading={savingVerify}>
              Simpan Verifikasi
            </Button>
          </>
        }
      >
        <form onSubmit={submitVerify} className="space-y-4" noValidate>
          <div
            className={cn(
              'flex items-start gap-3 rounded-md border p-3 text-sm',
              pendaftaran.dokumen_lengkap
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-800',
            )}
          >
            {pendaftaran.dokumen_lengkap ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <p>
              {pendaftaran.dokumen_lengkap
                ? 'Seluruh berkas wajib sudah lengkap. Pendaftar dapat diloloskan administrasi.'
                : 'Masih ada berkas wajib yang belum lengkap. Pilih "Berkas Tidak Lengkap" dan berikan catatan.'}
            </p>
          </div>
          <Select
            label="Hasil verifikasi"
            value={verifyForm.status}
            onChange={(event) =>
              setVerifyForm((current) => ({ ...current, status: event.target.value }))
            }
            error={verifyErrors.status}
            options={[
              { value: 'lolos_administrasi', label: 'Lolos Administrasi' },
              { value: 'berkas_tidak_lengkap', label: 'Berkas Tidak Lengkap' },
            ]}
            required
          />
          <Textarea
            label="Catatan untuk mahasiswa"
            rows={3}
            value={verifyForm.catatan}
            onChange={(event) =>
              setVerifyForm((current) => ({ ...current, catatan: event.target.value }))
            }
            error={verifyErrors.catatan}
            placeholder="Contoh: Transkrip nilai belum diunggah, silakan lengkapi."
          />
        </form>
      </Modal>

      <Modal
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        title="Ubah Status Pendaftaran"
        description="Perubahan status akan tercatat pada riwayat dan dikirim sebagai notifikasi."
        footer={
          <>
            <Button variant="secondary" onClick={() => setStatusOpen(false)} disabled={savingStatus}>
              Batal
            </Button>
            <Button onClick={submitStatus} loading={savingStatus}>
              Simpan Status
            </Button>
          </>
        }
      >
        <form onSubmit={submitStatus} className="space-y-4" noValidate>
          <Select
            label="Status baru"
            value={statusForm.status}
            onChange={(event) =>
              setStatusForm((current) => ({ ...current, status: event.target.value }))
            }
            error={statusErrors.status}
            options={STATUS_OPTIONS}
            placeholder="Pilih status"
            required
          />
          <Textarea
            label="Catatan"
            rows={3}
            value={statusForm.catatan}
            onChange={(event) =>
              setStatusForm((current) => ({ ...current, catatan: event.target.value }))
            }
            error={statusErrors.catatan}
            placeholder="Alasan atau keterangan perubahan status"
          />
          {['lulus', 'tidak_lulus'].includes(statusForm.status) && (
            <div className="flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              Status akhir tidak akan terlihat oleh mahasiswa sebelum pengumuman hasil
              seleksi dipublikasikan.
            </div>
          )}
        </form>
      </Modal>

      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title={seleksi ? 'Ubah Jadwal Seleksi' : 'Atur Jadwal Seleksi'}
        description="Tentukan waktu dan tempat seleksi. Mahasiswa akan menerima notifikasi."
        footer={
          <>
            <Button variant="secondary" onClick={() => setScheduleOpen(false)} disabled={savingSchedule}>
              Batal
            </Button>
            <Button onClick={submitSchedule} loading={savingSchedule}>
              Simpan Jadwal
            </Button>
          </>
        }
      >
        <form onSubmit={submitSchedule} className="space-y-4" noValidate>
          <Input
            label="Tahap seleksi"
            value={scheduleForm.tahap}
            onChange={(event) =>
              setScheduleForm((current) => ({ ...current, tahap: event.target.value }))
            }
            error={scheduleErrors.tahap}
            placeholder="Wawancara, Tes Teknis, ..."
            required
          />
          <Input
            label="Jadwal"
            type="datetime-local"
            value={scheduleForm.jadwal}
            onChange={(event) =>
              setScheduleForm((current) => ({ ...current, jadwal: event.target.value }))
            }
            error={scheduleErrors.jadwal}
            required
          />
          <Input
            label="Tempat"
            value={scheduleForm.tempat}
            onChange={(event) =>
              setScheduleForm((current) => ({ ...current, tempat: event.target.value }))
            }
            error={scheduleErrors.tempat}
            placeholder="Ruang Rapat Fakultas, Lab Komputer, ..."
          />
          <Textarea
            label="Catatan"
            rows={2}
            value={scheduleForm.catatan}
            onChange={(event) =>
              setScheduleForm((current) => ({ ...current, catatan: event.target.value }))
            }
            error={scheduleErrors.catatan}
          />
          {seleksi && (
            <Select
              label="Status seleksi"
              value={scheduleForm.status}
              onChange={(event) =>
                setScheduleForm((current) => ({ ...current, status: event.target.value }))
              }
              options={[
                { value: 'dijadwalkan', label: 'Dijadwalkan' },
                { value: 'selesai', label: 'Selesai' },
                { value: 'dibatalkan', label: 'Dibatalkan' },
              ]}
            />
          )}
        </form>
      </Modal>

      <ConfirmDialog
        open={pendingDeleteSchedule}
        onClose={() => setPendingDeleteSchedule(false)}
        onConfirm={deleteSchedule}
        title="Hapus jadwal seleksi"
        description="Jadwal seleksi akan dihapus dan mahasiswa akan kehilangan informasi jadwal. Lanjutkan?"
        confirmLabel="Hapus jadwal"
        loading={deletingSchedule}
      />
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value ?? '-'}</p>
    </div>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-slate-500">{label}</span>
      {children}
    </div>
  )
}

function Score({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2 text-center">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 text-base font-semibold text-slate-800">{formatScore(value)}</p>
    </div>
  )
}
