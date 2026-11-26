import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  UserCheck,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { dosenService } from '../../services/dosenService'
import DashboardHero from '../../components/ui/DashboardHero'
import { buttonClasses } from '../../components/ui/Button'
import { StatusBadge, RekomendasiBadge } from '../../components/ui/Badge'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { formatDate, formatNumber, formatRelative, formatScore } from '../../utils/format'

export default function DosenDashboard() {
  const { data, loading, error, reload } = useApi(() => dosenService.dashboard(), [])
  const { data: penilaianData } = useApi(
    () => dosenService.penilaian({ per_page: 5 }),
    [],
  )

  if (loading) return <PageLoader label="Memuat workspace dosen..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const penugasan = data?.penugasan || []
  const pendaftar = data?.pendaftar_terbaru || []
  const penilaian = penilaianData?.items || []
  const totalCalon = formatNumber(ringkasan.calon_asisten)
  const progress = Number(totalCalon) > 0
    ? Math.round((Number(ringkasan.sudah_dinilai || 0) / Number(totalCalon)) * 100)
    : 0

  return (
    <div>
      <DashboardHero
        eyebrow="Workspace Dosen Penilai"
        title="Fokus penilaian Anda"
        description="Kerjakan calon yang masih menunggu nilai, lalu tinjau rekomendasi yang sudah Anda simpan."
      >
        <Link to="/dosen/tugas" className={buttonClasses({ size: 'sm' })}>
          <FileSearch className="h-4 w-4" />
          Buka tugas seleksi
        </Link>
        <Link to="/dosen/penilaian" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          Riwayat penilaian
        </Link>
      </DashboardHero>

      <div className="metric-strip grid-cols-1 sm:grid-cols-3">
        <div className="metric-cell">
          <span className="metric-label">Lowongan ditugaskan</span>
          <p className="metric-value">{formatNumber(ringkasan.lowongan_ditugaskan)}</p>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Calon asisten</span>
          <p className="metric-value">{formatNumber(ringkasan.calon_asisten)}</p>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Belum dinilai</span>
          <p className="metric-value">{formatNumber(ringkasan.belum_dinilai)}</p>
        </div>
      </div>

      <section className="mt-8 border-y border-slate-200 py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow">Jadwal seleksi terdekat</p>
            <p className="mt-1 text-sm text-slate-600">
              {data?.jadwal_terdekat
                ? `${data.jadwal_terdekat.tahap || 'Penilaian'} · ${formatDate(data.jadwal_terdekat.tanggal, { short: true })}`
                : 'Belum ada jadwal penilaian yang diumumkan.'}
            </p>
          </div>
          <CalendarClock className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <p className="eyebrow">Antrean penilaian</p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">Calon yang belum dinilai</h2>
            </div>
            <Link
              to="/dosen/tugas"
              className="inline-flex min-h-8 items-center text-xs font-medium text-brand-600 hover:underline"
            >
              Semua tugas
            </Link>
          </div>

          {pendaftar.length === 0 ? (
            <div className="border-b border-slate-200 py-8 text-center">
              <UserCheck className="mx-auto h-7 w-7 text-slate-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-700">Semua calon sudah dinilai</p>
              <p className="mt-1 text-sm text-slate-500">
                Tidak ada calon yang menunggu penilaian Anda saat ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border-b border-slate-200">
              {pendaftar.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {item.mahasiswa?.nama || '-'}
                      <span className="ml-2 font-mono text-2xs text-slate-500">
                        {item.mahasiswa?.nim}
                      </span>
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-600">
                      {item.lowongan?.judul || '-'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-xs text-slate-500">
                        {item.mahasiswa?.program_studi || '-'}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/dosen/pendaftaran/${item.id}`}
                    className={buttonClasses({ size: 'sm' })}
                  >
                    Nilai calon
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-8">
          <section>
            <div className="border-b border-slate-200 pb-3">
              <p className="eyebrow">Progres Anda</p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">Penilaian selesai</h2>
            </div>
            <div className="py-4">
              <div className="flex items-end justify-between gap-3">
                <p className="text-3xl font-semibold leading-none tracking-tight text-slate-900">
                  {formatNumber(ringkasan.sudah_dinilai)}
                  <span className="ml-1 text-sm font-normal text-slate-500">
                    / {formatNumber(ringkasan.calon_asisten)} calon
                  </span>
                </p>
                <span className="text-xs font-medium text-brand-700">{progress}%</span>
              </div>
              <div
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progres penilaian"
              >
                <div className="h-full bg-brand-600" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Rata-rata nilai yang Anda berikan:{' '}
                <span className="font-semibold text-slate-700">
                  {ringkasan.rata_rata_nilai != null ? formatScore(ringkasan.rata_rata_nilai) : '—'}
                </span>
              </p>
            </div>
          </section>

          <section>
            <div className="border-b border-slate-200 pb-3">
              <p className="eyebrow">Aktivitas terbaru</p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">Penilaian tersimpan</h2>
            </div>
            {penilaian.length === 0 ? (
              <p className="py-5 text-sm text-slate-500">Belum ada penilaian yang disimpan.</p>
            ) : (
              <div className="divide-y divide-slate-200 border-b border-slate-200">
                {penilaian.map((item) => (
                  <Link
                    key={item.id}
                    to={`/dosen/pendaftaran/${item.pendaftaran_id}`}
                    className="block py-3.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 truncate text-sm font-medium text-slate-900">
                        {item.mahasiswa?.nama || '-'}
                      </p>
                      <span className="shrink-0 text-sm font-semibold text-brand-700">
                        {formatScore(item.rata_rata)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-600">{item.lowongan?.judul || '-'}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <RekomendasiBadge value={item.rekomendasi} />
                      <span className="text-xs text-slate-500">{formatRelative(item.updated_at)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            <Link
              to="/dosen/penilaian"
              className="mt-2 inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-brand-600 hover:underline"
            >
              Lihat riwayat lengkap
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>
      </div>

      <section className="mt-10">
        <div className="border-b border-slate-200 pb-3">
          <p className="eyebrow">Penugasan</p>
          <h2 className="mt-1 text-base font-semibold text-slate-900">Lowongan yang menjadi tanggung jawab Anda</h2>
        </div>
        {penugasan.length === 0 ? (
          <p className="border-b border-slate-200 py-5 text-sm text-slate-500">
            Admin belum menugaskan Anda pada lowongan seleksi mana pun.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 border-b border-slate-200">
            {penugasan.map((item) => (
              <Link
                key={item.id}
                to={`/dosen/lowongan/${item.id}`}
                className="flex flex-col gap-2 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <GraduationCap className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                    {item.judul}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.kode_lowongan} · {item.program_studi} · tutup{' '}
                    {formatDate(item.periode_selesai, { short: true })}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4 text-xs">
                  <span className="text-slate-500">
                    {formatNumber(item.jumlah_pendaftar)} pendaftar
                  </span>
                  <span className="font-semibold text-brand-700">
                    {formatNumber(item.jumlah_calon)} calon
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <p className="mt-8 flex items-center gap-2 text-xs text-slate-500">
        <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Nilai dan rekomendasi hanya dapat diubah melalui form penilaian pada detail kandidat.
      </p>
    </div>
  )
}
