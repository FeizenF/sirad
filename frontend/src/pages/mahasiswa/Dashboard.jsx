import { Link } from 'react-router-dom'
import { ArrowRight, Briefcase, CalendarClock, Megaphone } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import useApi from '../../hooks/useApi'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import { mahasiswaService } from '../../services/mahasiswaService'
import { publicService } from '../../services/publicService'
import DashboardHeader from '../../components/dashboard/DashboardHeader'
import BlockCard from '../../components/dashboard/BlockCard'
import StageStepper from '../../components/dashboard/StageStepper'
import { BarChart, ProgressRing } from '../../components/charts'
import { StatusBadge } from '../../components/ui/Badge'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { formatDate, formatRelative } from '../../utils/format'
import { daysUntil, deadlineLabel } from '../../utils/dashboardData'

const HASIL_STATUS = ['lulus', 'tidak_lulus']

function currentStage(item) {
  if (!item) return 0
  if (HASIL_STATUS.includes(item.status)) return 6
  if (item.status === 'dalam_proses_seleksi') return 5
  if (item.status === 'lolos_administrasi') return 4
  if (item.status === 'menunggu_verifikasi' || item.status === 'berkas_tidak_lengkap') return 3
  return item.verified_at ? 3 : 2
}

function nextStep(item) {
  if (!item) return 'Pilih lowongan, lalu kirim pendaftaran.'
  if (HASIL_STATUS.includes(item.status)) return 'Buka hasil seleksi setelah diumumkan.'
  if (item.status === 'dalam_proses_seleksi') return 'Menunggu penilaian dosen dan pengumuman.'
  if (item.status === 'lolos_administrasi') return 'Menunggu jadwal seleksi berikutnya.'
  if (item.status === 'berkas_tidak_lengkap') return 'Lengkapi berkas Anda, lalu tunggu verifikasi.'
  if (item.verified_at) return 'Menunggu tahap seleksi berikutnya.'
  return 'Menunggu verifikasi berkas dari admin.'
}

export default function MahasiswaDashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi(() => mahasiswaService.dashboard(), [])
  const { data: lowonganData, reload: reloadLowongan } = useApi(
    () => publicService.lowongan({ per_page: 3 }),
    [],
  )
  const { data: profilData } = useApi(() => mahasiswaService.profil(), [])
  const updatedAt = useAutoRefresh([reload, reloadLowongan])

  if (loading) return <PageLoader label="Memuat ringkasan mahasiswa..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const pendaftaran = data?.pendaftaran_terbaru || []
  const pengumuman = data?.pengumuman_terbaru || []
  const lowongan = (lowonganData?.items || []).slice(0, 3)
  const latest = pendaftaran[0]
  const stage = currentStage(latest)
  const profilLengkap = Boolean(profilData?.fakultas && profilData?.no_hp && profilData?.alamat)

  const deadlines = lowongan
    .map((item) => ({ item, days: daysUntil(item.periode_selesai) }))
    .filter((entry) => entry.days !== null && entry.days >= 0)
    .sort((a, b) => a.days - b.days)
  const nearest = deadlines[0]

  const dokumenStatus =
    latest && (latest.dokumen_lengkap !== undefined || latest.verified_at !== undefined)
      ? latest.dokumen_lengkap !== undefined
        ? Boolean(latest.dokumen_lengkap)
        : Boolean(latest.verified_at)
      : null
  const lowonganBars = lowongan.map((item) => ({
    label: item.judul,
    value: Number(item.kuota) || 0,
    hint: deadlineLabel(item.periode_selesai) || 'Tanpa tanggal tutup',
  }))

  return (
    <div>
      <DashboardHeader
        eyebrow="Ringkasan Mahasiswa"
        title={`Selamat datang, ${user?.nama?.split(' ')[0] || 'Mahasiswa'}`}
        description="Pantau lamaran Anda, kelengkapan berkas, lowongan, dan pengumuman terbaru."
        updatedAt={updatedAt}
      />

      <div className="dash-grid">
        <BlockCard
          className="dash-span-8"
          title="Status lamaran"
          summary={latest ? 'Posisi lamaran Anda dalam enam tahap rekrutmen.' : 'Anda belum memiliki lamaran yang dipantau.'}
          action={latest ? <StatusBadge status={latest.status} /> : null}
        >
          <StageStepper current={stage} />
          <div className="dash-data-surface dash-divider mt-4 border-t p-4">
            <p className="dash-text">
              <span className="font-semibold">Langkah berikutnya:</span> {nextStep(latest)}
            </p>
            {latest ? (
              <p className="dash-muted mt-2">
                Dikirim {formatDate(latest.tanggal_daftar, { short: true })} ·{' '}
                {latest.lowongan?.judul || '-'}
              </p>
            ) : null}
          </div>
          {!profilLengkap ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="dash-text">Profil Anda belum lengkap.</p>
              <Link to="/mahasiswa/profil" className="dash-link">
                Lengkapi profil
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
          {latest ? (
            <Link to={`/mahasiswa/pendaftaran/${latest.id}`} className="dash-link mt-4">
              Buka detail lamaran
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link to="/mahasiswa/lowongan" className="dash-link mt-4">
              Pilih lowongan
              <Briefcase className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </BlockCard>

        {nearest ? (
          <BlockCard
            className="dash-span-4"
            title="Jadwal pendaftaran terdekat"
            summary="Batas waktu lowongan yang masih dibuka."
          >
            <div className="dash-data-surface mt-4 flex items-start gap-3 p-4">
              <CalendarClock className="h-5 w-5 shrink-0 text-[var(--dash-accent)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="dash-title">{nearest.item.judul}</p>
                <p className="dash-text mt-1">
                  Tutup {formatDate(nearest.item.periode_selesai, { short: true })} · {deadlineLabel(nearest.item.periode_selesai)}
                </p>
              </div>
            </div>
          </BlockCard>
        ) : null}

        {dokumenStatus !== null ? (
          <ProgressRing
            className="dash-span-4"
            title="Kelengkapan dokumen"
            summary={
              dokumenStatus
                ? 'Berkas Anda sudah dinyatakan lengkap.'
                : 'Berkas Anda masih memerlukan perhatian.'
            }
            value={dokumenStatus ? 1 : 0}
            total={1}
            ariaLabel={`Kelengkapan dokumen: ${dokumenStatus ? 'lengkap' : 'belum lengkap'}.`}
          />
        ) : null}

        <BarChart
          className="dash-span-4"
          title="Lowongan untuk Anda"
          summary="Kuota dan batas waktu lowongan yang tersedia."
          items={lowonganBars}
          emptyText="Belum ada lowongan aktif saat ini."
        />

        {pengumuman.length ? (
          <BlockCard
            className="dash-span-4"
            title="Pengumuman terbaru"
            summary="Informasi seleksi yang sudah dipublikasikan."
          >
            <div className="dash-list dash-data-surface px-4">
              {pengumuman.slice(0, 3).map((item) => (
                <article key={item.id} className="dash-row items-start">
                  <span className="min-w-0">
                    <span className="dash-row-title">{item.judul}</span>
                    <span className="dash-row-meta line-clamp-2">{item.isi}</span>
                    <span className="dash-muted mt-1 block">{formatRelative(item.published_at)}</span>
                  </span>
                  <Megaphone className="h-4 w-4 shrink-0 text-[var(--dash-accent)]" aria-hidden="true" />
                </article>
              ))}
            </div>
          </BlockCard>
        ) : null}
      </div>
    </div>
  )
}
