import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileCheck2,
  FileText,
  GraduationCap,
  MapPin,
  Megaphone,
  Trash2,
  Upload,
  UserRound,
  XCircle,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { mahasiswaService } from '../../services/mahasiswaService'
import { downloadDokumen } from '../../services/fileService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Button, { buttonClasses } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import Badge from '../../components/ui/Badge'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import {
  cn,
  formatDate,
  formatDateTime,
  formatFileSize,
  formatScore,
  getApiError,
} from '../../utils/format'

const MAX_SIZE = 5 * 1024 * 1024
const ALLOWED = ['pdf', 'jpg', 'jpeg', 'png']

export default function PendaftaranDetailPage() {
  const { id } = useParams()
  const toast = useToast()
  const { data, loading, error, reload, setData } = useApi(
    () => mahasiswaService.detailPendaftaran(id),
    [id],
  )
  const fileInputs = useRef({})
  const [uploadingId, setUploadingId] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  if (loading) return <PageLoader label="Memuat detail pendaftaran..." />
  if (error) {
    return (
      <div>
        <PageHeader
          title="Detail Pendaftaran"
          breadcrumb={[
            { label: 'Beranda', to: '/mahasiswa' },
            { label: 'Pendaftaran Saya', to: '/mahasiswa/pendaftaran' },
            { label: 'Detail' },
          ]}
        />
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    )
  }

  const pendaftaran = data || {}
  const lowongan = pendaftaran.lowongan || {}
  const persyaratan = pendaftaran.persyaratan || []
  const riwayat = pendaftaran.riwayat || []
  const penilaian = pendaftaran.penilaian || []
  const seleksi = pendaftaran.seleksi
  const hasilFinal = ['lulus', 'tidak_lulus'].includes(pendaftaran.status)

  const handleFile = async (persyaratanItem, event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ALLOWED.includes(ext)) {
      toast.error('Format file harus PDF, JPG, JPEG, atau PNG.')
      return
    }
    if (file.size > MAX_SIZE) {
      toast.error('Ukuran file melebihi 5 MB.')
      return
    }
    const formData = new FormData()
    formData.append('persyaratan_id', persyaratanItem.id)
    formData.append('file', file)
    setUploadingId(persyaratanItem.id)
    try {
      const res = await mahasiswaService.uploadDokumen(pendaftaran.id, formData)
      const dokumenBaru = res.data?.dokumen
      setData((current) => {
        if (!current) return current
        return {
          ...current,
          status: res.data?.status ?? current.status,
          status_label: res.data?.status_label ?? current.status_label,
          dokumen_lengkap: res.data?.dokumen_lengkap ?? current.dokumen_lengkap,
          dokumen: [
            ...(current.dokumen || []).filter(
              (item) => item.persyaratan_id !== persyaratanItem.id,
            ),
            ...(dokumenBaru ? [dokumenBaru] : []),
          ],
          persyaratan: (current.persyaratan || []).map((item) =>
            item.id === persyaratanItem.id
              ? { ...item, dokumen: dokumenBaru || item.dokumen }
              : item,
          ),
        }
      })
      toast.success('Dokumen berhasil diunggah.')
      reload({ silent: true })
    } catch (err) {
      const parsed = getApiError(err)
      toast.error(parsed.message)
    } finally {
      setUploadingId(null)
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

  const handleDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await mahasiswaService.hapusDokumen(pendingDelete.id)
      toast.success('Dokumen berhasil dihapus.')
      setPendingDelete(null)
      reload({ silent: true })
    } catch (err) {
      toast.error(getApiError(err).message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Detail Pendaftaran"
        description={`${lowongan.judul || 'Lowongan'} • ${lowongan.kode_lowongan || '-'}`}
        breadcrumb={[
          { label: 'Beranda', to: '/mahasiswa' },
          { label: 'Pendaftaran Saya', to: '/mahasiswa/pendaftaran' },
          { label: 'Detail' },
        ]}
        actions={
          <>
            <Link to="/mahasiswa/pendaftaran" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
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
            <p className="text-sm font-semibold text-amber-900">Catatan dari admin</p>
            <p className="mt-1 text-sm leading-relaxed text-amber-800">
              {pendaftaran.catatan_admin}
            </p>
          </div>
        </div>
      )}

      {hasilFinal && pendaftaran.hasil_dipublikasikan && (
        <div
          className={cn(
            'mb-6 flex flex-col gap-3 rounded-lg border p-5 sm:flex-row sm:items-center sm:justify-between',
            pendaftaran.status === 'lulus'
              ? 'border-emerald-200 bg-emerald-50'
              : 'border-red-200 bg-red-50',
          )}
        >
          <div className="flex items-start gap-3">
            {pendaftaran.status === 'lulus' ? (
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-600" />
            )}
            <div>
              <p
                className={cn(
                  'text-base font-semibold',
                  pendaftaran.status === 'lulus' ? 'text-emerald-900' : 'text-red-900',
                )}
              >
                {pendaftaran.status === 'lulus'
                  ? 'Selamat, Anda dinyatakan LULUS'
                  : 'Anda dinyatakan Tidak Lulus'}
              </p>
              <p
                className={cn(
                  'mt-1 text-sm',
                  pendaftaran.status === 'lulus' ? 'text-emerald-800' : 'text-red-800',
                )}
              >
                {pendaftaran.pengumuman?.judul
                  ? `Hasil resmi telah dipublikasikan melalui pengumuman "${pendaftaran.pengumuman.judul}".`
                  : 'Hasil seleksi telah dipublikasikan oleh admin.'}
              </p>
            </div>
          </div>
          <Link to="/mahasiswa/hasil" className={buttonClasses({ size: 'sm' })}>
            Lihat Hasil Seleksi
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              title="Informasi Lowongan"
              description="Lowongan yang Anda ikuti beserta periode rekrutmennya."
              icon={GraduationCap}
            />
            <CardBody>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem label="Judul Lowongan" value={lowongan.judul} />
                <InfoItem label="Kode Lowongan" value={lowongan.kode_lowongan} />
                <InfoItem label="Program Studi" value={lowongan.program_studi} />
                <InfoItem label="Kuota" value={lowongan.kuota ? `${lowongan.kuota} orang` : '-'} />
                <InfoItem
                  label="Periode Pendaftaran"
                  value={
                    lowongan.periode_mulai
                      ? `${formatDate(lowongan.periode_mulai, { short: true })} sampai ${formatDate(
                          lowongan.periode_selesai,
                          { short: true },
                        )}`
                      : '-'
                  }
                />
                <InfoItem
                  label="Tanggal Mendaftar"
                  value={formatDateTime(pendaftaran.tanggal_daftar)}
                />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Dokumen Persyaratan"
              description={
                pendaftaran.bisa_unggah
                  ? 'Unggah seluruh berkas wajib. Format PDF/JPG/PNG maksimal 5 MB per file.'
                  : 'Berkas telah diverifikasi. Hubungi admin jika perlu perubahan.'
              }
              icon={FileCheck2}
              action={
                <Badge tone={pendaftaran.dokumen_lengkap ? 'success' : 'warning'} dot>
                  {pendaftaran.dokumen_lengkap ? 'Berkas lengkap' : 'Belum lengkap'}
                </Badge>
              }
            />
            <div className="divide-y divide-slate-100">
              {persyaratan.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="Tidak ada persyaratan dokumen"
                  description="Lowongan ini tidak menetapkan persyaratan dokumen khusus."
                />
              ) : (
                persyaratan.map((item) => {
                  const dokumen = item.dokumen
                  const uploading = uploadingId === item.id
                  return (
                    <div key={item.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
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
                        {dokumen ? (
                          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                            <FileText className="h-3.5 w-3.5 text-emerald-500" />
                            <span className="max-w-[16rem] truncate font-medium text-slate-700">
                              {dokumen.nama_asli}
                            </span>
                            <span>• {formatFileSize(dokumen.file_size)}</span>
                            <span>• {formatDate(dokumen.uploaded_at, { short: true })}</span>
                          </p>
                        ) : (
                          <p className="mt-2 text-xs font-medium text-amber-600">
                            Belum ada dokumen diunggah.
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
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
                        {pendaftaran.bisa_unggah && (
                          <>
                            <input
                              ref={(element) => {
                                if (element) fileInputs.current[item.id] = element
                              }}
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={(event) => handleFile(item, event)}
                            />
                            <Button
                              size="xs"
                              variant={dokumen ? 'outline' : 'primary'}
                              icon={Upload}
                              loading={uploading}
                              onClick={() => fileInputs.current[item.id]?.click()}
                            >
                              {dokumen ? 'Ganti' : 'Unggah'}
                            </Button>
                            {dokumen && (
                              <Button
                                size="xs"
                                variant="ghost"
                                icon={Trash2}
                                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                onClick={() => setPendingDelete(dokumen)}
                              >
                                Hapus
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Penilaian Seleksi"
              description="Nilai dari dosen penilai yang ditugaskan pada lowongan ini."
              icon={FileCheck2}
            />
            <CardBody>
              {penilaian.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada penilaian yang masuk. Penilaian akan tampil setelah dosen
                  menyelesaikan penilaian.
                </p>
              ) : (
                <div className="space-y-4">
                  {penilaian.map((nilai) => (
                    <div key={nilai.id} className="rounded-md border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {nilai.dosen_nama || 'Dosen Penilai'}
                        </p>
                        <Badge tone="brand">Rata-rata {formatScore(nilai.rata_rata)}</Badge>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <ScoreItem label="Akademik" value={nilai.nilai_akademik} />
                        <ScoreItem label="Komunikasi" value={nilai.nilai_komunikasi} />
                        <ScoreItem label="Teknis" value={nilai.nilai_teknis} />
                        <ScoreItem label="Sikap" value={nilai.nilai_sikap} />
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
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Status Pendaftaran" icon={Clock3} />
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">Status saat ini</span>
                <StatusBadge status={pendaftaran.status} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">Kelengkapan berkas</span>
                <Badge tone={pendaftaran.dokumen_lengkap ? 'success' : 'warning'} dot>
                  {pendaftaran.dokumen_lengkap ? 'Lengkap' : 'Belum lengkap'}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">Diverifikasi</span>
                <span className="text-sm font-semibold text-slate-800">
                  {pendaftaran.verified_at
                    ? formatDate(pendaftaran.verified_at, { short: true })
                    : 'Belum'}
                </span>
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
                    <Badge tone={seleksi.status === 'selesai' ? 'success' : seleksi.status === 'dibatalkan' ? 'danger' : 'brand'} dot>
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
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Jadwal seleksi belum ditetapkan. Pantau notifikasi untuk informasi
                  selanjutnya.
                </p>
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

          {pendaftaran.pengumuman && (
            <Card className="border-brand-200 bg-brand-50/40">
              <CardHeader title="Pengumuman" icon={Megaphone} />
              <CardBody>
                <p className="text-sm font-semibold text-slate-800">
                  {pendaftaran.pengumuman.judul}
                </p>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {pendaftaran.pengumuman.isi}
                </p>
                <p className="mt-3 text-xs text-slate-500">
                  Dipublikasikan {formatDateTime(pendaftaran.pengumuman.published_at)}
                </p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        title="Hapus dokumen"
        description={`Dokumen "${pendingDelete?.nama_asli || ''}" akan dihapus dan dapat diunggah ulang. Lanjutkan?`}
        confirmLabel="Hapus dokumen"
        loading={deleting}
      />
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value || '-'}</p>
    </div>
  )
}

function ScoreItem({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2 text-center">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 text-base font-semibold text-slate-800">{formatScore(value)}</p>
    </div>
  )
}
