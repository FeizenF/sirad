import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  Megaphone,
  XCircle,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { mahasiswaService } from '../../services/mahasiswaService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import Badge from '../../components/ui/Badge'
import { buttonClasses } from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { cn, formatDateTime, formatScore } from '../../utils/format'

export default function HasilSeleksiPage() {
  const { data, loading, error, reload } = useApi(() => mahasiswaService.hasil(), [])

  if (loading) return <PageLoader label="Memuat hasil seleksi..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const items = data || []
  const totalLulus = items.filter(
    (item) => item.pendaftaran?.status === 'lulus',
  ).length

  return (
    <div>
      <PageHeader
        title="Hasil Seleksi"
        description="Hasil resmi rekrutmen asisten dosen yang telah dipublikasikan oleh admin."
        breadcrumb={[{ label: 'Dashboard', to: '/mahasiswa' }, { label: 'Hasil Seleksi' }]}
      />

      {items.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Hasil Dipublikasikan
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{items.length}</p>
          </div>
          <div className="surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Dinyatakan Lulus
            </p>
            <p className="mt-2 text-2xl font-semibold text-emerald-600">{totalLulus}</p>
          </div>
          <div className="surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Lowongan
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {new Set(items.map((item) => item.pendaftaran?.lowongan_id)).size}
            </p>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon={Award}
            title="Belum ada hasil seleksi"
            description="Hasil seleksi akan tampil di sini setelah admin mempublikasikan pengumuman resmi."
            action={
              <Link to="/mahasiswa/pendaftaran" className={buttonClasses({ size: 'sm' })}>
                Lihat Pendaftaran Saya
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-5">
          {items.map((item) => {
            const pendaftaran = item.pendaftaran || {}
            const pengumuman = item.pengumuman
            const lulus = pendaftaran.status === 'lulus'
            return (
              <Card key={pendaftaran.id}>
                <div
                  className={cn(
                    'flex flex-col gap-4 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between',
                    lulus ? 'bg-emerald-50/60' : 'bg-red-50/40',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg',
                        lulus
                          ? 'bg-emerald-100 text-emerald-600'
                          : 'bg-red-100 text-red-600',
                      )}
                    >
                      {lulus ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : (
                        <XCircle className="h-6 w-6" />
                      )}
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {pendaftaran.lowongan?.kode_lowongan}
                      </p>
                      <h2 className="mt-0.5 text-base font-semibold text-slate-900">
                        {pendaftaran.lowongan?.judul}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        {pendaftaran.lowongan?.program_studi} • Kuota{' '}
                        {pendaftaran.lowongan?.kuota} orang
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={pendaftaran.status} />
                    {pendaftaran.rata_rata_nilai != null && (
                      <Badge tone="brand">
                        Nilai akhir {formatScore(pendaftaran.rata_rata_nilai)}
                      </Badge>
                    )}
                  </div>
                </div>

                <CardBody>
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                      <div className="flex items-center gap-2">
                        <Megaphone className="h-4 w-4 text-brand-600" />
                        <h3 className="text-sm font-semibold text-slate-800">
                          {pengumuman?.judul || 'Pengumuman Hasil Seleksi'}
                        </h3>
                      </div>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                        {pengumuman?.isi ||
                          'Pengumuman hasil seleksi telah dipublikasikan.'}
                      </p>
                      <p className="mt-3 text-xs text-slate-500">
                        Dipublikasikan{' '}
                        {pengumuman?.published_at
                          ? formatDateTime(pengumuman.published_at)
                          : '-'}
                      </p>
                    </div>

                    <div className="space-y-3 rounded-md bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="text-slate-500">Status akhir</span>
                        <span
                          className={cn(
                            'font-semibold',
                            lulus ? 'text-emerald-600' : 'text-red-600',
                          )}
                        >
                          {lulus ? 'LULUS' : 'TIDAK LULUS'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="text-slate-500">Tanggal daftar</span>
                        <span className="font-semibold text-slate-800">
                          {pendaftaran.tanggal_daftar
                            ? formatDateTime(pendaftaran.tanggal_daftar)
                            : '-'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="text-slate-500">Kelengkapan</span>
                        <span className="font-semibold text-slate-800">
                          {pendaftaran.dokumen_lengkap ? 'Lengkap' : 'Belum lengkap'}
                        </span>
                      </div>
                      <Link
                        to={`/mahasiswa/pendaftaran/${pendaftaran.id}`}
                        className={buttonClasses({
                          size: 'sm',
                          variant: 'secondary',
                          className: 'w-full',
                        })}
                      >
                        Detail Pendaftaran
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3.5">
          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <p className="text-xs leading-relaxed text-slate-500">
            Hasil seleksi bersifat final dan telah disahkan oleh panitia rekrutmen.
            Hubungi bagian akademik apabila terdapat kekeliruan data.
          </p>
        </div>
      )}
    </div>
  )
}
