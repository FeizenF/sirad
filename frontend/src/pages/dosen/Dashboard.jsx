import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock } from 'lucide-react'
import useApi from '../../hooks/useApi'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import { dosenService } from '../../services/dosenService'
import DashboardHeader from '../../components/dashboard/DashboardHeader'
import BlockCard, { EmptyLine } from '../../components/dashboard/BlockCard'
import { BarChart, ProgressRing } from '../../components/charts'
import { RekomendasiBadge, StatusBadge } from '../../components/ui/Badge'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { formatDate, formatNumber, formatRelative, formatScore } from '../../utils/format'
import { daysUntil, deadlineLabel } from '../../utils/dashboardData'

export default function DosenDashboard() {
  const { data, loading, error, reload } = useApi(() => dosenService.dashboard(), [])
  const { data: penilaianData, reload: reloadPenilaian } = useApi(
    () => dosenService.penilaian({ per_page: 5 }),
    [],
  )
  const { data: lowonganData, reload: reloadLowongan } = useApi(
    () => dosenService.lowongan({ per_page: 50 }),
    [],
  )
  const updatedAt = useAutoRefresh([reload, reloadPenilaian, reloadLowongan], {
    interval: 60000,
  })

  if (loading) return <PageLoader label="Memuat workspace dosen..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const pendaftar = (data?.pendaftar_terbaru || []).slice(0, 5)
  const penilaian = (penilaianData?.items || []).slice(0, 5)
  const calon = Number(ringkasan.calon_asisten) || 0
  const selesai = Number(ringkasan.sudah_dinilai) || 0
  const belum = Number(ringkasan.belum_dinilai) || 0
  const rataRata = ringkasan.rata_rata_nilai

  const lowonganBars = (lowonganData?.items || [])
    .filter((item) => Number(item.jumlah_calon) > 0)
    .slice(0, 6)
    .map((item) => ({
      label: item.judul,
      value: Number(item.sudah_dinilai) || 0,
      hint: `${formatNumber(item.sudah_dinilai)} dari ${formatNumber(item.jumlah_calon)} calon · ${formatNumber(item.belum_dinilai)} menunggu`,
    }))

  const penugasanTerdekat = (data?.penugasan || [])
    .filter((item) => {
      const days = daysUntil(item.periode_selesai)
      return days !== null && days >= 0
    })
    .sort((a, b) => new Date(a.periode_selesai) - new Date(b.periode_selesai))[0]
  const jadwal = data?.jadwal_terdekat?.tanggal
    ? data.jadwal_terdekat
    : penugasanTerdekat && deadlineLabel(penugasanTerdekat.periode_selesai)
      ? {
          tahap: 'Batas penugasan',
          tanggal: penugasanTerdekat.periode_selesai,
          judul: penugasanTerdekat.judul,
        }
      : null

  return (
    <div>
      <DashboardHeader
        eyebrow="Workspace Dosen Penilai"
        title="Fokus penilaian Anda"
        description="Selesaikan calon yang menunggu nilai, tinjau progres per lowongan, dan baca catatan penilaian terbaru."
        updatedAt={updatedAt}
      />

      <div className="dash-grid">
        {calon > 0 ? (
          <ProgressRing
            className="dash-span-4"
            title="Progres penilaian"
            summary={`Sudah dinilai ${formatNumber(selesai)} dari ${formatNumber(calon)} calon.`}
            value={selesai}
            total={calon}
            ariaLabel={`Progres penilaian ${selesai} dari ${calon} calon. ${rataRata == null ? 'Rata-rata nilai belum tersedia.' : `Rata-rata nilai ${formatScore(rataRata)}.`}`}
          >
            <p className="dash-title">
              {rataRata == null ? 'Rata-rata belum tersedia' : `Rata-rata ${formatScore(rataRata)}`}
            </p>
            <p className="dash-muted mt-1">
              {belum > 0 ? `${formatNumber(belum)} calon masih menunggu.` : 'Semua calon sudah dinilai.'}
            </p>
          </ProgressRing>
        ) : (
          <BlockCard
            className="dash-span-4"
            title="Progres penilaian"
            summary="Penilaian belum dapat dihitung."
          >
            <EmptyLine>Belum ada calon yang ditugaskan untuk dinilai.</EmptyLine>
          </BlockCard>
        )}

        <BlockCard
          className="dash-span-8"
          title="Antrean penilaian"
          summary={
            pendaftar.length
              ? `Maksimal lima calon yang belum dinilai.`
              : 'Semua calon sudah dinilai.'
          }
          action={<span className="dash-badge">{formatNumber(belum)} menunggu</span>}
        >
          {pendaftar.length ? (
            <div className="dash-list dash-data-surface px-4">
              {pendaftar.map((item) => (
                <Link
                  key={item.id}
                  to={`/dosen/pendaftaran/${item.id}`}
                  className="dash-row"
                >
                  <span className="min-w-0">
                    <span className="dash-row-title">
                      {item.mahasiswa?.nama || '-'}
                      {item.mahasiswa?.nim ? ` · ${item.mahasiswa.nim}` : ''}
                    </span>
                    <span className="dash-row-meta">{item.lowongan?.judul || '-'}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={item.status} />
                    <ArrowRight className="h-4 w-4 text-[var(--dash-accent)]" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyLine>
              {calon > 0 ? 'Semua calon sudah dinilai.' : 'Belum ada calon yang perlu dinilai.'}
            </EmptyLine>
          )}
        </BlockCard>

        <BarChart
          className="dash-span-6"
          title="Progres penilaian per lowongan"
          summary="Calon yang sudah dinilai dibanding total calon yang layak pada tiap lowongan."
          items={lowonganBars}
          emptyText="Belum cukup lowongan dengan calon yang layak untuk menampilkan perbandingan."
        />

        <BlockCard
          className="dash-span-6"
          title="Penilaian terbaru"
          summary="Nilai, rekomendasi, dan catatan tertulis yang sudah Anda simpan."
        >
          {penilaian.length ? (
            <div className="dash-list dash-data-surface px-4">
              {penilaian.map((item) => (
                <Link
                  key={item.id}
                  to={`/dosen/pendaftaran/${item.pendaftaran_id}`}
                  className="dash-row items-start"
                >
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="dash-row-title">{item.mahasiswa?.nama || '-'}</span>
                      <span className="dash-title text-[var(--dash-accent)]">
                        {formatScore(item.rata_rata)}
                      </span>
                    </span>
                    <span className="dash-row-meta">{item.lowongan?.judul || '-'}</span>
                    <span className="dash-muted mt-1 line-clamp-2">
                      {item.catatan ? `Catatan: ${item.catatan}` : 'Tidak ada catatan tertulis.'}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      <RekomendasiBadge value={item.rekomendasi} />
                      <span className="dash-muted">{formatRelative(item.updated_at)}</span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyLine>Belum ada penilaian yang disimpan.</EmptyLine>
          )}
        </BlockCard>

        {jadwal ? (
          <BlockCard
            className="dash-span-4"
            title="Jadwal terdekat"
            summary="Tanggal yang paling dekat dari penugasan Anda."
          >
            <div className="dash-data-surface mt-4 flex items-start gap-3 p-4">
              <CalendarClock
                className="h-5 w-5 shrink-0 text-[var(--dash-accent)]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="dash-title">{jadwal.judul || jadwal.tahap || 'Penilaian'}</p>
                <p className="dash-text mt-1">
                  {formatDate(jadwal.tanggal, { short: true })} · {deadlineLabel(jadwal.tanggal)}
                </p>
              </div>
            </div>
          </BlockCard>
        ) : null}
      </div>
    </div>
  )
}
