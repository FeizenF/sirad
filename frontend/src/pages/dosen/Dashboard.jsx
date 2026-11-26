import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  GraduationCap,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { dosenService } from '../../services/dosenService'
import DashboardHero from '../../components/ui/DashboardHero'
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
  const calon = Number(ringkasan.calon_asisten || 0)
  const selesai = Number(ringkasan.sudah_dinilai || 0)
  const progress = calon > 0 ? Math.round((selesai / calon) * 100) : 0

  return (
    <div>
      <DashboardHero
        eyebrow="Workspace Dosen Penilai"
        title="Fokus penilaian Anda"
        description="Selesaikan calon yang menunggu nilai, lalu tinjau catatan penilaian Anda."
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <section className="surface p-5 sm:p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Antrean dan progres penilaian
            </h2>

            {pendaftar.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                {calon > 0
                  ? 'Semua calon sudah dinilai.'
                  : 'Belum ada calon yang perlu dinilai.'}
              </p>
            ) : (
              <div className="mt-3 divide-y divide-slate-200">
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
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
                    >
                      Nilai calon
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {calon > 0 && (
              <div className="mt-4 border-t border-slate-200 pt-4">
                {selesai > 0 ? (
                  <>
                    <div className="flex items-end justify-between gap-3">
                      <p className="text-sm text-slate-600">
                        Sudah dinilai {formatNumber(selesai)} dari {formatNumber(calon)} calon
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
                  </>
                ) : (
                  <p className="text-sm text-slate-500">
                    Belum ada penilaian selesai dari {formatNumber(calon)} calon.
                  </p>
                )}
                {ringkasan.rata_rata_nilai != null && (
                  <p className="mt-3 text-xs text-slate-500">
                    Rata-rata nilai: {formatScore(ringkasan.rata_rata_nilai)}
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="border-y border-slate-200 py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Jadwal seleksi terdekat
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {data?.jadwal_terdekat
                    ? `${data.jadwal_terdekat.tahap || 'Penilaian'} · ${formatDate(data.jadwal_terdekat.tanggal, { short: true })}`
                    : 'Belum ada jadwal penilaian yang diumumkan.'}
                </p>
              </div>
              <CalendarClock className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section>
            <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
              Aktivitas terbaru
            </h2>
            {penilaian.length === 0 ? (
              <p className="py-5 text-sm text-slate-500">
                Belum ada penilaian yang disimpan.
              </p>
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
                    <p className="mt-1 truncate text-xs text-slate-600">
                      {item.lowongan?.judul || '-'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <RekomendasiBadge value={item.rekomendasi} />
                      <span className="text-xs text-slate-500">
                        {formatRelative(item.updated_at)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
              Penugasan
            </h2>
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
                    className="flex min-h-11 flex-col gap-2 py-4 transition-colors hover:bg-slate-50"
                  >
                    <p className="flex items-center gap-2 text-sm font-medium text-slate-900">
                      <GraduationCap className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                      {item.judul}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.kode_lowongan} · {item.program_studi} · tutup{' '}
                      {formatDate(item.periode_selesai, { short: true })}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
