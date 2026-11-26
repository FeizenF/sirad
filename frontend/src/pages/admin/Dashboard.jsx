import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock } from 'lucide-react'
import useApi from '../../hooks/useApi'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import { adminService } from '../../services/adminService'
import DashboardHeader from '../../components/dashboard/DashboardHeader'
import BlockCard, { EmptyLine } from '../../components/dashboard/BlockCard'
import { AreaChart, BarChart, DonutChart } from '../../components/charts'
import { StatusBadge } from '../../components/ui/Badge'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { formatDateTime, STATUS_META } from '../../utils/format'
import {
  dailyRegistrationTrend,
  deadlineLabel,
  fetchAllAdminPendaftaran,
  statusComposition,
} from '../../utils/dashboardData'

export default function AdminDashboard() {
  const { data, loading, error, reload } = useApi(() => adminService.dashboard(), [])
  const { data: seleksiData, reload: reloadSeleksi } = useApi(
    () => adminService.seleksi({ per_page: 20 }),
    [],
  )
  const { data: pendaftaranData, reload: reloadPendaftaran } = useApi(
    () => fetchAllAdminPendaftaran(),
    [],
  )
  const updatedAt = useAutoRefresh([reload, reloadSeleksi, reloadPendaftaran], {
    interval: 60000,
  })

  if (loading) return <PageLoader label="Memuat workspace administrator..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const distribution = data?.status_distribution || []
  const recent = data?.recent_pendaftaran || []
  const lowongan = data?.lowongan_terbaru || []
  const count = (status) => distribution.find((item) => item.status === status)?.jumlah || 0
  const queueCount = count('menunggu_verifikasi') + count('berkas_tidak_lengkap')
  const queue = recent
    .filter((item) => ['menunggu_verifikasi', 'berkas_tidak_lengkap'].includes(item.status))
    .slice(0, 4)

  const allDays = dailyRegistrationTrend(pendaftaranData || [])
  const activeDays = allDays.filter((point) => point.value > 0).length
  const trend = activeDays >= 5 ? allDays : []
  const trendTotal = allDays.reduce((sum, point) => sum + point.value, 0)
  const last = allDays[allDays.length - 1]?.value || 0
  const previous = allDays[allDays.length - 2]?.value || 0
  const difference = last - previous
  const trendSummary =
    difference > 0
      ? `Pendaftaran naik ${difference} dibanding hari sebelumnya.`
      : difference < 0
        ? `Pendaftaran turun ${Math.abs(difference)} dibanding hari sebelumnya.`
        : 'Pendaftaran tetap dibanding hari sebelumnya.'

  const segments = statusComposition(distribution)
  const lowonganBars = lowongan.slice(0, 4).map((item) => ({
    label: item.judul,
    value: Number(item.jumlah_pendaftar) || 0,
    hint: `Kuota ${item.kuota} · ${deadlineLabel(item.periode_selesai) || 'Tanpa tanggal tutup'}`,
  }))

  const schedules = (seleksiData?.items || [])
    .filter(
      (item) =>
        item.status !== 'selesai' &&
        item.status !== 'dibatalkan' &&
        Number.isFinite(new Date(item.jadwal).getTime()),
    )
    .sort((a, b) => new Date(a.jadwal).getTime() - new Date(b.jadwal).getTime())
    .slice(0, 3)

  return (
    <div>
      <DashboardHeader
        eyebrow="Workspace Administrator"
        title="Kondisi rekrutmen saat ini"
        description="Pantau pendaftaran, antrean berkas, komposisi status, dan jadwal seleksi terdekat."
        updatedAt={updatedAt}
      />

      <div className="dash-grid">
        <AreaChart
          className="dash-span-8"
          title="Tren pendaftaran 28 hari"
          summary={trendSummary}
          points={trend}
          ariaLabel={`Tren pendaftaran 28 hari. Total ${trendTotal} pendaftar. ${trendSummary}`}
          action={<span className="dash-badge">Total {trendTotal}</span>}
          emptyText="Tren harian belum cukup data. Grafik muncul setelah pendaftaran tercatat pada minimal lima hari."
        />

        <BlockCard
          className="dash-span-4"
          title="Perlu tindakan"
          summary="Berkas yang menunggu keputusan verifikasi."
          action={<span className="dash-badge">{queueCount}</span>}
        >
          {queue.length ? (
            <div className="dash-list dash-data-surface px-4">
              {queue.map((item) => (
                <Link
                  key={item.id}
                  to={`/admin/pendaftaran/${item.id}`}
                  className="dash-row"
                >
                  <span className="min-w-0">
                    <span className="dash-row-title">{item.mahasiswa?.nama || '-'}</span>
                    <span className="dash-row-meta">{item.lowongan?.judul || '-'}</span>
                  </span>
                  <StatusBadge status={item.status} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyLine>Tidak ada berkas yang menunggu verifikasi.</EmptyLine>
          )}
          <Link to="/admin/pendaftaran" className="dash-link mt-3">
            Buka antrean
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </BlockCard>

        <DonutChart
          className="dash-span-4"
          title="Komposisi status pelamar"
          summary="Setiap pendaftar berada di satu status yang jelas."
          segments={segments}
          emptyText="Komposisi status belum tersedia."
        />

        <BarChart
          className="dash-span-4"
          title="Pelamar dibanding kuota"
          summary="Pendaftar yang sudah masuk dibanding daya tampung lowongan."
          items={lowonganBars}
          emptyText="Belum ada lowongan dengan data pendaftar dan kuota."
        />

        <BlockCard
          className="dash-span-4"
          title="Jadwal seleksi terdekat"
          summary={schedules.length ? 'Seleksi yang akan datang.' : 'Belum ada seleksi yang dijadwalkan.'}
        >
          {schedules.length ? (
            <ul className="dash-list dash-data-surface px-4">
              {schedules.map((item) => (
                <li key={item.id} className="dash-row">
                  <span className="min-w-0">
                    <span className="dash-row-title">{item.mahasiswa_nama || '-'}</span>
                    <span className="dash-row-meta">
                      {formatDateTime(item.jadwal)} · {item.tahap || STATUS_META[item.status]?.label || 'Seleksi'}
                    </span>
                  </span>
                  <CalendarClock className="h-4 w-4 shrink-0 text-[var(--dash-accent)]" aria-hidden="true" />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyLine>Belum ada jadwal seleksi aktif.</EmptyLine>
          )}
          <Link to="/admin/seleksi" className="dash-link mt-3">
            Lihat jadwal
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </BlockCard>
      </div>
    </div>
  )
}
