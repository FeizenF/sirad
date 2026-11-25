import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  UserRound,
  Users,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { mahasiswaService } from '../../services/mahasiswaService'
import { useToast } from '../../context/ToastContext'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Button, { buttonClasses } from '../../components/ui/Button'
import Badge, { LowonganStatusBadge, StatusBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { formatDate } from '../../utils/format'

export default function MahasiswaLowonganDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { data, loading, error, reload } = useApi(
    () => mahasiswaService.detailLowongan(id),
    [id],
  )
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <PageLoader label="Memuat detail lowongan..." />
  if (error) {
    return (
      <div>
        <ErrorState message={error.message} onRetry={reload} />
        <div className="mt-4 text-center">
          <Link to="/mahasiswa/lowongan" className="inline-flex min-h-8 items-center text-sm font-semibold text-brand-600 hover:underline">
            Kembali ke daftar lowongan
          </Link>
        </div>
      </div>
    )
  }

  const lowongan = data
  if (!lowongan) return null

  const daftar = async () => {
    setSubmitting(true)
    try {
      const res = await mahasiswaService.daftar({ lowongan_id: lowongan.id })
      toast.success('Pendaftaran berhasil. Silakan lengkapi dokumen.', 'Berhasil')
      setConfirmOpen(false)
      navigate(`/mahasiswa/pendaftaran/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Pendaftaran gagal.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title={lowongan.judul}
        description={`${lowongan.kode_lowongan} • ${lowongan.program_studi}`}
        breadcrumb={[
          { label: 'Dashboard', to: '/mahasiswa' },
          { label: 'Lowongan', to: '/mahasiswa/lowongan' },
          { label: lowongan.kode_lowongan },
        ]}
        actions={<LowonganStatusBadge status={lowongan.status} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Deskripsi Lowongan" icon={ClipboardList} />
            <CardBody>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {lowongan.deskripsi}
              </p>
              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
                <InfoBox icon={CalendarDays} label="Mulai pendaftaran" value={formatDate(lowongan.periode_mulai)} />
                <InfoBox icon={CalendarDays} label="Akhir pendaftaran" value={formatDate(lowongan.periode_selesai)} />
                <InfoBox icon={Users} label="Kuota" value={`${lowongan.kuota} orang`} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Persyaratan Pendaftaran"
              description="Unggah seluruh dokumen wajib setelah Anda mendaftar."
              icon={FileText}
            />
            <CardBody>
              {lowongan.persyaratan?.length ? (
                <ul className="space-y-3">
                  {lowongan.persyaratan.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50/50 p-3.5"
                    >
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-800">{item.nama}</p>
                          <Badge tone={item.wajib ? 'danger' : 'neutral'}>
                            {item.wajib ? 'Wajib' : 'Opsional'}
                          </Badge>
                        </div>
                        {item.deskripsi && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            {item.deskripsi}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={FileText}
                  title="Tidak ada persyaratan dokumen"
                  description="Lowongan ini tidak membutuhkan unggahan dokumen khusus."
                  className="py-6"
                />
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardBody>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-50 text-brand-600">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs text-slate-500">Program studi</p>
                  <p className="text-sm font-semibold text-slate-900">{lowongan.program_studi}</p>
                </div>
              </div>

              <div className="mt-4 rounded-md border border-slate-200 bg-slate-50/60 p-3 text-xs leading-relaxed text-slate-600">
                {lowongan.berjalan
                  ? 'Periode pendaftaran sedang dibuka. Anda dapat mendaftar jika profil akademik sudah lengkap.'
                  : 'Periode pendaftaran lowongan ini telah berakhir.'}
              </div>

              {lowongan.sudah_mendaftar ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-md border border-brand-100 bg-brand-50/60 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                      Anda sudah mendaftar
                    </p>
                    <div className="mt-1.5">
                      <StatusBadge status={lowongan.status_pendaftaran} />
                    </div>
                  </div>
                  <Link
                    to={`/mahasiswa/pendaftaran/${lowongan.pendaftaran_id}`}
                    className={`${buttonClasses({ size: 'md' })} w-full`}
                  >
                    Lihat Pendaftaran
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : lowongan.bisa_mendaftar ? (
                <Button className="mt-4 w-full" onClick={() => setConfirmOpen(true)}>
                  Daftar Lowongan Ini
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button className="mt-4 w-full" disabled>
                  Pendaftaran Tidak Tersedia
                </Button>
              )}

              <Link
                to="/mahasiswa/lowongan"
                className="mt-3 inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke daftar lowongan
              </Link>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Dosen Penilai" icon={UserRound} />
            <CardBody>
              {lowongan.dosen?.length ? (
                <ul className="space-y-3">
                  {lowongan.dosen.map((dosen) => (
                    <li key={dosen.id} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                        {dosen.nama
                          ?.split(' ')
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join('')}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">{dosen.nama}</p>
                        <p className="text-xs text-slate-500">{dosen.program_studi}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">Dosen penilai akan ditetapkan oleh admin.</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={daftar}
        title="Konfirmasi Pendaftaran"
        description={`Anda akan mendaftar pada lowongan "${lowongan.judul}". Setelah mendaftar, Anda wajib melengkapi dokumen persyaratan. Pendaftaran hanya dapat dilakukan satu kali untuk setiap lowongan.`}
        confirmLabel="Ya, Daftar Sekarang"
        cancelLabel="Batal"
        variant="primary"
        loading={submitting}
      />
    </div>
  )
}

function InfoBox({ icon: Icon, label, value }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  )
}
