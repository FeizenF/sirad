import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  ClipboardCheck,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { adminService } from '../../services/adminService'
import DashboardHero from '../../components/ui/DashboardHero'
import { StatusBadge } from '../../components/ui/Badge'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { formatDate, formatDateTime, formatNumber } from '../../utils/format'

function ScheduleRow({ item }) {
  return (
    <li className="border-l-2 border-brand-600 py-3 pl-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-900">
          {item.mahasiswa_nama || '-'}
        </span>
        {new Date(item.jadwal).getTime() < Date.now() && (
          <span className="border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-2xs font-medium text-amber-700">
            Terlewat
          </span>
        )}
      </div>
      <p className="text-xs text-slate-600">{item.lowongan_judul || '-'}</p>
      <p className="mt-0.5 text-xs text-slate-500">
        {formatDateTime(item.jadwal)} · {item.tahap || 'Seleksi'}
      </p>
    </li>
  )
}

export default function AdminDashboard() {
  const { data, loading, error, reload } = useApi(() => adminService.dashboard(), [])
  const { data: seleksiData } = useApi(
    () => adminService.seleksi({ per_page: 20 }),
    [],
  )

  if (loading) return <PageLoader label="Memuat workspace administrator..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const distribution = data?.status_distribution || []
  const recent = data?.recent_pendaftaran || []
  const lowongan = data?.lowongan_terbaru || []
  const count = (status) =>
    distribution.find((item) => item.status === status)?.jumlah || 0

  const stats = [
    { label: 'Total pendaftar', value: Number(ringkasan.total_pendaftar || 0) },
    {
      label: 'Dalam seleksi',
      value: count('lolos_administrasi') + count('dalam_proses_seleksi'),
    },
    { label: 'Lulus', value: count('lulus') },
  ].filter((item) => item.value > 0)

  const queue = recent.filter((item) =>
    ['menunggu_verifikasi', 'berkas_tidak_lengkap'].includes(item.status),
  )
  const schedules = (seleksiData?.items || []).filter(
    (item) => item.status !== 'selesai' && item.status !== 'dibatalkan',
  )
  const now = Date.now()
  const agenda = schedules
    .filter((item) => Number.isFinite(new Date(item.jadwal).getTime()))
    .sort(
      (a, b) =>
        new Date(a.jadwal).getTime() - new Date(b.jadwal).getTime(),
    )[0]

  return (
    <div>
      <DashboardHero
        eyebrow="Workspace Administrator"
        title="Kondisi rekrutmen saat ini"
        description="Lihat yang perlu ditindaklanjuti dan lowongan yang sedang berjalan."
      />

      <section className="surface mt-6 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">Perlu tindakan</h2>

        {stats.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 border-y border-slate-200 py-4">
            {stats.map((item) => (
              <div key={item.label} className="flex items-baseline gap-2">
                <span className="text-xl font-semibold tracking-tight text-slate-900">
                  {formatNumber(item.value)}
                </span>
                <span className="text-xs text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <ClipboardCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Verifikasi berkas
            </h3>
            {queue.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Tidak ada berkas yang menunggu verifikasi.
              </p>
            ) : (
              <div className="mt-2 divide-y divide-slate-200">
                {queue.slice(0, 5).map((item) => (
                  <Link
                    key={item.id}
                    to={`/admin/pendaftaran/${item.id}`}
                    className="flex min-h-11 items-center justify-between gap-3 py-3 transition-colors hover:bg-slate-50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900">
                        {item.mahasiswa?.nama || '-'}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500">
                        {item.lowongan?.judul || '-'}
                      </span>
                    </span>
                    <StatusBadge status={item.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <CalendarClock className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Jadwal seleksi terdekat
            </h3>
            {agenda ? (
              <ul className="mt-2">
                <ScheduleRow item={agenda} />
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                Belum ada jadwal seleksi aktif.
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="lg:col-start-2">
          <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
            Lowongan aktif
          </h2>
          {lowongan.length === 0 ? (
            <p className="py-5 text-sm text-slate-500">Belum ada lowongan dibuat.</p>
          ) : (
            <div className="divide-y divide-slate-200 border-b border-slate-200">
              {lowongan.map((item) => (
                <Link
                  key={item.id}
                  to={`/admin/lowongan/${item.id}`}
                  className="block py-3.5 transition-colors hover:bg-slate-50"
                >
                  <p className="text-sm font-medium text-slate-900">{item.judul}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.kode_lowongan} ·{' '}
                    {item.jumlah_pendaftar > 0
                      ? `${item.jumlah_pendaftar} pendaftar`
                      : 'Belum ada pendaftar'}{' '}
                    ·{' '}
                    {item.sisa_kuota === 0 || item.kuota === 0
                      ? 'kuota penuh'
                      : `sisa kuota ${item.sisa_kuota ?? item.kuota}`}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <CalendarClock className="h-3 w-3" aria-hidden="true" />
                    Tutup {formatDate(item.periode_selesai, { short: true })}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
